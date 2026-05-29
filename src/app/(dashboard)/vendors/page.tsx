"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vendorsService } from '@/services/vendors';
import { 
  Search, Plus, Briefcase, ShieldAlert, FileSpreadsheet, Activity, Users, Truck, Filter, AlertTriangle, Layers, Trash2
} from 'lucide-react';
import { Skeleton, TableSkeleton } from '@/components/ui/skeleton';
import { Modal } from '@/components/ui/modal';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/page-header';
import { VendorOnboardingWizard } from '@/components/vendors/vendor-onboarding-wizard';
import { useToast } from '@/hooks/use-toast';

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
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: vendors, isLoading } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorsService.getAll(),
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

  if (isLoading) {
    return <TableSkeleton />;
  }

  const filtered = (vendors || []).filter((v: any) =>
    !search || 
    v.name.toLowerCase().includes(search.toLowerCase()) || 
    (v.category && v.category.toLowerCase().includes(search.toLowerCase())) ||
    (v.materialTypes && v.materialTypes.some((t: string) => t.toLowerCase().includes(search.toLowerCase())))
  );

  return (
    <div className="space-y-6 p-6 max-w-[1600px] mx-auto animate-fade-in">
      <title>Supplier & Mill Registry | TextileOps</title>
      <meta name="description" content="Directory of material suppliers, fabric weaving mills, QA performance scores, and contact profiles." />
      
      {/* HEADER */}
      <PageHeader
        title="Supplier Operations"
        icon={Truck}
        description="Global fabric mills, material sourcing, QA performance metrics, and workflow dependency tracing."
        badge={vendors?.length || 0}
        actions={
          <div className="flex gap-3">
            <button className="bg-navy-900 text-text-muted px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 border border-white/5 hover:text-white transition-all">
              <Filter className="w-4 h-4" />
              Sourcing Filters
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-brand-teal text-navy-955 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-brand-teal/90 transition-all shadow-lg hover:shadow-brand-teal/20"
            >
              <Plus className="w-4 h-4" />
              Onboard Supplier
            </button>
          </div>
        }
      />

      {/* TOOLBAR */}
      <div className="bg-navy-900 border border-white/5 p-2 rounded-2xl flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search material types, fabrics, thread, categories..."
            className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-brand-teal/50 transition-all placeholder:text-text-muted/50"
          />
        </div>
      </div>

      {/* HIGH-DENSITY OPERATIONAL TABLE */}
      <div className="bg-navy-900 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="bg-navy-955/50 border-b border-white/5">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Supplier</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Specialization</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Risk Level</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Active Projects</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Linked Samples</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Pending Tasks</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Delayed Responses</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((vendor: any) => {
                const health = vendor.health || 'HEALTHY';
                const hc = healthConfig[health] || healthConfig['HEALTHY'];
                
                // Aggregations
                const activeTasks = (vendor.tasks || []).filter((t: any) => t.status !== 'COMPLETED' && t.status !== 'ARCHIVED');
                const delayedResponses = activeTasks.filter((t: any) => {
                  const now = new Date();
                  const isOverdue = t.dueDate && new Date(t.dueDate).getTime() < now.getTime();
                  const isSlowWaiting = t.status === 'WAITING' && t.updatedAt && ((now.getTime() - new Date(t.updatedAt).getTime()) / (1000 * 60 * 60) > 48);
                  return isOverdue || isSlowWaiting;
                });

                // Unique active projects linked via samples
                const activeProjectIds = new Set<string>();
                (vendor.samples || []).forEach((s: any) => {
                  if (s.project && s.project.status !== 'COMPLETED') {
                    activeProjectIds.add(s.project.id);
                  }
                });

                const materials = vendor.materialTypes && vendor.materialTypes.length > 0
                  ? vendor.materialTypes.join(', ')
                  : vendor.category || 'General Sourcing';

                return (
                  <tr key={vendor.id} className="hover:bg-white/[0.02] transition-colors group">
                    
                    {/* Supplier Name & Region */}
                    <td className="px-6 py-4">
                      <Link href={`/vendors/${vendor.id}`} className="block">
                        <span className="font-extrabold text-white group-hover:text-brand-teal transition-colors">
                          {vendor.name}
                        </span>
                        <span className="text-[10px] font-bold text-text-muted flex items-center gap-1.5 mt-1 uppercase tracking-widest">
                          <Truck className="w-3 h-3" />
                          {vendor.country || 'Global'} {vendor.region ? `• ${vendor.region}` : ''}
                        </span>
                      </Link>
                    </td>

                    {/* Specialization */}
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-white truncate max-w-[200px] block">
                        {materials}
                      </span>
                    </td>

                    {/* Risk Level */}
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border",
                        hc.bg, hc.color
                      )}>
                        {health === 'BLOCKING_PRODUCTION' || health === 'QA_RISK' ? <AlertTriangle className="w-3.5 h-3.5" /> : <Activity className="w-3.5 h-3.5" />}
                        {hc.label}
                      </span>
                    </td>

                    {/* Active Projects Count */}
                    <td className="px-6 py-4">
                      {activeProjectIds.size > 0 ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-blue-400/10 text-blue-400 border border-blue-400/20 text-xs font-bold">
                          <Briefcase className="w-3.5 h-3.5" /> {activeProjectIds.size}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>

                    {/* Linked Samples */}
                    <td className="px-6 py-4">
                      {vendor.samples?.length > 0 ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-white/5 text-text-muted border border-white/10 text-xs font-bold">
                          <Layers className="w-3.5 h-3.5" /> {vendor.samples.length}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>

                    {/* Pending Tasks */}
                    <td className="px-6 py-4">
                      {activeTasks.length > 0 ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-indigo-400/10 text-indigo-400 border border-indigo-400/20 text-xs font-bold">
                          <FileSpreadsheet className="w-3.5 h-3.5" /> {activeTasks.length}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>

                    {/* Delayed Responses */}
                    <td className="px-6 py-4">
                      {delayedResponses.length > 0 ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold animate-pulse">
                          <ShieldAlert className="w-3.5 h-3.5" /> {delayedResponses.length}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(vendor.id, vendor.name)}
                        className="p-1 hover:bg-red-500/10 rounded text-text-muted hover:text-red-400 transition-colors"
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
                  <td colSpan={8} className="px-6 py-12 text-center text-text-muted text-sm">
                    No sourcing dependencies found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Modal Stub */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Onboard New Material Supplier" size="2xl">
         <VendorOnboardingWizard onClose={() => setIsModalOpen(false)} />
      </Modal>

    </div>
  );
}
