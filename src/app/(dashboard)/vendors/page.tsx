"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vendorsService } from '@/services/vendors';
import { teamService } from '@/services/team';
import { bulkArchiveVendors, bulkReassignCoordinator } from '@/app/actions/vendors';
import { 
  Search, Plus, Briefcase, ShieldAlert, FileSpreadsheet, Activity, Users, Truck, Filter, AlertTriangle, Layers, Trash2, Eye, EyeOff, FileText, CheckCircle2, ChevronRight, Download
} from 'lucide-react';
import { Skeleton, TableSkeleton } from '@/components/ui/skeleton';
import { Modal } from '@/components/ui/modal';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/page-header';
import { VendorOnboardingWizard } from '@/components/vendors/vendor-onboarding-wizard';
import { useToast } from '@/hooks/use-toast';
import { jsPDF } from "jspdf";
import { LockedButton } from '@/components/ui/locked-button';

const healthConfig: Record<string, { color: string; label: string; bg: string }> = {
  'HEALTHY': { color: 'text-emerald-400', label: 'Healthy', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  'DELAYED': { color: 'text-amber-400', label: 'Delayed', bg: 'bg-amber-400/10 border-amber-400/20' },
  'QA_RISK': { color: 'text-rose-400', label: 'QA Risk', bg: 'bg-rose-400/10 border-rose-400/20' },
  'BLOCKING_PRODUCTION': { color: 'text-red-500', label: 'Blocking Production', bg: 'bg-red-500/10 border-red-500/20' },
  'SUSPENDED': { color: 'text-gray-400', label: 'Suspended', bg: 'bg-gray-400/10 border-gray-400/20' },
  'BLACKLISTED': { color: 'text-slate-500', label: 'Blacklisted', bg: 'bg-slate-500/10 border-slate-500/20' },
  'INACTIVE': { color: 'text-zinc-400', label: 'Inactive', bg: 'bg-zinc-400/10 border-zinc-400/20' },
};

export default function VendorsPage() {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReassignOpen, setIsReassignOpen] = useState(false);
  const [reassignCoordinatorId, setReassignCoordinatorId] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Advanced filters state
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [coordinatorFilter, setCoordinatorFilter] = useState('ALL');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [activityFilter, setActivityFilter] = useState('ALL');

  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: vendors, isLoading } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorsService.getAll(),
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['team'],
    queryFn: () => teamService.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => vendorsService.delete(id),
    onSuccess: () => {
      addToast('Supplier account completely deleted.', 'success');
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
    },
    onError: () => {
      addToast('Failed to delete supplier account.', 'error');
    }
  });

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`WARNING: Deleting supplier "${name}" will completely hard-delete the supplier and all their compliance documents, tasks, and reports from the database and Cloudflare R2 storage.\n\nAre you sure you want to proceed?`)) {
      deleteMutation.mutate(id);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked && filtered) {
      setSelectedIds(filtered.map((v: any) => v.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(item => item !== id));
    }
  };

  // Bulk actions handlers
  const handleBulkArchive = async () => {
    if (window.confirm(`Are you sure you want to archive ${selectedIds.length} selected suppliers?`)) {
      try {
        await bulkArchiveVendors(selectedIds);
        addToast('Selected suppliers archived.', 'success');
        setSelectedIds([]);
        queryClient.invalidateQueries({ queryKey: ['vendors'] });
      } catch (err: any) {
        addToast(err.message || 'Failed to archive suppliers.', 'error');
      }
    }
  };

  const handleBulkReassign = async () => {
    try {
      await bulkReassignCoordinator(selectedIds, reassignCoordinatorId);
      addToast('Coordinators reassigned successfully.', 'success');
      setIsReassignOpen(false);
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
    } catch (err: any) {
      addToast(err.message || 'Failed to reassign coordinators.', 'error');
    }
  };

  const formatEventTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleExportPDF = () => {
    const selectedVendors = (vendors || []).filter((v: any) => selectedIds.includes(v.id));
    if (selectedVendors.length === 0) return;

    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42); // Navy-900
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(0, 209, 193); // Brand Teal
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("TEXTILEOPS", 20, 25);
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("SUPPLIER OPERATIONS REPORT", 120, 25);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(`Supplier Directory (${selectedVendors.length} Records)`, 20, 55);

    let y = 70;
    selectedVendors.forEach((v, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(`${index + 1}. ${v.name} (${v.status})`, 20, y);
      doc.setFont("helvetica", "normal");
      doc.text(`Category: ${v.category || 'N/A'} | Region: ${v.country || 'Global'} | Lead Time: ${v.leadTimeDays || 'N/A'} Days`, 20, y + 5);
      doc.text(`Coordinator: ${v.coordinator?.name || 'Unassigned'} | Active Projects: ${(v.samples || []).length} | Samples: ${(v.samples || []).length}`, 20, y + 10);
      doc.setDrawColor(220, 220, 220);
      doc.line(20, y + 13, 190, y + 13);
      y += 20;
    });

    doc.save(`textileops_suppliers_report_${Date.now()}.pdf`);
    addToast('PDF Report exported.', 'success');
  };

  if (isLoading) {
    return <TableSkeleton />;
  }

  // Enforce no dummy data filtering: only render real matching records
  const filtered = (vendors || []).filter((v: any) => {
    const matchesSearch = !search || 
      v.name.toLowerCase().includes(search.toLowerCase()) || 
      (v.category && v.category.toLowerCase().includes(search.toLowerCase())) ||
      (v.materialTypes && v.materialTypes.some((t: string) => t.toLowerCase().includes(search.toLowerCase())));

    const matchesStatus = statusFilter === 'ALL' || v.status === statusFilter;
    const matchesCoordinator = coordinatorFilter === 'ALL' || v.coordinatorId === coordinatorFilter;
    const matchesRisk = riskFilter === 'ALL' || v.health === riskFilter;

    // Filter by activity
    let matchesActivity = true;
    if (activityFilter !== 'ALL' && v.updatedAt) {
      const diffHrs = (new Date().getTime() - new Date(v.updatedAt).getTime()) / (1000 * 60 * 60);
      if (activityFilter === 'RECENT') matchesActivity = diffHrs <= 24;
      if (activityFilter === 'STALE') matchesActivity = diffHrs > 72;
    }

    return matchesSearch && matchesStatus && matchesCoordinator && matchesRisk && matchesActivity;
  });

  return (
    <div className="space-y-6 p-6 max-w-[1600px] mx-auto animate-fade-in pb-24">
      <title>Supplier & Mill Registry | TextileOps</title>
      <meta name="description" content="Directory of material suppliers, fabric weaving mills, QA performance scores, and contact profiles." />
      
      {/* HEADER */}
      <PageHeader
        title="Supplier Operations"
        icon={Truck}
        description="Global fabric mills, material sourcing, QA performance metrics, and workflow dependency tracing."
        badge={vendors?.length || 0}
        actions={
          <LockedButton
            onClick={() => setIsModalOpen(true)}
            className="bg-brand-teal text-navy-955 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-brand-teal/90 transition-all shadow-lg hover:shadow-brand-teal/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Onboard Supplier
          </LockedButton>
        }
      />

      {/* SEARCH AND FILTERS TOOLBAR */}
      <div className="bg-navy-900 border border-white/5 p-4 rounded-2xl space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search material types, fabrics, thread, categories..."
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-brand-teal/50 transition-all placeholder:text-text-muted/50"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-xs font-bold text-white focus:outline-none focus:border-brand-teal/50 cursor-pointer h-11"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="BLACKLISTED">Blacklisted</option>
            </select>
          </div>

          <div>
            <select
              value={coordinatorFilter}
              onChange={(e) => setCoordinatorFilter(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-xs font-bold text-white focus:outline-none focus:border-brand-teal/50 cursor-pointer h-11"
            >
              <option value="ALL">All Coordinators</option>
              {teamMembers.map((m: any) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-xs font-bold text-white focus:outline-none focus:border-brand-teal/50 cursor-pointer h-11"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="HEALTHY">Healthy</option>
              <option value="DELAYED">Delayed Response</option>
              <option value="QA_RISK">QA Risk</option>
              <option value="BLOCKING_PRODUCTION">Blocking Production</option>
            </select>
          </div>
        </div>

        <div className="flex justify-between items-center pt-3 border-t border-white/5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-text-muted">Activity Filter:</span>
            <select
              value={activityFilter}
              onChange={(e) => setActivityFilter(e.target.value)}
              className="bg-transparent border-none text-xs font-bold text-white focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Activity</option>
              <option value="RECENT">Active (Last 24h)</option>
              <option value="STALE">Inactive (72h+)</option>
            </select>
          </div>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-3 bg-navy-955 px-4 py-2 border border-brand-teal/20 rounded-xl animate-scale-in">
              <span className="text-xs font-bold text-white">{selectedIds.length} Selected</span>
              <button 
                onClick={handleBulkArchive}
                className="text-xs font-black text-rose-400 hover:text-rose-300 transition-colors uppercase tracking-wider cursor-pointer"
              >
                Archive
              </button>
              <button 
                onClick={() => setIsReassignOpen(true)}
                className="text-xs font-black text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-wider cursor-pointer"
              >
                Reassign
              </button>
              <button 
                onClick={handleExportPDF}
                className="text-xs font-black text-brand-teal hover:text-brand-teal-hover transition-colors uppercase tracking-wider flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Report
              </button>
            </div>
          )}
        </div>
      </div>

      {/* HIGH-DENSITY OPERATIONAL TABLE */}
      <div className="bg-navy-900 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap border-collapse">
            <thead>
              <tr className="bg-navy-955/50 border-b border-white/5">
                <th className="px-4 py-4 w-10">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={handleSelectAll}
                    className="rounded border-white/10 bg-navy-955 text-brand-teal focus:ring-brand-teal"
                  />
                </th>
                <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Supplier</th>
                <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Status</th>
                <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Coordinator</th>
                <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted text-center">Active Projects</th>
                <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted text-center">Linked Samples</th>
                <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted text-center">Open Tasks</th>
                <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted text-center">Delayed Tasks</th>
                <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted text-center">QA Flags</th>
                <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Last Activity</th>
                <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Risk</th>
                <th className="px-4 py-4 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((vendor: any) => {
                const health = vendor.health || 'HEALTHY';
                const hc = healthConfig[health] || healthConfig['HEALTHY'];
                const isChecked = selectedIds.includes(vendor.id);
                
                // Aggregations
                const activeTasks = (vendor.tasks || []).filter((t: any) => t.status !== 'COMPLETED' && t.status !== 'ARCHIVED');
                const delayedTasks = activeTasks.filter((t: any) => {
                  const now = new Date();
                  const isOverdue = t.dueDate && new Date(t.dueDate).getTime() < now.getTime();
                  const isSlowWaiting = t.status === 'WAITING' && t.updatedAt && ((now.getTime() - new Date(t.updatedAt).getTime()) / (1000 * 60 * 60) > 48);
                  return isOverdue || isSlowWaiting;
                });
                
                const qaFlagsCount = activeTasks.filter((t: any) => t.type === 'QA').length;

                // Unique active projects linked via samples
                const activeProjectIds = new Set<string>();
                (vendor.samples || []).forEach((s: any) => {
                  if (s.project && s.project.status !== 'COMPLETED') {
                    activeProjectIds.add(s.project.id);
                  }
                });

                return (
                  <tr key={vendor.id} className={cn("hover:bg-white/[0.01] transition-colors group", isChecked && "bg-brand-teal/5")}>
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => handleSelectRow(vendor.id, e.target.checked)}
                        className="rounded border-white/10 bg-navy-955 text-brand-teal focus:ring-brand-teal"
                      />
                    </td>
                    
                    {/* Supplier Name */}
                    <td className="px-4 py-4">
                      <Link href={`/vendors/${vendor.id}`} prefetch={false} className="block">
                        <span className="font-extrabold text-white group-hover:text-brand-teal transition-colors">
                          {vendor.name}
                        </span>
                        <span className="text-[10px] font-bold text-text-muted flex items-center gap-1 mt-1 uppercase tracking-widest">
                          {vendor.country || 'Global'} {vendor.region ? `• ${vendor.region}` : ''}
                        </span>
                      </Link>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-4">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border",
                        vendor.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-zinc-500/10 text-zinc-400 border-white/5'
                      )}>
                        {vendor.status}
                      </span>
                    </td>

                    {/* Coordinator */}
                    <td className="px-4 py-4 text-xs text-slate-300 font-semibold">
                      {vendor.coordinator?.name || 'Unassigned'}
                    </td>

                    {/* Active Projects */}
                    <td className="px-4 py-4 text-center font-bold text-xs text-white">
                      {activeProjectIds.size > 0 ? (
                        <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded">
                          {activeProjectIds.size}
                        </span>
                      ) : '0'}
                    </td>

                    {/* Linked Samples */}
                    <td className="px-4 py-4 text-center font-bold text-xs text-white">
                      {vendor.samples?.length || '0'}
                    </td>

                    {/* Open Tasks */}
                    <td className="px-4 py-4 text-center font-bold text-xs text-white">
                      {activeTasks.length > 0 ? (
                        <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded">
                          {activeTasks.length}
                        </span>
                      ) : '0'}
                    </td>

                    {/* Delayed Tasks */}
                    <td className="px-4 py-4 text-center font-bold text-xs">
                      {delayedTasks.length > 0 ? (
                        <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded animate-pulse">
                          {delayedTasks.length}
                        </span>
                      ) : '0'}
                    </td>

                    {/* QA Flags */}
                    <td className="px-4 py-4 text-center font-bold text-xs">
                      {qaFlagsCount > 0 ? (
                        <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded">
                          {qaFlagsCount}
                        </span>
                      ) : '0'}
                    </td>

                    {/* Last Activity */}
                    <td className="px-4 py-4 text-xs text-slate-400">
                      {vendor.updatedAt ? formatEventTime(new Date(vendor.updatedAt)) : 'N/A'}
                    </td>

                    {/* Risk Badge */}
                    <td className="px-4 py-4">
                      <span className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border",
                        hc.bg, hc.color
                      )}>
                        {hc.label}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-4 text-right">
                      <button
                        onClick={() => handleDelete(vendor.id, vendor.name)}
                        className="p-1 hover:bg-red-500/10 rounded text-text-muted hover:text-red-400 transition-colors cursor-pointer"
                        title="Delete supplier account"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={12} className="px-6 py-16 text-center text-text-muted text-sm font-bold">
                    No supplier records match active selection filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Onboard Supplier Wizard Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Onboard New Material Supplier" size="2xl">
         <VendorOnboardingWizard onClose={() => setIsModalOpen(false)} />
      </Modal>

      {/* Bulk Reassign Modal */}
      <Modal isOpen={isReassignOpen} onClose={() => setIsReassignOpen(false)} title="Reassign Sourcing Coordinator">
        <div className="space-y-4 p-4">
          <p className="text-xs text-slate-400">
            Reassign coordinator for the {selectedIds.length} selected suppliers.
          </p>
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-text-muted mb-2">Coordinator</label>
            <select
              value={reassignCoordinatorId}
              onChange={(e) => setReassignCoordinatorId(e.target.value)}
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal/50"
            >
              <option value="">Unassigned</option>
              {teamMembers.map((m: any) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setIsReassignOpen(false)}
              className="flex-1 py-3 bg-white/5 border border-white/10 hover:border-white/20 text-xs text-text-muted hover:text-white rounded-xl font-bold uppercase tracking-wider cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleBulkReassign}
              className="flex-1 py-3 bg-brand-teal text-navy-950 text-xs rounded-xl font-black uppercase tracking-wider cursor-pointer"
            >
              Reassign
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
