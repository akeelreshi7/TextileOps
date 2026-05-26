"use client";

import { useState, useMemo } from 'react';
import {
  GitPullRequest,
  MessageSquare,
  History,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Plus,
  AlertTriangle,
  Send,
  Flame,
  Search,
  Filter,
  RefreshCw,
  Archive,
  Bell,
  Calendar,
  User as UserIcon,
  ChevronDown,
  Inbox,
  UserPlus,
  CheckSquare,
  Square
} from 'lucide-react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { approvalsService } from '@/services/approvals';
import { Skeleton, TableSkeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/ui/page-header';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils';

// Enterprise color mapping for manufacturing workflows
const statusConfig: Record<string, { label: string; color: string; bg: string; border: string; icon: React.ElementType }> = {
  'draft': { label: 'Spec Draft', color: 'text-slate-400', bg: 'bg-slate-400/10', border: 'border-slate-400/20', icon: Clock },
  'internal_review': { label: 'Internal QC Review', color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20', icon: GitPullRequest },
  'qa_review': { label: 'Fabric QA Inspection', color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20', icon: Shield },
  'client_reviewing': { label: 'Buyer Review', color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20', icon: UserIcon },
  'revision_requested': { label: 'Fabric Revision Required', color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/20', icon: History },
  'approved': { label: 'Buyer Approved', color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', icon: CheckCircle2 },
  'production_ready': { label: 'Production Cleared', color: 'text-teal-400', bg: 'bg-teal-400/10', border: 'border-teal-400/20', icon: Flame },
  'archived': { label: 'Archived', color: 'text-slate-500', bg: 'bg-slate-500/10', border: 'border-slate-500/20', icon: Archive },
};

function Shield({ className }: { className?: string }) {
  return <CheckCircle2 className={className} />;
}

export default function ApprovalsDashboard() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  
  // Advanced Filter Drawer State
  const [showFilters, setShowFilters] = useState(false);
  const [filterStage, setFilterStage] = useState('all');
  const [filterClient, setFilterClient] = useState('all');
  const [filterReviewer, setFilterReviewer] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterAging, setFilterAging] = useState('all');
  const [filterOverdue, setFilterOverdue] = useState(false);

  // Bulk action selection state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkActionOpen, setIsBulkActionOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  
  // Create New Approval form state
  const [newSampleId, setNewSampleId] = useState('');
  const [newClientId, setNewClientId] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [formError, setFormError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const { data: approvals, isLoading, refetch } = useQuery({
    queryKey: ['approvals'],
    queryFn: () => approvalsService.getAll(),
  });

  // Fetch samples/clients dynamically for creation options
  const { data: samples } = useQuery({
    queryKey: ['samples-options'],
    queryFn: async () => {
      const res = await fetch('/api/samples');
      return res.json();
    }
  });

  const { data: clients } = useQuery({
    queryKey: ['clients-options'],
    queryFn: async () => {
      const res = await fetch('/api/clients');
      return res.json();
    }
  });

  // Calculate high-fidelity KPIs (Attention Deck)
  const attentionStats = useMemo(() => {
    if (!approvals) return { overdue: 0, waitingClient: 0, urgent: 0, blocked: 0 };
    return approvals.reduce((acc, app) => {
      const isOverdue = app.deadline && new Date(app.deadline) < new Date() && app.rawStatus !== 'approved' && app.rawStatus !== 'production_ready';
      if (isOverdue) acc.overdue += 1;
      if (app.rawStatus === 'client_reviewing') acc.waitingClient += 1;
      if (app.sample?.priority === 'urgent' || app.sample?.priority === 'high') acc.urgent += 1;
      if (app.blockedBy) acc.blocked += 1;
      return acc;
    }, { overdue: 0, waitingClient: 0, urgent: 0, blocked: 0 });
  }, [approvals]);

  // Bulk actions triggers
  const handleBulkAction = async (action: 'approve' | 'archive') => {
    if (selectedIds.length === 0) return;
    try {
      await Promise.all(selectedIds.map(id => {
        if (action === 'approve') {
          return approvalsService.updateStatus(id, 'approved');
        } else {
          return approvalsService.updateStatus(id, 'archived');
        }
      }));
      setSelectedIds([]);
      setIsBulkActionOpen(false);
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    } catch (err) {
      console.error("Bulk action failed:", err);
    }
  };

  // Dispatch reminder notification
  const handleDispatchReminder = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await approvalsService.sendReminder(id);
      alert('Review reminder notification dispatched successfully!');
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    } catch (err) {
      console.error(err);
    }
  };

  // Create new approval
  const handleCreateApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSampleId || !newClientId) {
      setFormError('Please select both a fabric sample and buyer.');
      return;
    }
    setFormError('');
    setIsCreating(true);
    try {
      const res = await fetch('/api/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sampleId: newSampleId,
          clientId: newClientId,
          deadline: newDeadline || null
        })
      });
      if (!res.ok) throw new Error("Failed to create approval workflow");
      
      setIsCreateOpen(false);
      setNewSampleId('');
      setNewClientId('');
      setNewDeadline('');
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    } catch (err) {
      setFormError('Failed to initialize approval. Please verify database constraints.');
    } finally {
      setIsCreating(false);
    }
  };

  // Client-side dynamic filtering & sorting logic
  const filteredApprovals = useMemo(() => {
    if (!approvals) return [];
    return approvals.filter((a: any) => {
      // 1. Search term check
      const matchesSearch = 
        a.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.sample_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.client_name.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;

      // 2. Tab checks
      if (activeTab === 'pending' && a.rawStatus !== 'internal_review' && a.rawStatus !== 'qa_review') return false;
      if (activeTab === 'review' && a.rawStatus !== 'client_reviewing') return false;
      if (activeTab === 'revision' && a.rawStatus !== 'revision_requested') return false;
      if (activeTab === 'approved' && a.rawStatus !== 'approved' && a.rawStatus !== 'production_ready') return false;

      // 3. Advanced filters checks
      if (filterStage !== 'all' && a.rawStatus !== filterStage) return false;
      if (filterClient !== 'all' && a.clientId !== filterClient) return false;
      if (filterReviewer !== 'all' && a.sample?.userId !== filterReviewer) return false;
      if (filterPriority !== 'all' && a.sample?.priority !== filterPriority) return false;

      // 4. Aging check
      if (filterAging !== 'all') {
        const createdDate = new Date(a.created_at);
        const daysWaiting = Math.floor((new Date().getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
        if (filterAging === 'under_3d' && daysWaiting >= 3) return false;
        if (filterAging === 'over_3d' && daysWaiting < 3) return false;
        if (filterAging === 'over_7d' && daysWaiting < 7) return false;
      }

      // 5. Overdue check
      if (filterOverdue) {
        const isOverdue = a.deadline && new Date(a.deadline) < new Date() && a.rawStatus !== 'approved' && a.rawStatus !== 'production_ready';
        if (!isOverdue) return false;
      }

      return true;
    });
  }, [approvals, searchTerm, activeTab, filterStage, filterClient, filterReviewer, filterPriority, filterAging, filterOverdue]);

  // Compute "Needs Your Approval" personal workflow queue
  const personalQueue = useMemo(() => {
    if (!approvals) return [];
    // Prioritize workflows marked internal_review or qa_review
    return approvals.filter(a => a.rawStatus === 'internal_review' || a.rawStatus === 'qa_review').slice(0, 3);
  }, [approvals]);

  // Handle row checkboxes for bulk actions
  const handleSelectRow = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredApprovals.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredApprovals.map(a => a.id));
    }
  };

  if (isLoading) {
    return <TableSkeleton />;
  }

  return (
    <div className="space-y-6 animate-fade-in text-white antialiased">
      <title>Approvals Sign-Off Queue | TextileOps</title>
      <meta name="description" content="Review pending client approvals, QA checks, status pipeline transitions, and overdue SLA warnings." />
      {/* Page Header */}
      <PageHeader
        title="Approval Center"
        icon={GitPullRequest}
        description="TextileOps workflow engine, decision tracking, and manufacturing sign-off queues."
        badge={filteredApprovals.length}
        actions={
          <button
            onClick={() => setIsCreateOpen(true)}
            className="bg-brand-teal text-navy-900 px-5 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-brand-teal-hover transition-all shadow-[0_4px_15px_rgba(31,169,113,0.2)]"
          >
            <Plus className="w-4 h-4" />
            Create Approval
          </button>
        }
      />

      {/* 1. "WHAT REQUIRES ATTENTION" KPI ATTENTION DECK */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-navy-800 p-5 rounded-2xl border border-white/5 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-brand-teal/20 transition-all">
          <div className="absolute right-[-10px] bottom-[-10px] opacity-5 text-red-500 scale-150 group-hover:scale-[1.7] transition-transform duration-500">
            <AlertTriangle className="w-24 h-24" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider">SLA Breached / Overdue</span>
            <h3 className="text-3xl font-black text-red-400 mt-1 tabular-nums">{attentionStats.overdue}</h3>
          </div>
          <div className="w-10 h-10 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl flex items-center justify-center font-bold">
            ⚠️
          </div>
        </div>

        <div className="bg-navy-800 p-5 rounded-2xl border border-white/5 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-brand-teal/20 transition-all">
          <div className="absolute right-[-10px] bottom-[-10px] opacity-5 text-amber-500 scale-150 group-hover:scale-[1.7] transition-transform duration-500">
            <UserIcon className="w-24 h-24" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider">Waiting Client Sign-Off</span>
            <h3 className="text-3xl font-black text-amber-400 mt-1 tabular-nums">{attentionStats.waitingClient}</h3>
          </div>
          <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl flex items-center justify-center font-bold">
            ⏳
          </div>
        </div>

        <div className="bg-navy-800 p-5 rounded-2xl border border-white/5 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-brand-teal/20 transition-all">
          <div className="absolute right-[-10px] bottom-[-10px] opacity-5 text-orange-500 scale-150 group-hover:scale-[1.7] transition-transform duration-500">
            <AlertTriangle className="w-24 h-24" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider">Urgent Specifications</span>
            <h3 className="text-3xl font-black text-orange-400 mt-1 tabular-nums">{attentionStats.urgent}</h3>
          </div>
          <div className="w-10 h-10 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-xl flex items-center justify-center font-bold">
            🔥
          </div>
        </div>

        <div className="bg-navy-800 p-5 rounded-2xl border border-white/5 flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-brand-teal/20 transition-all">
          <div className="absolute right-[-10px] bottom-[-10px] opacity-5 text-purple-500 scale-150 group-hover:scale-[1.7] transition-transform duration-500">
            <Inbox className="w-24 h-24" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider">Revision Blocked</span>
            <h3 className="text-3xl font-black text-purple-400 mt-1 tabular-nums">{attentionStats.blocked}</h3>
          </div>
          <div className="w-10 h-10 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center font-bold">
            🛑
          </div>
        </div>
      </div>

      {/* 2. "Needs Your Approval" Personal Priority Queue Drawer Banner */}
      {personalQueue.length > 0 && (
        <div className="bg-gradient-to-r from-blue-950/40 to-indigo-950/20 rounded-2xl border border-blue-500/15 p-5 shadow-inner">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              <h3 className="text-sm font-black uppercase tracking-wider text-blue-300">Needs Your Approval Queue</h3>
            </div>
            <span className="text-[10px] font-bold text-slate-400">Total Assigned Priority Workloads: {personalQueue.length}</span>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            {personalQueue.map(item => (
              <Link 
                href={`/approvals/${item.id}`} 
                key={item.id}
                className="bg-navy-800/90 border border-white/5 p-4 rounded-xl hover:border-blue-500/20 transition-all flex flex-col justify-between h-[110px]"
              >
                <div>
                  <span className="text-[9px] font-mono text-slate-500">{item.id}</span>
                  <h4 className="text-xs font-bold truncate mt-0.5">{item.sample_name}</h4>
                  <p className="text-[10px] text-slate-400 truncate">{item.client_name}</p>
                </div>
                <div className="flex justify-between items-center mt-3 pt-2 border-t border-white/5">
                  <span className="text-[9px] bg-blue-500/10 text-blue-300 px-2 py-0.5 rounded font-black uppercase">
                    {statusConfig[item.rawStatus || '']?.label || item.status}
                  </span>
                  <span className="text-[9px] text-brand-teal font-bold flex items-center gap-1">
                    Sign off <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 3. High-Density Filters & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        {/* Left Side Tab Filters */}
        <div className="flex gap-1 bg-navy-800 p-1 rounded-xl border border-white/5 w-fit overflow-x-auto shrink-0">
          {[
            { label: 'All Workflows', value: 'all' },
            { label: 'Pending Internal', value: 'pending' },
            { label: 'Waiting Client', value: 'review' },
            { label: 'Revisions Requested', value: 'revision' },
            { label: 'Approved Specs', value: 'approved' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={cn(
                "px-4 py-2 text-[11px] font-bold rounded-lg transition-all shrink-0",
                activeTab === tab.value
                  ? "bg-brand-teal/10 text-brand-teal"
                  : "text-slate-400 hover:text-white"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right Side Search & Filter Drawer Trigger */}
        <div className="flex gap-2 items-center flex-1 lg:max-w-md">
          <div className="relative flex-1 group">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3 group-hover:text-white transition-colors" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search reference SKU, fabric, buyer..."
              className="w-full bg-navy-800 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:border-brand-teal outline-none transition-all group-hover:border-white/10"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all",
              showFilters 
                ? "bg-brand-teal/10 border-brand-teal/20 text-brand-teal" 
                : "bg-navy-800 border-white/5 text-slate-400 hover:text-white"
            )}
          >
            <Filter className="w-3.5 h-3.5" />
            Filters
            { (filterStage !== 'all' || filterClient !== 'all' || filterReviewer !== 'all' || filterPriority !== 'all' || filterAging !== 'all' || filterOverdue) && (
              <span className="w-2 h-2 rounded-full bg-brand-teal" />
            )}
          </button>
        </div>
      </div>

      {/* Advanced Filters Drawer Panel */}
      {showFilters && (
        <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-6 animate-fade-in relative z-20">
          <div>
            <label className="block text-[9px] font-black uppercase text-slate-500 tracking-wider mb-2">Workflow Stage</label>
            <select 
              value={filterStage}
              onChange={(e) => setFilterStage(e.target.value)}
              className="w-full bg-navy-950 border border-white/5 rounded-lg py-2 px-3 text-xs focus:border-brand-teal outline-none"
            >
              <option value="all">All Stages</option>
              <option value="draft">Draft</option>
              <option value="internal_review">Internal Review</option>
              <option value="qa_review">QA Review</option>
              <option value="client_reviewing">Client Review</option>
              <option value="revision_requested">Revision Requested</option>
              <option value="approved">Approved</option>
              <option value="production_ready">Production Ready</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase text-slate-500 tracking-wider mb-2">Buyer/Client</label>
            <select 
              value={filterClient}
              onChange={(e) => setFilterClient(e.target.value)}
              className="w-full bg-navy-950 border border-white/5 rounded-lg py-2 px-3 text-xs focus:border-brand-teal outline-none"
            >
              <option value="all">All Buyers</option>
              {clients?.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase text-slate-500 tracking-wider mb-2">Fabric Priority</label>
            <select 
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="w-full bg-navy-950 border border-white/5 rounded-lg py-2 px-3 text-xs focus:border-brand-teal outline-none"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase text-slate-500 tracking-wider mb-2">Aging SLA</label>
            <select 
              value={filterAging}
              onChange={(e) => setFilterAging(e.target.value)}
              className="w-full bg-navy-950 border border-white/5 rounded-lg py-2 px-3 text-xs focus:border-brand-teal outline-none"
            >
              <option value="all">All Durations</option>
              <option value="under_3d">Waiting &lt; 3 Days</option>
              <option value="over_3d">Waiting &gt; 3 Days</option>
              <option value="over_7d">Breached &gt; 7 Days</option>
            </select>
          </div>

          <div className="flex flex-col justify-end">
            <label className="flex items-center gap-2 cursor-pointer py-2">
              <input 
                type="checkbox"
                checked={filterOverdue}
                onChange={(e) => setFilterOverdue(e.target.checked)}
                className="accent-brand-teal rounded border-white/10"
              />
              <span className="text-xs text-slate-300 font-bold uppercase tracking-wide">Show Only Overdue</span>
            </label>
          </div>
        </div>
      )}

      {/* Bulk action sticky panel if rows selected */}
      {selectedIds.length > 0 && (
        <div className="bg-brand-teal text-navy-900 px-6 py-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 animate-fade-in shadow-2xl">
          <div className="flex items-center gap-2 font-bold text-xs">
            <CheckSquare className="w-4 h-4" />
            <span>Selected {selectedIds.length} approvals for bulk decisions</span>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => handleBulkAction('archive')}
              className="bg-navy-900/10 hover:bg-navy-900/20 text-navy-950 px-4 py-2 rounded-lg font-black text-xs transition-all flex items-center gap-1.5"
            >
              <Archive className="w-3.5 h-3.5" />
              Bulk Cancel/Archive
            </button>
            <button 
              onClick={() => handleBulkAction('approve')}
              className="bg-navy-900 text-white hover:bg-navy-950 px-5 py-2.5 rounded-lg font-black text-xs transition-all flex items-center gap-1.5 shadow-lg"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Bulk Sign Off (Approve)
            </button>
          </div>
        </div>
      )}

      {/* 4. High-Density Operational Table View */}
      <div className="bg-navy-800 rounded-2xl border border-white/5 overflow-x-auto shadow-2xl relative z-10">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            <tr className="bg-white/[0.01] border-b border-white/5">
              <th className="px-4 py-3.5 w-12 text-center">
                <button 
                  onClick={handleSelectAll}
                  className="text-slate-500 hover:text-white"
                >
                  {selectedIds.length === filteredApprovals.length ? (
                    <CheckSquare className="w-4 h-4 text-brand-teal" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
              </th>
              <th className="px-4 py-3.5 text-[9px] font-black uppercase tracking-widest text-slate-500">Fabric Sample</th>
              <th className="px-4 py-3.5 text-[9px] font-black uppercase tracking-widest text-slate-500">Buyer/Client</th>
              <th className="px-4 py-3.5 text-[9px] font-black uppercase tracking-widest text-slate-500">Linked Project</th>
              <th className="px-4 py-3.5 text-[9px] font-black uppercase tracking-widest text-slate-500">Workflow Status</th>
              <th className="px-4 py-3.5 text-[9px] font-black uppercase tracking-widest text-slate-500">Reviewer</th>
              <th className="px-4 py-3.5 text-[9px] font-black uppercase tracking-widest text-slate-500">Target Due</th>
              <th className="px-4 py-3.5 text-[9px] font-black uppercase tracking-widest text-slate-500">SLA Aging</th>
              <th className="px-4 py-3.5 text-[9px] font-black uppercase tracking-widest text-slate-500">Revisions</th>
              <th className="px-4 py-3.5 text-[9px] font-black uppercase tracking-widest text-slate-500">Priority</th>
              <th className="px-4 py-3.5 text-[9px] font-black uppercase tracking-widest text-slate-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredApprovals.map((req) => {
              const statusKey = req.rawStatus || 'internal_review';
              const config = statusConfig[statusKey] || statusConfig['internal_review'];
              const StatusIcon = config.icon;

              // Compute operational SLA Aging
              const createdDate = new Date(req.created_at);
              const daysWaiting = Math.floor((new Date().getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
              const hoursWaiting = Math.floor((new Date().getTime() - createdDate.getTime()) / (1000 * 60 * 60));
              
              const isOverdue = req.deadline && new Date(req.deadline) < new Date() && statusKey !== 'approved' && statusKey !== 'production_ready';

              let agingLabel = `${hoursWaiting}h`;
              let agingColor = 'text-blue-400 bg-blue-500/5 border-blue-500/10';

              if (isOverdue) {
                const daysOverdue = Math.floor((new Date().getTime() - new Date(req.deadline!).getTime()) / (1000 * 60 * 60 * 24));
                agingLabel = `Overdue ${daysOverdue}d`;
                agingColor = 'text-red-400 bg-red-500/5 border-red-500/10 animate-pulse';
              } else if (daysWaiting >= 3) {
                agingLabel = `Waiting ${daysWaiting}d`;
                agingColor = 'text-amber-400 bg-amber-500/5 border-amber-500/10';
              } else if (daysWaiting > 0) {
                agingLabel = `Waiting ${daysWaiting}d`;
                agingColor = 'text-blue-400 bg-blue-500/5 border-blue-500/10';
              } else {
                agingLabel = `Pending ${hoursWaiting}h`;
              }

              // Priority formatting
              const priority = req.sample?.priority || 'medium';

              return (
                <tr key={req.id} className={cn(
                  "hover:bg-white/[0.01] transition-colors group cursor-pointer",
                  req.blockedBy ? 'bg-purple-950/5' : ''
                )}>
                  <td className="px-4 py-3.5 text-center" onClick={(e) => e.stopPropagation()}>
                    <button 
                      onClick={() => handleSelectRow(req.id)}
                      className="text-slate-500 hover:text-white"
                    >
                      {selectedIds.includes(req.id) ? (
                        <CheckSquare className="w-4 h-4 text-brand-teal" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </td>

                  {/* Sample Cell (Thumbnail + name) */}
                  <td className="px-4 py-3.5">
                    <Link href={`/approvals/${req.id}`} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-slate-950 border border-white/5 overflow-hidden shrink-0">
                        <img 
                          src={req.sample?.images?.[0] || 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=100&auto=format&fit=crop'} 
                          alt={req.sample_name} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=100&auto=format&fit=crop';
                          }}
                        />
                      </div>
                      <div className="max-w-[150px]">
                        <h4 className="text-xs font-bold truncate text-white group-hover:text-brand-teal transition-colors">{req.sample_name}</h4>
                        <span className="text-[9px] font-mono text-slate-500">{req.id}</span>
                      </div>
                    </Link>
                  </td>

                  {/* Buyer Client */}
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-semibold text-slate-300">{req.client_name}</span>
                  </td>

                  {/* Linked Project */}
                  <td className="px-4 py-3.5">
                    <span className="text-xs text-slate-400">{req.sample?.project?.name || 'Bulk Catalog'}</span>
                  </td>

                  {/* Workflow Stage Status */}
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col gap-1 items-start">
                      <div className={cn(
                        "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                        config.color, config.bg, config.border
                      )}>
                        <StatusIcon className="w-3 h-3" />
                        {config.label}
                      </div>
                      {req.blockedBy && (
                        <span className="text-[8px] font-bold text-purple-400 uppercase tracking-widest bg-purple-500/10 px-2 py-0.5 rounded">
                          Blocked by: {req.blockedBy}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Reviewer */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center text-[10px] font-bold">
                        {(req.sample?.user?.name || 'U').charAt(0)}
                      </div>
                      <span className="text-xs text-slate-300 truncate max-w-[100px]">{req.sample?.user?.name || 'Unassigned'}</span>
                    </div>
                  </td>

                  {/* Target Due */}
                  <td className="px-4 py-3.5">
                    <span className={cn(
                      "text-xs font-medium tabular-nums",
                      isOverdue ? 'text-red-400 font-bold' : 'text-slate-400'
                    )}>
                      {req.deadline ? new Date(req.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No SLA'}
                    </span>
                  </td>

                  {/* SLA Aging (Urgency) */}
                  <td className="px-4 py-3.5">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-1 rounded-lg border tabular-nums",
                      agingColor
                    )}>
                      {agingLabel}
                    </span>
                  </td>

                  {/* Revisions */}
                  <td className="px-4 py-3.5 text-center">
                    <span className="text-xs font-mono font-bold text-slate-400">{req.versions || 1}</span>
                  </td>

                  {/* Priority */}
                  <td className="px-4 py-3.5">
                    <span className={cn(
                      "text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md",
                      priority === 'urgent' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      priority === 'high' ? 'bg-orange-500/10 text-orange-400' :
                      priority === 'medium' ? 'bg-blue-500/10 text-blue-400' :
                      'bg-slate-500/10 text-slate-400'
                    )}>
                      {priority}
                    </span>
                  </td>

                  {/* Actions column (Send reminder trigger) */}
                  <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex gap-2 justify-end">
                      <button 
                        onClick={(e) => handleDispatchReminder(req.id, e)}
                        className="p-1.5 bg-white/5 hover:bg-brand-teal/10 text-slate-400 hover:text-brand-teal rounded-lg transition-all border border-white/5"
                        title="Trigger dispatch reminder notification"
                      >
                        <Bell className="w-3.5 h-3.5" />
                      </button>
                      <Link 
                        href={`/approvals/${req.id}`}
                        className="bg-white/5 hover:bg-brand-teal hover:text-navy-900 border border-white/5 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
                      >
                        Manage
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Empty State */}
        {filteredApprovals.length === 0 && (
          <div className="bg-navy-800 p-16 text-center">
            <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-7 h-7 text-slate-500" />
            </div>
            <h3 className="text-lg font-bold mb-1">No Active Workflows</h3>
            <p className="text-slate-400 text-sm max-w-sm mx-auto">No fabric approvals match your search parameters. Click Create Approval to launch a workflow.</p>
          </div>
        )}
      </div>

      {/* CREATE NEW WORKFLOW OPERATION MODAL */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Approval Workflow">
        <form onSubmit={handleCreateApproval} className="space-y-5">
          {formError && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {formError}
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Fabric Sample Reference</label>
            <select 
              value={newSampleId}
              onChange={(e) => setNewSampleId(e.target.value)}
              className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none text-white"
            >
              <option value="">Select Fabric Sample...</option>
              {samples?.map((s: any) => (
                <option key={s.id} value={s.id}>{s.name} ({s.sku || s.id})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Buyer/Client</label>
            <select 
              value={newClientId}
              onChange={(e) => setNewClientId(e.target.value)}
              className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none text-white"
            >
              <option value="">Select Buyer...</option>
              {clients?.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">SLA Target Deadline</label>
            <input 
              type="date" 
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none text-white" 
            />
          </div>

          <button 
            type="submit" 
            disabled={isCreating}
            className="w-full bg-brand-teal text-navy-900 py-3 rounded-lg font-bold text-xs hover:bg-brand-teal-hover transition-all flex items-center justify-center gap-2"
          >
            {isCreating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
            Initialize Approval
          </button>
        </form>
      </Modal>
    </div>
  );
}
