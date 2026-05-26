"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  GitBranch, 
  ArrowLeftRight, 
  CheckCircle2, 
  Clock, 
  Layers, 
  User as UserIcon, 
  Calendar, 
  RotateCcw, 
  Search, 
  Filter, 
  Plus, 
  Lock, 
  Check, 
  FileText, 
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Tag,
  Briefcase
} from 'lucide-react';
import { revisionsService } from '@/services/revisions';
import { samplesService } from '@/services/samples';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { TableSkeleton } from '@/components/ui/skeleton';

export default function RevisionsPage() {
  const queryClient = useQueryClient();
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSampleId, setSelectedSampleId] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // New Revision Form State
  const [newSampleId, setNewSampleId] = useState('');
  const [newType, setNewType] = useState('INTERNAL');
  const [newNote, setNewNote] = useState('');
  const [newReason, setNewReason] = useState('');
  const [composition, setComposition] = useState('');
  const [gsm, setGsm] = useState('');
  const [color, setColor] = useState('');
  const [weaveType, setWeaveType] = useState('');
  const [finishType, setFinishType] = useState('');
  const [vendor, setVendor] = useState('');

  // 1. Fetch Revisions
  const { data: revisions = [], isLoading: isRevisionsLoading } = useQuery({
    queryKey: ['revisions', selectedSampleId, selectedStatus, selectedType],
    queryFn: () => revisionsService.getAll({
      sampleId: selectedSampleId !== 'all' ? selectedSampleId : undefined,
      status: selectedStatus !== 'all' ? selectedStatus : undefined,
      revisionType: selectedType !== 'all' ? selectedType : undefined,
    }),
  });

  // 2. Fetch Samples for dropdowns
  const { data: samples = [] } = useQuery({
    queryKey: ['samples'],
    queryFn: () => samplesService.getAll(),
  });

  // 3. Create Revision Mutation
  const createMutation = useMutation({
    mutationFn: (payload: any) => revisionsService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revisions'] });
      setIsDrawerOpen(false);
      resetForm();
    },
  });

  if (isRevisionsLoading) {
    return <TableSkeleton />;
  }

  const resetForm = () => {
    setNewSampleId('');
    setNewType('INTERNAL');
    setNewNote('');
    setNewReason('');
    setComposition('');
    setGsm('');
    setColor('');
    setWeaveType('');
    setFinishType('');
    setVendor('');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSampleId || !newNote || !newType) return;

    createMutation.mutate({
      sampleId: newSampleId,
      revisionType: newType,
      note: newNote,
      reason: newReason,
      composition: composition || undefined,
      gsm: gsm ? parseInt(gsm, 10) : undefined,
      color: color || undefined,
      weaveType: weaveType || undefined,
      finishType: finishType || undefined,
      vendor: vendor || undefined,
    });
  };

  // Filter local items by search bar query
  const filteredRevisions = revisions.filter(rev => {
    const query = searchQuery.toLowerCase();
    const noteMatch = rev.note.toLowerCase().includes(query);
    const reasonMatch = rev.reason?.toLowerCase().includes(query) || false;
    const sampleMatch = rev.sample?.name?.toLowerCase().includes(query) || false;
    return noteMatch || reasonMatch || sampleMatch;
  });

  // KPIs
  const totalSnapshots = revisions.length;
  const lockedCount = revisions.filter(r => r.status === 'PRODUCTION_READY').length;
  const pendingCount = revisions.filter(r => r.status === 'PENDING').length;
  const approvedCount = revisions.filter(r => r.status === 'APPROVED').length;

  return (
    <div className="space-y-8 p-6 max-w-7xl mx-auto">
      <title>Version Control & Revisions | TextileOps</title>
      <meta name="description" content="Trace exact spec sheet snapshots, revision reasons, version number increments, and locked states." />
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-white flex items-center gap-3">
            <GitBranch className="w-8 h-8 text-brand-teal animate-pulse" />
            Version Control & Revisions
          </h1>
          <p className="text-text-muted mt-1.5 text-sm">
            Trace exact spec snapshots, lock production states, and coordinate manufacturing lineage branches.
          </p>
        </div>
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="bg-brand-teal hover:bg-brand-teal/90 text-navy-950 px-5 py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-brand-teal/20 flex items-center gap-2 text-sm self-start md:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          New Spec Revision
        </button>
      </div>

      {/* KPI METRICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {[
          { label: 'Total Snapshots', value: totalSnapshots, icon: Layers, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Production Ready', value: lockedCount, icon: Lock, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Approved Iterations', value: approvedCount, icon: CheckCircle2, color: 'text-brand-teal', bg: 'bg-brand-teal/10' },
          { label: 'Pending Validations', value: pendingCount, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' },
        ].map((card, i) => (
          <div key={i} className="bg-navy-900 border border-white/5 p-5 rounded-2xl flex items-center justify-between shadow-inner">
            <div>
              <span className="text-xs text-text-muted font-semibold uppercase tracking-wider">{card.label}</span>
              <h3 className="text-2xl font-black text-white mt-1">{card.value}</h3>
            </div>
            <div className={cn("p-3 rounded-xl shrink-0", card.bg)}>
              <card.icon className={cn("w-6 h-6", card.color)} />
            </div>
          </div>
        ))}
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-navy-900 border border-white/5 p-5 rounded-2xl space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search revisions by note, reason, or fabric name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-navy-950 border border-white/5 rounded-xl text-sm text-white placeholder-text-muted focus:border-brand-teal/50 focus:outline-none transition-all"
            />
          </div>

          {/* Sample selector */}
          <div className="w-full md:w-64">
            <select
              value={selectedSampleId}
              onChange={(e) => setSelectedSampleId(e.target.value)}
              className="w-full px-4 py-3 bg-navy-950 border border-white/5 rounded-xl text-sm text-white focus:border-brand-teal/50 focus:outline-none transition-all"
            >
              <option value="all">All Linked Samples</option>
              {samples.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.sku})</option>
              ))}
            </select>
          </div>

          {/* Revision Category */}
          <div className="w-full md:w-48">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-4 py-3 bg-navy-950 border border-white/5 rounded-xl text-sm text-white focus:border-brand-teal/50 focus:outline-none transition-all"
            >
              <option value="all">All Revision Types</option>
              <option value="CLIENT">Client Revisions</option>
              <option value="INTERNAL">Internal Revisions</option>
              <option value="QA">QA Revisions</option>
              <option value="PRODUCTION">Production Revisions</option>
              <option value="VENDOR">Vendor Revisions</option>
            </select>
          </div>

          {/* Status selector */}
          <div className="w-full md:w-48">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-4 py-3 bg-navy-950 border border-white/5 rounded-xl text-sm text-white focus:border-brand-teal/50 focus:outline-none transition-all"
            >
              <option value="all">All Statuses</option>
              <option value="PENDING">Pending Review</option>
              <option value="APPROVED">Approved</option>
              <option value="PRODUCTION_READY">Production Ready</option>
            </select>
          </div>

        </div>
      </div>

      {/* REVISIONS TABLE VIEW */}
      {filteredRevisions.length === 0 ? (
        <div className="bg-navy-900 border border-white/5 p-16 rounded-3xl text-center">
          <Layers className="w-12 h-12 text-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white mb-1">No controlled revisions found</h3>
          <p className="text-text-muted text-sm max-w-md mx-auto">
            Try adjusting your search queries or category filters to locate registered specification snapshots.
          </p>
        </div>
      ) : (
        <div className="bg-navy-900 border border-white/5 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/5 bg-navy-950 text-xs font-bold text-text-muted uppercase tracking-wider">
                  <th className="py-4 px-6">Version</th>
                  <th className="py-4 px-6">Sample</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Change Summary</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Timestamp</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredRevisions.map((rev) => {
                  const hasSpecDiff = rev.gsm || rev.composition || rev.weaveType || rev.finishType || rev.color;
                  
                  return (
                    <tr key={rev.id} className="hover:bg-white/[0.02] transition-colors group">
                      
                      {/* Version Number */}
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border",
                            rev.isLocked 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                              : 'bg-navy-950 text-text-muted border-white/5'
                          )}>
                            v{rev.versionNumber}
                          </span>
                          {rev.isLocked && (
                            <Lock className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                        </div>
                      </td>

                      {/* Linked Sample Spec */}
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-navy-950 border border-white/10 flex items-center justify-center font-bold text-xs text-brand-teal shrink-0">
                            {rev.sample?.sku?.slice(0, 3) || 'SMP'}
                          </div>
                          <div>
                            <span className="font-bold text-white block hover:text-brand-teal transition-colors">
                              {rev.sample?.name || 'Unknown Spec'}
                            </span>
                            <span className="text-[11px] text-text-muted block">
                              {rev.sample?.sku}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Revision Type Category badge */}
                      <td className="py-5 px-6">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                          rev.revisionType === 'CLIENT' && 'bg-blue-400/10 text-blue-400 border-blue-400/20',
                          rev.revisionType === 'INTERNAL' && 'bg-zinc-400/10 text-zinc-400 border-zinc-400/20',
                          rev.revisionType === 'QA' && 'bg-amber-400/10 text-amber-400 border-amber-400/20',
                          rev.revisionType === 'PRODUCTION' && 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
                          rev.revisionType === 'VENDOR' && 'bg-purple-400/10 text-purple-400 border-purple-400/20'
                        )}>
                          {rev.revisionType}
                        </span>
                      </td>

                      {/* Summary Note & Details */}
                      <td className="py-5 px-6 max-w-xs">
                        <span className="text-sm font-bold text-white block truncate">
                          {rev.note}
                        </span>
                        {hasSpecDiff ? (
                          <div className="flex flex-wrap gap-2 mt-1.5">
                            {rev.composition && (
                              <span className="text-[10px] bg-navy-950 text-text-muted px-2 py-0.5 rounded border border-white/5">
                                Comp: {rev.composition}
                              </span>
                            )}
                            {rev.gsm && (
                              <span className="text-[10px] bg-navy-950 text-text-muted px-2 py-0.5 rounded border border-white/5">
                                GSM: {rev.gsm}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-text-muted italic">No spec snapshot modifications</span>
                        )}
                      </td>

                      {/* Status badge */}
                      <td className="py-5 px-6">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 text-xs font-bold",
                          rev.status === 'PENDING' && 'text-amber-400',
                          rev.status === 'APPROVED' && 'text-brand-teal',
                          rev.status === 'PRODUCTION_READY' && 'text-emerald-400',
                          rev.status === 'ARCHIVED' && 'text-text-muted'
                        )}>
                          <span className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            rev.status === 'PENDING' && 'bg-amber-400 animate-pulse',
                            rev.status === 'APPROVED' && 'bg-brand-teal shadow-[0_0_8px_#1FA971]',
                            rev.status === 'PRODUCTION_READY' && 'bg-emerald-400',
                            rev.status === 'ARCHIVED' && 'bg-text-muted'
                          )} />
                          {rev.status === 'PRODUCTION_READY' ? 'Production Ready' : rev.status.toLowerCase()}
                        </span>
                      </td>

                      {/* Author & Date */}
                      <td className="py-5 px-6">
                        <div className="flex flex-col gap-0.5 text-xs">
                          <span className="text-white font-semibold flex items-center gap-1">
                            <UserIcon className="w-3 h-3 text-text-muted" />
                            {rev.user?.name || 'Coordinator'}
                          </span>
                          <span className="text-text-muted text-[10px]">
                            {rev.createdAt}
                          </span>
                        </div>
                      </td>

                      {/* Inspect operations */}
                      <td className="py-5 px-6 text-right">
                        <Link
                          href={`/revisions/${rev.id}`}
                          className="inline-flex items-center gap-1 bg-white/5 hover:bg-brand-teal/10 text-white hover:text-brand-teal px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border border-white/5"
                        >
                          Compare Spec
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SLIDE-OUT SPEC DRAWER */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-navy-950/70 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xl bg-navy-900 border-l border-white/5 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-250">
            
            {/* Drawer Header */}
            <div className="p-6 border-b border-white/5 bg-navy-950 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-brand-teal" />
                  Initiate Spec Revision
                </h3>
                <p className="text-xs text-text-muted mt-1">Snapshot exact structural fabric parameters in the history engine.</p>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="text-text-muted hover:text-white text-sm font-bold p-2 hover:bg-white/5 rounded-lg transition-all"
              >
                Close
              </button>
            </div>

            {/* Drawer Form */}
            <form onSubmit={handleCreate} className="flex-1 overflow-y-auto p-6 space-y-5">
              
              {/* Select Sample */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-text-muted">Target Fabric Spec *</label>
                <select
                  required
                  value={newSampleId}
                  onChange={(e) => {
                    setNewSampleId(e.target.value);
                    // Autofill initial composition & gsm if possible
                    const selected = samples.find(s => s.id === e.target.value);
                    if (selected) {
                      setComposition(selected.composition || '');
                      setGsm(selected.gsm?.toString() || '');
                      setColor(selected.color || '');
                      setWeaveType(selected.weaveType || '');
                      setFinishType(selected.finishType || '');
                    }
                  }}
                  className="w-full px-4 py-3 bg-navy-950 border border-white/5 rounded-xl text-sm text-white focus:border-brand-teal/50 focus:outline-none"
                >
                  <option value="">Select Parent Fabric Spec</option>
                  {samples.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.sku})</option>
                  ))}
                </select>
              </div>

              {/* Revision Type & Note */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-text-muted">Revision Category *</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full px-4 py-3 bg-navy-950 border border-white/5 rounded-xl text-sm text-white focus:border-brand-teal/50 focus:outline-none"
                  >
                    <option value="CLIENT">Client Revision</option>
                    <option value="INTERNAL">Internal Revision</option>
                    <option value="QA">QA Revision</option>
                    <option value="PRODUCTION">Production Revision</option>
                    <option value="VENDOR">Vendor Revision</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-text-muted">Color Spec</label>
                  <input
                    type="text"
                    placeholder="e.g. Natural Beige"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full px-4 py-3 bg-navy-950 border border-white/5 rounded-xl text-sm text-white focus:border-brand-teal/50 focus:outline-none"
                  />
                </div>
              </div>

              {/* Spec Parameters */}
              <div className="bg-navy-950/50 p-4 rounded-2xl border border-white/5 space-y-4">
                <span className="text-xs font-black uppercase text-brand-teal tracking-widest block mb-1">Fabric Specifications Snapshot</span>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Fiber Composition</label>
                    <input
                      type="text"
                      placeholder="e.g. 100% Organic Cotton"
                      value={composition}
                      onChange={(e) => setComposition(e.target.value)}
                      className="w-full px-3 py-2.5 bg-navy-950 border border-white/5 rounded-lg text-xs text-white focus:border-brand-teal/50 focus:outline-none"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">GSM (Weight)</label>
                    <input
                      type="number"
                      placeholder="e.g. 240"
                      value={gsm}
                      onChange={(e) => setGsm(e.target.value)}
                      className="w-full px-3 py-2.5 bg-navy-950 border border-white/5 rounded-lg text-xs text-white focus:border-brand-teal/50 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Weave Pattern</label>
                    <input
                      type="text"
                      placeholder="e.g. Twill weave"
                      value={weaveType}
                      onChange={(e) => setWeaveType(e.target.value)}
                      className="w-full px-3 py-2.5 bg-navy-950 border border-white/5 rounded-lg text-xs text-white focus:border-brand-teal/50 focus:outline-none"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Finish Treatment</label>
                    <input
                      type="text"
                      placeholder="e.g. Mercerized softened"
                      value={finishType}
                      onChange={(e) => setFinishType(e.target.value)}
                      className="w-full px-3 py-2.5 bg-navy-950 border border-white/5 rounded-lg text-xs text-white focus:border-brand-teal/50 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Summary of Changes */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-text-muted">Change Summary *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Composition updated to 100% Organic, adjusted density."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="w-full px-4 py-3 bg-navy-950 border border-white/5 rounded-xl text-sm text-white focus:border-brand-teal/50 focus:outline-none"
                />
              </div>

              {/* Reason for Iteration */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-text-muted">Operational Reason</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Client feedback on thickness requested organic certifications."
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  className="w-full px-4 py-3 bg-navy-950 border border-white/5 rounded-xl text-sm text-white focus:border-brand-teal/50 focus:outline-none"
                />
              </div>

              {/* Submit panel */}
              <div className="pt-4 border-t border-white/5 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-bold text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex-2 px-6 py-3 bg-brand-teal text-navy-950 rounded-xl text-sm font-black transition-all hover:bg-brand-teal/90 flex items-center justify-center gap-2"
                >
                  {createMutation.isPending ? 'Logging Spec...' : 'Commit Spec Revision'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
