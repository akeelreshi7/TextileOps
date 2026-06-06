"use client";

import { useState } from 'react';
import {
  Search,
  Plus,
  Grid2X2,
  List,
  MoreHorizontal,
  Eye,
  Star,
  Copy,
  Trash2,
  Filter,
  CheckSquare,
  ChevronDown,
  RefreshCw,
  AlertTriangle,
  Folder,
  SlidersHorizontal
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TableSkeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/ui/page-header';
import { SingleAvatar } from '@/components/ui/avatar-group';
import { Modal } from '@/components/ui/modal';
import { LockedButton } from '@/components/ui/locked-button';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { Sample, SampleStatus, SampleType } from '@/types';

// Services
import { samplesService } from '@/services/samples';
import { clientsService } from '@/services/clients';
import { projectsService } from '@/services/projects';
import { vendorsService } from '@/services/vendors';
import { teamService } from '@/services/team';
import { useToast } from '@/hooks/use-toast';

const statusColors: Record<string, string> = {
  draft: 'bg-slate-400/10 text-slate-400 border border-slate-500/25',
  internal_review: 'bg-blue-400/10 text-blue-400 border border-blue-500/25',
  qa_review: 'bg-purple-400/10 text-purple-400 border border-purple-500/25',
  client_review: 'bg-amber-400/10 text-amber-400 border border-amber-500/25',
  revision_requested: 'bg-orange-400/10 text-orange-400 border border-orange-500/25',
  approved: 'bg-emerald-400/10 text-emerald-400 border border-emerald-500/25',
  production_ready: 'bg-teal-400/10 text-brand-teal border border-brand-teal/25',
  archived: 'bg-gray-400/10 text-gray-500 border border-gray-600/25',
};

const statusLabels: Record<string, string> = {
  draft: 'Spec Draft',
  internal_review: 'Internal QC Review',
  qa_review: 'Fabric QA Inspection',
  client_review: 'Buyer Approval Pending',
  revision_requested: 'Fabric Revision Required',
  approved: 'Buyer Approved',
  production_ready: 'Production Cleared',
  archived: 'Archived',
};

// ── Sample Type Taxonomy (Textile-native) ──────────────
const sampleTypeConfig: Record<string, { label: string; color: string; icon: string }> = {
  proto: { label: 'Proto Sample', color: 'bg-slate-500/10 text-slate-300 border-slate-500/20', icon: '🧪' },
  fit: { label: 'Fit Sample', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: '📐' },
  pp: { label: 'PP Sample', color: 'bg-violet-500/10 text-violet-400 border-violet-500/20', icon: '🏭' },
  lab_dip: { label: 'Lab Dip', color: 'bg-pink-500/10 text-pink-400 border-pink-500/20', icon: '🎨' },
  strike_off: { label: 'Strike Off', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20', icon: '🖨️' },
  salesman: { label: 'Salesman Sample', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20', icon: '💼' },
  top: { label: 'TOP Sample', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: '✅' },
  size_set: { label: 'Size Set', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20', icon: '📏' },
  production: { label: 'Production', color: 'bg-teal-500/10 text-teal-400 border-teal-500/20', icon: '🧵' },
};

// Helper to compute initials from user name
const getInitials = (name?: string | null) => {
  if (!name) return 'UA';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

export default function SamplesPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  
  const { data: teamMembers = [] } = useQuery({
    queryKey: ['teamMembers'],
    queryFn: () => teamService.getAll()
  });
  
  const [view, setView] = useState<'grid' | 'table'>('table');
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selectedSamples, setSelectedSamples] = useState<Set<string>>(new Set());
  
  // Sort State
  const [sortKey, setSortKey] = useState<string>('updated_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // Archive Modal State
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [sampleToArchive, setSampleToArchive] = useState<string | null>(null);
  const [isBulkArchive, setIsBulkArchive] = useState(false);

  // Advanced Filters State
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: '' as SampleStatus | '',
    sampleType: '' as SampleType | '',
    clientId: '',
    projectId: '',
    userId: '', // Assigned User
    vendorId: '',
    priority: '',
    overdue: 'all', // all | overdue | active
    tags: '',
  });

  // Queries
  const { data: samples, isLoading, refetch } = useQuery({
    queryKey: ['samples'],
    queryFn: () => samplesService.getAll(),
  });

  const { data: clients } = useQuery({ queryKey: ['clients'], queryFn: () => clientsService.getAll() });
  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: () => projectsService.getAll() });
  const { data: vendors } = useQuery({ queryKey: ['vendors'], queryFn: () => vendorsService.getAll() });

  // Mutations
  const duplicateMutation = useMutation({
    mutationFn: (id: string) => samplesService.duplicate(id),
    onSuccess: (data) => {
      addToast(`Sample successfully duplicated as ${data.name}`, 'success');
      queryClient.invalidateQueries({ queryKey: ['samples'] });
    },
    onError: () => {
      addToast('Failed to duplicate sample specification.', 'error');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => samplesService.delete(id),
    onSuccess: () => {
      addToast('Sample specification successfully archived.', 'success');
      queryClient.invalidateQueries({ queryKey: ['samples'] });
      setSelectedSamples(prev => {
        const next = new Set(prev);
        prev.forEach(id => next.delete(id));
        return next;
      });
    },
    onError: () => {
      addToast('Failed to archive sample specification.', 'error');
    }
  });

  // Event Handlers
  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectSample = (id: string) => {
    setSelectedSamples(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (filteredList: Sample[]) => {
    if (selectedSamples.size === filteredList.length) {
      setSelectedSamples(new Set());
    } else {
      setSelectedSamples(new Set(filteredList.map(s => s.id)));
    }
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const handleBulkArchive = () => {
    if (selectedSamples.size === 0) return;
    setIsBulkArchive(true);
    setIsArchiveModalOpen(true);
  };

  const confirmArchive = () => {
    if (isBulkArchive) {
      selectedSamples.forEach(id => {
        deleteMutation.mutate(id);
      });
    } else if (sampleToArchive) {
      deleteMutation.mutate(sampleToArchive);
    }
    setIsArchiveModalOpen(false);
    setSampleToArchive(null);
    setIsBulkArchive(false);
  };

  const handleBulkStatusChange = async (newStatus: SampleStatus) => {
    if (selectedSamples.size === 0) return;
    try {
      await Promise.all(
        Array.from(selectedSamples).map(id => samplesService.update(id, { status: newStatus }))
      );
      addToast(`Updated status of ${selectedSamples.size} samples.`, 'success');
      queryClient.invalidateQueries({ queryKey: ['samples'] });
      setSelectedSamples(new Set());
    } catch (e) {
      addToast('Failed to bulk update status.', 'error');
    }
  };

  // Compute Approval Aging
  const getApprovalAging = (sample: Sample) => {
    if (!sample.deadline) return { label: 'No Deadline', color: 'text-text-muted bg-white/[0.02] border-white/5' };
    
    const deadlineDate = new Date(sample.deadline);
    const now = new Date();
    const diffTime = deadlineDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { 
        label: `OVERDUE ${Math.abs(diffDays)}d`, 
        color: 'text-red-400 bg-red-500/10 border-red-500/20 animate-pulse font-bold' 
      };
    } else if (diffDays <= 3) {
      return { 
        label: `Aging due in ${diffDays}d`, 
        color: 'text-orange-400 bg-orange-500/10 border-orange-500/20 font-bold' 
      };
    } else {
      return { 
        label: `Aging ${diffDays}d left`, 
        color: 'text-text-secondary bg-white/5 border-white/10' 
      };
    }
  };

  // Filter & Sort Logic
  const filtered = (samples || [])
    .filter((s: Sample) => {
      // 1. Search filter
      if (search) {
        const query = search.toLowerCase();
        const matchesName = s.name.toLowerCase().includes(query);
        const matchesSku = s.sku?.toLowerCase().includes(query);
        const matchesType = s.type.toLowerCase().includes(query);
        if (!matchesName && !matchesSku && !matchesType) return false;
      }

      // 2. Status filter
      if (filters.status && s.status !== filters.status) return false;

      // 2b. Sample Type filter
      if (filters.sampleType && s.sampleType !== filters.sampleType) return false;

      // 3. Client filter
      if (filters.clientId && s.client_id !== filters.clientId) return false;

      // 4. Project filter
      if (filters.projectId && s.project_id !== filters.projectId) return false;

      // 5. Assigned User filter
      if (filters.userId && s.userId !== filters.userId) return false;

      // 6. Vendor filter
      if (filters.vendorId && s.vendor_id !== filters.vendorId) return false;

      // 7. Priority filter
      if (filters.priority && s.priority !== filters.priority) return false;

      // 8. Overdue filter
      if (filters.overdue !== 'all') {
        if (!s.deadline) return false;
        const isOverdue = new Date(s.deadline).getTime() < Date.now();
        if (filters.overdue === 'overdue' && !isOverdue) return false;
        if (filters.overdue === 'active' && isOverdue) return false;
      }

      // 9. Tags filter
      if (filters.tags) {
        const queryTag = filters.tags.toLowerCase();
        const hasTag = s.tags?.some(t => t.toLowerCase().includes(queryTag));
        if (!hasTag) return false;
      }

      return true;
    })
    .sort((a: Sample, b: Sample) => {
      let comparison = 0;
      if (sortKey === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortKey === 'sku') {
        comparison = (a.sku || '').localeCompare(b.sku || '');
      } else if (sortKey === 'gsm') {
        comparison = a.gsm - b.gsm;
      } else if (sortKey === 'status') {
        comparison = a.status.localeCompare(b.status);
      } else if (sortKey === 'updated_at') {
        comparison = new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
      }

      return sortDir === 'asc' ? comparison : -comparison;
    });

  if (isLoading) {
    return <TableSkeleton />;
  }

  return (
    <div className="space-y-5 animate-fade-in pb-16">
      <title>Fabric Specifications Library | TextileOps</title>
      <meta name="description" content="Textile-native fabric specification library. Manage yarn counts, GSM weights, Pantone references, dye lots, and buyer approvals." />
      {/* Top Banner Header */}
      <PageHeader
        title="Fabric Specifications"
        description="Yarn compositions, weave structures, dye lots, Pantone references, and buyer approval tracking."
        badge={filtered.length}
        actions={
          <div className="flex gap-2">
            <button 
              onClick={() => refetch()}
              className="p-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl transition-all"
              title="Refresh database"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <LockedButton
              href="/samples/new"
              className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-brand-teal-hover hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-brand-teal/10"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              New Spec sheet
            </LockedButton>
          </div>
        }
      />

      {/* high Density Operational Control Panel */}
      <div className="bg-navy-800 p-4 rounded-xl border border-white/5 space-y-3 shadow-xl">
        <div className="flex flex-col md:flex-row gap-3 justify-between items-start md:items-center">
          
          {/* Left search & filters expander */}
          <div className="flex items-center gap-2 flex-1 w-full md:w-auto">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search specs by SKU, name, fiber..."
                className="w-full bg-navy-900 border border-white/5 rounded-lg py-2 pl-10 pr-3.5 text-xs focus:border-brand-teal/40 outline-none transition-all placeholder-white/20 text-white font-medium"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "px-3.5 py-2 rounded-lg text-xs font-bold transition-all border flex items-center gap-2",
                showFilters 
                  ? "bg-brand-teal/10 border-brand-teal/30 text-brand-teal font-black" 
                  : "bg-navy-900 border-white/5 text-text-secondary hover:text-white"
              )}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Advanced Filters
              {(filters.status || filters.clientId || filters.projectId || filters.userId || filters.vendorId || filters.priority || filters.overdue !== 'all' || filters.tags) && (
                <span className="w-2 h-2 rounded-full bg-brand-teal inline-block animate-pulse" />
              )}
            </button>
          </div>

          {/* Right Layout View Controls & Bulk Actions */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            
            {/* Bulk Actions Dropdown */}
            {selectedSamples.size > 0 && (
              <div className="flex bg-navy-900 border border-white/5 rounded-lg p-0.5 animate-scale-in items-center gap-1">
                <span className="text-[10px] font-bold text-brand-teal px-2">{selectedSamples.size} Selected</span>
                <button
                  onClick={() => handleBulkStatusChange('approved')}
                  className="px-2.5 py-1.5 hover:bg-white/5 rounded text-[10px] font-bold text-emerald-400 transition-colors"
                >
                  Bulk Approve
                </button>
                <button
                  onClick={handleBulkArchive}
                  className="px-2.5 py-1.5 hover:bg-red-500/10 rounded text-[10px] font-bold text-red-400 transition-colors flex items-center gap-1.5"
                >
                  <Trash2 className="w-3 h-3" />
                  Archive
                </button>
              </div>
            )}

            {/* Layout View Toggles */}
            <div className="flex bg-navy-900 border border-white/5 rounded-lg p-0.5">
              {[
                { key: 'table' as const, icon: List, title: 'Operational Table View' },
                { key: 'grid' as const, icon: Grid2X2, title: 'Visual browsing Grid' },
              ].map((v) => (
                <button
                  key={v.key}
                  onClick={() => setView(v.key)}
                  title={v.title}
                  className={cn(
                    "p-1.5 rounded-md transition-all",
                    view === v.key ? "bg-brand-teal text-navy-900 font-bold" : "text-text-muted hover:text-white"
                  )}
                >
                  <v.icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Expandable Advanced Filters Drawer */}
        {showFilters && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-navy-900/60 p-4 rounded-lg border border-white/5 animate-slide-down">
            <div>
              <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1 font-mono">Workflow Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as SampleStatus | '' }))}
                className="w-full bg-navy-850 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none"
              >
                <option value="">All Statuses</option>
                {Object.entries(statusLabels).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1 font-mono">Sample Type</label>
              <select
                value={filters.sampleType}
                onChange={(e) => setFilters(prev => ({ ...prev, sampleType: e.target.value as SampleType | '' }))}
                className="w-full bg-navy-850 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none"
              >
                <option value="">All Sample Types</option>
                {Object.entries(sampleTypeConfig).map(([val, cfg]) => (
                  <option key={val} value={val}>{cfg.icon} {cfg.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1 font-mono">Client Account</label>
              <select
                value={filters.clientId}
                onChange={(e) => setFilters(prev => ({ ...prev, clientId: e.target.value }))}
                className="w-full bg-navy-850 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none"
              >
                <option value="">All Clients</option>
                {clients?.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1 font-mono">Project context</label>
              <select
                value={filters.projectId}
                onChange={(e) => setFilters(prev => ({ ...prev, projectId: e.target.value }))}
                className="w-full bg-navy-850 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none"
              >
                <option value="">All Projects</option>
                {projects?.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1 font-mono">Assigned Staff</label>
              <select
                value={filters.userId}
                onChange={(e) => setFilters(prev => ({ ...prev, userId: e.target.value }))}
                className="w-full bg-navy-850 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none"
              >
                <option value="">All Assignees</option>
                {teamMembers.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1 font-mono">Material Vendor</label>
              <select
                value={filters.vendorId}
                onChange={(e) => setFilters(prev => ({ ...prev, vendorId: e.target.value }))}
                className="w-full bg-navy-850 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none"
              >
                <option value="">All Vendors</option>
                {vendors?.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1 font-mono">Spec Priority</label>
              <select
                value={filters.priority}
                onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                className="w-full bg-navy-850 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none"
              >
                <option value="">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1 font-mono">Deadline Schedule</label>
              <select
                value={filters.overdue}
                onChange={(e) => setFilters(prev => ({ ...prev, overdue: e.target.value }))}
                className="w-full bg-navy-850 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none"
              >
                <option value="all">All Schedules</option>
                <option value="overdue">Overdue only</option>
                <option value="active">Active/Upcoming</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1 font-mono">Filter by Tag</label>
              <input
                type="text"
                value={filters.tags}
                onChange={(e) => setFilters(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="Type tag name..."
                className="w-full bg-navy-850 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none placeholder-white/20"
              />
            </div>

            <div className="col-span-2 sm:col-span-4 flex justify-end gap-2 pt-2 border-t border-white/5 mt-1">
              <button
                onClick={() => setFilters({ status: '', sampleType: '', clientId: '', projectId: '', userId: '', vendorId: '', priority: '', overdue: 'all', tags: '' })}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-text-secondary rounded text-[10px] font-bold uppercase transition-all"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DEFAULT VIEW: Operational Table View */}
      {view === 'table' && (
        <div className="bg-navy-800 rounded-xl border border-white/5 overflow-hidden shadow-2xl animate-slide-up">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-white/[0.02] border-b border-white/5 border-dashed">
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted w-6 text-center">
                    <input 
                      type="checkbox"
                      checked={filtered.length > 0 && selectedSamples.size === filtered.length}
                      onChange={() => toggleSelectAll(filtered)}
                      className="rounded border-white/20 bg-navy-900 text-brand-teal w-3.5 h-3.5 accent-brand-teal cursor-pointer"
                    />
                  </th>
                  <th className="px-2 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted w-6"></th>
                  <th className="px-3 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted cursor-pointer hover:text-white" onClick={() => handleSort('sku')}>
                    SKU Code {sortKey === 'sku' && (sortDir === 'asc' ? '↑' : '↓')}
                  </th>
                  <th className="px-3 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted cursor-pointer hover:text-white" onClick={() => handleSort('name')}>
                    Fabric Spec {sortKey === 'name' && (sortDir === 'asc' ? '↑' : '↓')}
                  </th>
                  <th className="px-3 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted">Sample Type</th>
                  <th className="px-3 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted">Buyer</th>
                  <th className="px-3 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted cursor-pointer hover:text-white" onClick={() => handleSort('status')}>
                    Status {sortKey === 'status' && (sortDir === 'asc' ? '↑' : '↓')}
                  </th>
                  <th className="px-3 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted text-center">Rev</th>
                  <th className="px-3 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted">Assigned User</th>
                  <th className="px-3 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted cursor-pointer hover:text-white" onClick={() => handleSort('updated_at')}>
                    Last Updated {sortKey === 'updated_at' && (sortDir === 'asc' ? '↑' : '↓')}
                  </th>
                  <th className="px-3 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted">Approval Aging</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-text-muted text-right w-16">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={13} className="px-6 py-12 text-center text-text-muted">
                      <Folder className="w-10 h-10 text-white/5 mx-auto mb-3" />
                      <p className="text-xs font-bold text-white">No fabric specifications match current filters.</p>
                      <p className="text-[10px] mt-1">Refine your search or adjust sample type / status filters.</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((sample: Sample) => {
                    const aging = getApprovalAging(sample);
                    const assignee = teamMembers.find(t => t.id === sample.userId);
                    
                    return (
                      <tr 
                        key={sample.id} 
                        className={cn(
                          "hover:bg-white/[0.01] transition-colors group select-none border-b border-white/[0.02]",
                          selectedSamples.has(sample.id) && "bg-brand-teal/[0.02] hover:bg-brand-teal/[0.03]"
                        )}
                      >
                        {/* Select Checkbox */}
                        <td className="px-4 py-2 text-center">
                          <input 
                            type="checkbox"
                            checked={selectedSamples.has(sample.id)}
                            onChange={() => toggleSelectSample(sample.id)}
                            className="rounded border-white/20 bg-navy-900 text-brand-teal w-3.5 h-3.5 accent-brand-teal cursor-pointer"
                          />
                        </td>
                        
                        {/* Star Favorite toggle */}
                        <td className="px-2 py-2">
                          <button onClick={() => toggleFavorite(sample.id)} className="text-text-muted hover:text-amber-400 transition-colors">
                            <Star className={cn("w-3.5 h-3.5", favorites.has(sample.id) && "fill-amber-400 text-amber-400")} />
                          </button>
                        </td>

                        {/* SKU */}
                        <td className="px-3 py-2 font-mono text-[11px] font-bold text-brand-teal">
                          {sample.sku || `SAM-${sample.id.slice(0, 4).toUpperCase()}`}
                        </td>

                        {/* Spec Name & Thumbnail */}
                        <td className="px-3 py-2">
                          <Link href={`/samples/${sample.id}`} className="flex items-center gap-2.5 group/link">
                            <div className="w-7 h-7 rounded border border-white/5 bg-navy-700 flex-shrink-0 overflow-hidden shadow-inner">
                              {sample.images?.[0] ? (
                                <img src={`/api/images?key=${encodeURIComponent(sample.images[0])}`} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full bg-white/[0.03]" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold text-white group-hover/link:text-brand-teal transition-colors truncate max-w-[180px] leading-tight">
                                {sample.name}
                              </p>
                              <p className="text-[9px] text-text-muted truncate mt-0.5 leading-none">
                                {sample.composition} • {sample.gsm} gsm{sample.pantoneRef ? ` • ${sample.pantoneRef}` : ''}
                              </p>
                            </div>
                          </Link>
                        </td>

                        {/* Sample Type Badge */}
                        <td className="px-3 py-2">
                          {(() => {
                            const stConfig = sampleTypeConfig[sample.sampleType || 'proto'];
                            return (
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${stConfig?.color || 'bg-slate-500/10 text-slate-300 border-slate-500/20'}`}>
                                {stConfig?.icon} {stConfig?.label || 'Proto'}
                              </span>
                            );
                          })()}
                        </td>

                        {/* Buyer */}
                        <td className="px-3 py-2 text-[10px] font-bold text-text-secondary">
                          {clients?.find(c => c.id === sample.client_id)?.name || 'Internal'}
                        </td>

                        {/* Workflow Status badge */}
                        <td className="px-3 py-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${statusColors[sample.status]}`}>
                            {statusLabels[sample.status] || sample.status}
                          </span>
                        </td>

                        {/* Version revision */}
                        <td className="px-3 py-2 text-[10px] text-text-muted font-mono text-center">
                          <span className="bg-navy-900 border border-white/5 px-1.5 py-0.5 rounded text-[10px] font-bold">
                            v{sample.current_version}
                          </span>
                        </td>

                        {/* Assigned Team Member */}
                        <td className="px-3 py-2">
                          {assignee ? (
                            <div className="flex items-center gap-1.5">
                              <div className="w-5 h-5 rounded-full bg-brand-teal/20 text-brand-teal flex items-center justify-center font-bold text-[9px]">
                                {getInitials(assignee.name)}
                              </div>
                              <span className="text-[10px] font-bold text-text-secondary">{assignee.name.split(' ')[0]}</span>
                            </div>
                          ) : (
                            <span className="text-[10px] text-text-muted italic">Unassigned</span>
                          )}
                        </td>

                        {/* Last Updated relative */}
                        <td className="px-3 py-2 text-[10px] text-text-muted font-medium">
                          {new Date(sample.updated_at).toLocaleDateString()}
                        </td>

                        {/* Approval Aging column */}
                        <td className="px-3 py-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] border font-bold ${aging.color}`}>
                            {aging.label}
                          </span>
                        </td>

                        {/* Row Actions */}
                        <td className="px-4 py-2 text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Link 
                              href={`/samples/${sample.id}`} 
                              title="Open workspace"
                              className="p-1 hover:bg-white/5 rounded text-text-muted hover:text-brand-teal transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              onClick={() => duplicateMutation.mutate(sample.id)}
                              title="Duplicate/variation"
                              className="p-1 hover:bg-white/5 rounded text-text-muted hover:text-white transition-colors"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setIsBulkArchive(false);
                                setSampleToArchive(sample.id);
                                setIsArchiveModalOpen(true);
                              }}
                              title="Archive spec"
                              className="p-1 hover:bg-red-500/10 rounded text-text-muted hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* OPTIONAL VIEW: Grid View */}
      {view === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-scale-in">
          {filtered.length === 0 ? (
            <div className="col-span-full py-16 bg-navy-800 rounded-xl border border-white/5 text-center text-text-muted">
              <Folder className="w-10 h-10 text-white/5 mx-auto mb-3" />
              <p className="text-xs font-bold text-white">No samples found.</p>
            </div>
          ) : (
            filtered.map((sample: Sample) => {
              const aging = getApprovalAging(sample);
              return (
                <div 
                  key={sample.id} 
                  className="bg-navy-800 rounded-xl border border-white/5 overflow-hidden group hover:border-brand-teal/20 transition-all flex flex-col shadow-lg"
                >
                  <div className="relative h-36 bg-navy-900 overflow-hidden flex items-center justify-center border-b border-white/5">
                    {sample.images?.[0] ? (
                      <img src={`/api/images?key=${encodeURIComponent(sample.images[0])}`} alt={sample.name} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" />
                    ) : (
                      <div className="text-center p-6 text-text-muted/30">No specification photo</div>
                    )}

                    <div className="absolute top-2.5 right-2.5 flex gap-1">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border tracking-wider ${statusColors[sample.status]}`}>
                        {statusLabels[sample.status]}
                      </span>
                    </div>

                    <div className="absolute inset-0 bg-navy-950/65 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-2">
                      <Link 
                        href={`/samples/${sample.id}`} 
                        className="px-3.5 py-1.5 bg-brand-teal text-navy-900 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-1.5 hover:bg-brand-teal-hover transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Workspace
                      </Link>
                      <button 
                        onClick={() => duplicateMutation.mutate(sample.id)}
                        className="p-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 text-white"
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-[10px] font-mono font-bold text-brand-teal">{sample.sku}</span>
                        <span className="text-[9px] font-mono text-text-muted">v{sample.current_version}</span>
                      </div>
                      <h3 className="font-bold text-xs text-white truncate mt-1">{sample.name}</h3>
                      <p className="text-[10px] text-text-muted truncate mt-0.5">{sample.composition}</p>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[8px] border font-bold ${aging.color}`}>
                        {aging.label}
                      </span>
                      <span className="text-[9px] text-text-muted">{sample.gsm} gsm</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Archive Modal */}
      <Modal 
        isOpen={isArchiveModalOpen} 
        onClose={() => {
          setIsArchiveModalOpen(false);
          setSampleToArchive(null);
          setIsBulkArchive(false);
        }} 
        title="Archive Spec Sheet" 
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-text-secondary text-sm">
            {isBulkArchive 
              ? `Are you sure you want to archive ${selectedSamples.size} selected samples?`
              : 'Are you sure you want to archive this sample spec sheet? This action cannot be undone.'}
          </p>
          <div className="flex gap-3 justify-end pt-4">
            <button
              onClick={() => {
                setIsArchiveModalOpen(false);
                setSampleToArchive(null);
                setIsBulkArchive(false);
              }}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmArchive}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              Archive
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
