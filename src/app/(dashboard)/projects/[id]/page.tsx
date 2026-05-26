"use client";

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectsService } from '@/services/projects';
import {
  Briefcase, ChevronLeft, Calendar, FileText, CheckCircle2, Layers,
  Plus, Activity, Target, MessageSquare, ListTodo, Store, Eye,
  ArrowRight, ShieldCheck, Download, AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton, DetailSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { AvatarGroup } from '@/components/ui/avatar-group';
import { useToast } from '@/hooks/use-toast';

const tabs = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'tna', label: 'TNA Timeline', icon: Calendar },
  { id: 'samples', label: 'Samples', icon: Layers },
  { id: 'approvals', label: 'Approvals', icon: ShieldCheck },
  { id: 'revisions', label: 'Revisions', icon: FileText },
  { id: 'tasks', label: 'Tasks', icon: ListTodo },
  { id: 'vendors', label: 'Vendors', icon: Store },
];

const stages = ['PLANNING', 'SAMPLING', 'INTERNAL_REVIEW', 'CLIENT_APPROVAL', 'PRODUCTION_READY', 'MANUFACTURING', 'DELIVERED'];
const stageLabels: any = { PLANNING: 'Planning', SAMPLING: 'Sampling', INTERNAL_REVIEW: 'Internal Review', CLIENT_APPROVAL: 'Client App.', PRODUCTION_READY: 'Production', MANUFACTURING: 'Manufacturing', DELIVERED: 'Delivered' };

export default function ProjectDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  // Blocker form state
  const [showBlockerForm, setShowBlockerForm] = useState(false);
  const [blockerForm, setBlockerForm] = useState({
    blockerType: 'pending_buyer_approval',
    severity: 'warning',
    description: '',
  });

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsService.getById(id as string),
  });

  // Blocker mutations
  const createBlockerMutation = useMutation({
    mutationFn: (blocker: any) => projectsService.createBlocker(id as string, blocker),
    onSuccess: () => {
      addToast('Production blocker reported.', 'warning');
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    },
    onError: () => {
      addToast('Failed to report blocker.', 'error');
    }
  });

  const resolveBlockerMutation = useMutation({
    mutationFn: ({ blockerId, isResolved }: { blockerId: string; isResolved: boolean }) => 
      projectsService.resolveBlocker(id as string, blockerId, isResolved),
    onSuccess: () => {
      addToast('Production blocker resolved.', 'success');
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    },
    onError: () => {
      addToast('Failed to resolve blocker.', 'error');
    }
  });

  // TNA mutations
  const initializeTNAMutation = useMutation({
    mutationFn: (milestones: any[]) => projectsService.createTNATemplate(id as string, milestones),
    onSuccess: () => {
      addToast('TNA milestone calendar initialized.', 'success');
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    },
    onError: () => {
      addToast('Failed to initialize TNA milestones.', 'error');
    }
  });

  const updateTNAMilestoneMutation = useMutation({
    mutationFn: (updateData: any) => projectsService.updateTNAMilestone(id as string, updateData),
    onSuccess: () => {
      addToast('TNA milestone updated.', 'success');
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    },
    onError: () => {
      addToast('Failed to update TNA milestone.', 'error');
    }
  });

  const updateStage = useMutation({
    mutationFn: (stage: string) => projectsService.update(id as string, { stage }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', id] })
  });

  // Dynamic Readiness Score calculation
  const calculateReadinessScore = (proj: any) => {
    let score = 0;
    const samples = proj.samples || [];
    const hasSamples = samples.length > 0;
    
    // 1. All fabric specs approved
    const allSpecsApproved = hasSamples && samples.every((s: any) => s.status === 'approved' || s.status === 'production_ready');
    if (allSpecsApproved) score += 20;
    
    // 2. Color/shade approved
    const allColorsApproved = hasSamples && samples.every((s: any) => s.colorApprovalStatus === 'shade_approved');
    if (allColorsApproved) score += 15;
    
    // 3. Buyer approval received
    const approvals = samples.flatMap((s: any) => s.approvals || []);
    const hasApprovals = approvals.length > 0;
    const allApprovalsApproved = hasApprovals && approvals.every((a: any) => a.status === 'approved' || a.status === 'production_ready');
    if (allApprovalsApproved || (hasSamples && !hasApprovals)) score += 20;
    
    // 4. QA clearance
    const qaCleared = hasSamples && samples.every((s: any) => ['client_review', 'approved', 'production_ready'].includes(s.status));
    if (qaCleared) score += 15;
    
    // 5. Vendor confirmed
    const allVendorsAssigned = hasSamples && samples.every((s: any) => s.vendorId != null);
    if (allVendorsAssigned) score += 10;
    
    // 6. No active blockers
    const unresolvedBlockers = (proj.productionBlockers || []).filter((b: any) => !b.isResolved);
    if (unresolvedBlockers.length === 0) score += 10;
    
    // 7. TNA milestones on track
    const delayedMilestones = (proj.tnaMilestones || []).filter((m: any) => m.status === 'delayed');
    if (delayedMilestones.length === 0) score += 10;
    
    return score;
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!project) return <div className="p-20 text-center text-text-muted">Project Operation not found</div>;

  // Calculate Aggregations
  let activeSamples = project.samples?.length || 0;
  let pendingApprovals = 0;
  let totalRevisions = 0;
  project.samples?.forEach((s: any) => {
    pendingApprovals += s.approvals?.filter((a: any) => a.status !== 'approved' && a.status !== 'production_ready').length || 0;
    totalRevisions += s.revisions?.length || 0;
  });
  
  const now = new Date();
  const overdueTasks = (project.tasks || []).filter((t: any) => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < now).length;
  
  const currentStageIndex = stages.indexOf(project.stage || 'PLANNING');

  return (
    <div className="space-y-6 p-6 max-w-[1600px] mx-auto animate-fade-in pb-20">
      <title>Project Specification Hub | TextileOps</title>
      <meta name="description" content="Detailed workspace for tracking technical fabric specifications, approval logs, and coordinator tasks for this project." />
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/projects" className="p-3 bg-navy-900 border border-white/5 hover:border-white/20 rounded-xl transition-all group">
            <ChevronLeft className="w-6 h-6 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-black tracking-tight">{project.name}</h1>
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-brand-teal/10 text-brand-teal border border-brand-teal/20">
                {project.client?.name || 'Internal Collection'}
              </span>
              {project.isClientVisible && (
                <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center gap-1">
                  <Eye className="w-3 h-3" /> Client Visible
                </span>
              )}
            </div>
            <p className="text-text-muted text-sm font-medium flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Coordinator: <span className="text-white">{project.coordinator?.name || 'Unassigned'}</span>
            </p>
          </div>
        </div>
        
        {/* Production Readiness Score Gauge */}
        {project && (
          <div className="flex items-center gap-3 bg-navy-900 px-4 py-2.5 rounded-xl border border-white/5 shadow-inner select-none">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-white/5"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={cn(
                    calculateReadinessScore(project) >= 80 ? "text-emerald-400" :
                    calculateReadinessScore(project) >= 50 ? "text-amber-400" : "text-rose-500"
                  )}
                  strokeDasharray={`${calculateReadinessScore(project)}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-[11px] font-black text-white font-mono">{calculateReadinessScore(project)}%</span>
            </div>
            <div>
              <span className="text-[9px] font-black text-text-muted uppercase tracking-wider block">Readiness Rating</span>
              <span className="text-xs font-bold text-white">
                {calculateReadinessScore(project) >= 80 ? "Staging Cleared" :
                 calculateReadinessScore(project) >= 50 ? "Approvals Pending" : "Specs Incomplete"}
              </span>
            </div>
          </div>
        )}

        {/* Top Actions */}
        <div className="flex gap-3">
          <button 
            onClick={() => alert('PDF Engine will bundle timelines, samples, and approvals.')}
            className="bg-navy-900 text-text-muted px-5 py-3 rounded-xl font-bold text-xs flex items-center gap-2 border border-white/5 hover:text-white hover:border-white/20 transition-all shadow-lg"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
          <Link href="/samples/new" className="bg-brand-teal text-navy-950 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-brand-teal/90 transition-all shadow-lg hover:shadow-brand-teal/20">
            <Plus className="w-4 h-4" />
            Create Sample
          </Link>
        </div>
      </div>

      {/* QUICK STATS ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Samples', value: activeSamples, icon: Layers, color: 'text-indigo-400', bg: 'bg-indigo-400/10 border-indigo-400/20' },
          { label: 'Pending Approvals', value: pendingApprovals, icon: ShieldCheck, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20' },
          { label: 'Total Revisions', value: totalRevisions, icon: FileText, color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/20' },
          { label: 'Overdue Tasks', value: overdueTasks, icon: CheckCircle2, color: overdueTasks > 0 ? 'text-rose-400' : 'text-emerald-400', bg: overdueTasks > 0 ? 'bg-rose-400/10 border-rose-400/20' : 'bg-emerald-400/10 border-emerald-400/20' },
        ].map((stat, i) => (
          <div key={i} className="bg-navy-900 p-5 rounded-2xl border border-white/5 flex items-center justify-between group">
            <div>
              <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-3xl font-black text-white font-mono">{stat.value}</p>
            </div>
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border", stat.bg)}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
          </div>
        ))}
      </div>

      {/* PROJECT TIMELINE (Visual Stage Tracker) */}
      <div className="bg-navy-900 border border-white/5 p-6 rounded-2xl shadow-xl overflow-x-auto">
        <div className="flex items-center justify-between min-w-[800px]">
          {stages.map((stage, index) => {
            const isCompleted = index < currentStageIndex;
            const isCurrent = index === currentStageIndex;
            return (
              <div key={stage} className="flex-1 flex flex-col relative group cursor-pointer" onClick={() => updateStage.mutate(stage)}>
                <div className="flex items-center mb-3">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 transition-all",
                    isCompleted ? "bg-brand-teal border-brand-teal text-navy-950" :
                    isCurrent ? "bg-navy-800 border-brand-teal text-brand-teal ring-4 ring-brand-teal/20" :
                    "bg-navy-800 border-white/10 text-text-muted group-hover:border-white/30"
                  )}>
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-[10px] font-black">{index + 1}</span>}
                  </div>
                  {index < stages.length - 1 && (
                    <div className={cn(
                      "flex-1 h-1 mx-2 rounded-full transition-all",
                      isCompleted ? "bg-brand-teal" : "bg-white/5"
                    )} />
                  )}
                </div>
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-widest",
                  isCurrent ? "text-brand-teal" : isCompleted ? "text-white" : "text-text-muted"
                )}>
                  {stageLabels[stage]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* MISSION CONTROL SPLIT LAYOUT */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* LEFT PANE: DEEP EMBEDDED LISTS */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Tabs */}
          <div className="flex space-x-2 bg-navy-900 p-1.5 rounded-xl border border-white/5 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap",
                  activeTab === tab.id
                    ? "bg-navy-800 text-brand-teal shadow-md"
                    : "text-text-muted hover:text-white hover:bg-white/5"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB CONTENT AREAS */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6 min-h-[500px]">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <h3 className="text-sm font-black uppercase tracking-widest text-text-muted border-b border-white/5 pb-3">Project Summary</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{project.description || 'No description provided for this project operation.'}</p>
                
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="bg-navy-950 border border-white/5 p-4 rounded-xl">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block mb-1">Target Deadline</span>
                    <span className="text-sm font-medium text-white">{project.deadline ? new Date(project.deadline).toLocaleDateString() : 'Unscheduled'}</span>
                  </div>
                  <div className="bg-navy-950 border border-white/5 p-4 rounded-xl">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block mb-1">Assigned Client</span>
                    <span className="text-sm font-medium text-white">{project.client?.name || 'Internal'}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'tna' && (
              <div className="space-y-6 animate-fade-in text-xs">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-white">Time & Action (TNA) Calendar</h3>
                    <p className="text-[10px] text-text-muted mt-0.5">Track critical paths for yarn booking, dyeing, cutting, assembly, and shipping.</p>
                  </div>
                  {(project.tnaMilestones || []).length > 0 && (
                    <button
                      onClick={() => {
                        if (window.confirm("Are you sure you want to reset and re-initialize the milestone calendar? All actual dates and delay notes will be lost.")) {
                          const today = new Date();
                          const template = [
                            { name: 'Yarn Booking', plannedDate: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 1 },
                            { name: 'Knitting / Weaving', plannedDate: new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 2 },
                            { name: 'Dyeing & Washing', plannedDate: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 3 },
                            { name: 'Fabric QA Inspection', plannedDate: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 4 },
                            { name: 'Pattern Grading & Cutting', plannedDate: new Date(today.getTime() + 18 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 5 },
                            { name: 'Stitching / Assembly', plannedDate: new Date(today.getTime() + 23 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 6 },
                            { name: 'Finishing & Trimming', plannedDate: new Date(today.getTime() + 26 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 7 },
                            { name: 'Packing & Final QC', plannedDate: new Date(today.getTime() + 29 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 8 },
                            { name: 'Port Dispatch / Shipment', plannedDate: new Date(today.getTime() + 32 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 9 },
                          ];
                          initializeTNAMutation.mutate(template);
                        }
                      }}
                      className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg border border-white/5 text-[10px] font-bold text-white transition-all"
                    >
                      Reset Timeline
                    </button>
                  )}
                </div>

                {(!project.tnaMilestones || project.tnaMilestones.length === 0) ? (
                  <div className="p-12 text-center bg-navy-950/40 border border-dashed border-white/5 rounded-2xl space-y-4">
                    <Calendar className="w-10 h-10 text-white/5 mx-auto" />
                    <div>
                      <p className="font-bold text-white text-xs">TNA Calendar Not Initialized</p>
                      <p className="text-[10px] text-text-muted mt-1 max-w-sm mx-auto">No Time & Action tracking has been set up for this production order yet. Initialize the standard 9-step factory milestone path.</p>
                    </div>
                    <button
                      onClick={() => {
                        const today = new Date();
                        const template = [
                          { name: 'Yarn Booking', plannedDate: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 1 },
                          { name: 'Knitting / Weaving', plannedDate: new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 2 },
                          { name: 'Dyeing & Washing', plannedDate: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 3 },
                          { name: 'Fabric QA Inspection', plannedDate: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 4 },
                          { name: 'Pattern Grading & Cutting', plannedDate: new Date(today.getTime() + 18 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 5 },
                          { name: 'Stitching / Assembly', plannedDate: new Date(today.getTime() + 23 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 6 },
                          { name: 'Finishing & Trimming', plannedDate: new Date(today.getTime() + 26 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 7 },
                          { name: 'Packing & Final QC', plannedDate: new Date(today.getTime() + 29 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 8 },
                          { name: 'Port Dispatch / Shipment', plannedDate: new Date(today.getTime() + 32 * 24 * 60 * 60 * 1000).toISOString(), sortOrder: 9 },
                        ];
                        initializeTNAMutation.mutate(template);
                      }}
                      className="px-5 py-2.5 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-xl text-xs font-black uppercase tracking-wider"
                    >
                      Initialize TNA Calendar
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative border-l border-white/5 ml-4 pl-6 space-y-6">
                      {project.tnaMilestones.map((m: any) => {
                        const planned = new Date(m.plannedDate);
                        const actual = m.actualDate ? new Date(m.actualDate) : null;
                        const isOverdue = !actual && planned < new Date() && m.status !== 'completed';
                        
                        return (
                          <div key={m.id} className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-navy-950/40 p-4 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                            {/* Timeline Node Dot */}
                            <div className={cn(
                              "absolute w-3.5 h-3.5 rounded-full -left-[31px] border-2 border-navy-900 z-10",
                              m.status === 'completed' ? 'bg-emerald-400' :
                              m.status === 'in_progress' ? 'bg-blue-400 ring-4 ring-blue-500/15' :
                              m.status === 'delayed' || isOverdue ? 'bg-rose-400 ring-4 ring-rose-500/15' : 'bg-slate-700'
                            )} />

                            {/* Milestone Info */}
                            <div>
                              <p className="font-bold text-white text-xs flex items-center gap-2">
                                {m.name}
                                {m.status === 'delayed' && (
                                  <span className="bg-rose-500/15 text-rose-400 border border-rose-500/25 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">
                                    Delayed +{m.delayDays}d
                                  </span>
                                )}
                              </p>
                              <div className="flex gap-4 mt-1 text-[10px] text-text-muted">
                                <span>Planned: <strong className="text-white">{planned.toLocaleDateString()}</strong></span>
                                {actual && <span>Actual: <strong className="text-emerald-400">{actual.toLocaleDateString()}</strong></span>}
                                {m.delayReason && <span className="text-rose-400">Reason: {m.delayReason}</span>}
                              </div>
                            </div>

                            {/* Milestone Controls */}
                            <div className="flex gap-1.5 items-center">
                              <select
                                value={m.status}
                                onChange={(e) => {
                                  const newStatus = e.target.value;
                                  if (newStatus === 'completed') {
                                    updateTNAMilestoneMutation.mutate({
                                      milestoneId: m.id,
                                      status: 'completed',
                                      actualDate: new Date().toISOString(),
                                    });
                                  } else if (newStatus === 'delayed') {
                                    const delayDays = prompt('Enter number of delayed days:');
                                    const delayReason = prompt('Enter delay reason:');
                                    if (delayDays) {
                                      updateTNAMilestoneMutation.mutate({
                                        milestoneId: m.id,
                                        status: 'delayed',
                                        delayDays: Number(delayDays),
                                        delayReason: delayReason || 'Operational delay',
                                      });
                                    }
                                  } else {
                                    updateTNAMilestoneMutation.mutate({
                                      milestoneId: m.id,
                                      status: newStatus,
                                      actualDate: null,
                                      delayDays: null,
                                      delayReason: null,
                                    });
                                  }
                                }}
                                className="bg-navy-900 border border-white/10 rounded px-2 py-1 text-[10px] font-black uppercase text-white focus:border-brand-teal outline-none cursor-pointer"
                              >
                                <option value="upcoming">Upcoming</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="delayed">Delayed</option>
                                <option value="skipped">Skipped</option>
                              </select>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'samples' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-sm font-black uppercase tracking-widest text-text-muted">Associated Samples</h3>
                  <button className="text-xs text-brand-teal font-bold hover:underline">View All</button>
                </div>
                {project.samples?.map((sample: any) => (
                  <Link key={sample.id} href={`/samples/${sample.id}`} className="flex items-center justify-between p-4 bg-navy-950 rounded-xl border border-white/5 hover:border-white/20 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-lg flex items-center justify-center font-bold text-white text-xs">{sample.sku || 'SKU'}</div>
                      <div>
                        <p className="font-bold text-white group-hover:text-brand-teal transition-colors">{sample.name}</p>
                        <p className="text-xs text-text-muted">{sample.stage || 'Spec Draft'} • {sample.revisions?.length || 0} Revisions</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-brand-teal" />
                  </Link>
                )) || <p className="text-text-muted text-sm text-center py-10">No samples attached.</p>}
              </div>
            )}

            {activeTab === 'approvals' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-sm font-black uppercase tracking-widest text-text-muted">Operational Queue</h3>
                </div>
                {project.samples?.flatMap((s: any) => s.approvals || []).map((app: any) => (
                  <Link key={app.id} href={`/approvals/${app.id}`} className="flex items-center justify-between p-4 bg-navy-950 rounded-xl border border-white/5 hover:border-white/20 transition-all">
                    <div>
                      <p className="font-bold text-white text-sm">{app.type.replace('_', ' ').toUpperCase()}</p>
                      <p className="text-xs text-text-muted mt-1">Status: {app.status}</p>
                    </div>
                    <span className="text-xs font-bold text-brand-teal">Review</span>
                  </Link>
                )) || <p className="text-text-muted text-sm text-center py-10">No pending approvals.</p>}
              </div>
            )}
            
            {['revisions', 'tasks', 'vendors'].includes(activeTab) && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 opacity-50 py-20">
                <ListTodo className="w-12 h-12 text-text-muted" />
                <p className="text-sm font-medium text-white capitalize">{activeTab} Integration</p>
                <p className="text-xs text-text-muted max-w-xs">This embedded pane will list the corresponding operational entities attached to this project.</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: ACTIVITY & COMMUNICATION */}
        <div className="space-y-6">
          {/* Action Hub */}
          <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 shadow-xl">
            <h3 className="text-xs font-black text-text-muted uppercase tracking-widest mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm font-bold text-white flex items-center gap-3">
                <Target className="w-4 h-4 text-brand-teal" /> Request Global Approval
              </button>
              <button className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm font-bold text-white flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-blue-400" /> Send Client Update
              </button>
              <button className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm font-bold text-rose-400 flex items-center gap-3 mt-4">
                Archive Project
              </button>
            </div>
          </div>

          {/* Active Production Blockers Card */}
          <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="text-xs font-black text-text-muted uppercase tracking-widest flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                Active Blockers
              </h3>
              <button
                onClick={() => setShowBlockerForm(!showBlockerForm)}
                className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-[9px] text-white font-black uppercase rounded border border-white/5"
              >
                {showBlockerForm ? 'Cancel' : 'Report Blocker'}
              </button>
            </div>

            {/* Inline Blocker Creation Form */}
            {showBlockerForm && (
              <div className="p-4 bg-navy-950 border border-white/5 rounded-xl space-y-3 animate-slide-down">
                <div>
                  <label className="block text-[9px] font-black text-text-muted uppercase mb-1">Blocker Type</label>
                  <select
                    value={blockerForm.blockerType}
                    onChange={(e) => setBlockerForm({ ...blockerForm, blockerType: e.target.value })}
                    className="w-full bg-navy-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                  >
                    <option value="pending_buyer_approval">Pending Buyer Approval</option>
                    <option value="vendor_qa_delay">Vendor QA Delay</option>
                    <option value="missing_fabric_spec">Missing Fabric Spec</option>
                    <option value="revision_conflict">Revision Conflict</option>
                    <option value="material_shortage">Material Shortage</option>
                    <option value="pending_lab_dip">Pending Lab Dip</option>
                    <option value="pending_trim_approval">Pending Trim Approval</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-black text-text-muted uppercase mb-1">Severity</label>
                  <select
                    value={blockerForm.severity}
                    onChange={(e) => setBlockerForm({ ...blockerForm, severity: e.target.value })}
                    className="w-full bg-navy-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                  >
                    <option value="info">💡 Low (Info)</option>
                    <option value="warning">⚠ Medium (Warning)</option>
                    <option value="critical">⚡ High (Critical)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-black text-text-muted uppercase mb-1">Description</label>
                  <textarea
                    value={blockerForm.description}
                    onChange={(e) => setBlockerForm({ ...blockerForm, description: e.target.value })}
                    rows={2}
                    placeholder="Describe loom delay or yarn shortage..."
                    className="w-full bg-navy-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!blockerForm.description.trim()) {
                      addToast('Blocker description required.', 'error');
                      return;
                    }
                    createBlockerMutation.mutate(blockerForm);
                    setBlockerForm({ blockerType: 'pending_buyer_approval', severity: 'warning', description: '' });
                    setShowBlockerForm(false);
                  }}
                  className="w-full py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-xs font-black uppercase tracking-wider"
                >
                  Publish Blocker
                </button>
              </div>
            )}

            {/* Blockers list */}
            <div className="space-y-2">
              {(!project.productionBlockers || project.productionBlockers.filter((b: any) => !b.isResolved).length === 0) ? (
                <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-center">
                  <p className="text-[10px] text-emerald-400 font-bold leading-relaxed">
                    ✓ All clear. No active production blockers. Loom lines clear.
                  </p>
                </div>
              ) : (
                project.productionBlockers.filter((b: any) => !b.isResolved).map((blocker: any) => (
                  <div key={blocker.id} className="p-3 bg-navy-950 border border-white/5 rounded-xl space-y-2 relative group hover:border-white/10 transition-colors">
                    <div className="flex justify-between items-start">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[8px] font-black uppercase border tracking-wider",
                        blocker.severity === 'critical' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse' :
                        blocker.severity === 'warning' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                        'bg-blue-500/10 text-blue-400 border-blue-500/20'
                      )}>
                        {blocker.severity}
                      </span>
                      <button
                        onClick={() => resolveBlockerMutation.mutate({ blockerId: blocker.id, isResolved: true })}
                        className="opacity-0 group-hover:opacity-100 transition-opacity px-2 py-0.5 bg-emerald-500 hover:bg-emerald-600 text-navy-950 rounded text-[9px] font-black uppercase"
                      >
                        Resolve
                      </button>
                    </div>
                    <p className="text-[11px] text-white font-medium leading-relaxed">
                      <strong className="text-brand-teal">{blocker.blockerType.replace(/_/g, ' ').toUpperCase()}:</strong> {blocker.description}
                    </p>
                    <p className="text-[8px] text-text-muted font-mono">{new Date(blocker.createdAt).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Collapsible Activity Feed */}
          <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 shadow-xl min-h-[400px]">
            <h3 className="text-xs font-black text-text-muted uppercase tracking-widest mb-6 flex items-center justify-between">
              Activity Stream
              <span className="bg-white/10 text-white px-2 py-0.5 rounded text-[9px]">{project.timelineEvents?.length || 0}</span>
            </h3>
            
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
              {project.timelineEvents?.map((evt: any, i: number) => (
                <div key={evt.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-6 h-6 rounded-full border-4 border-navy-900 bg-brand-teal text-navy-950 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-lg z-10" />
                  <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-navy-950 p-4 rounded-xl border border-white/5 shadow">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white text-xs">{evt.stage}</span>
                      <span className="text-[9px] text-text-muted">{new Date(evt.enteredAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-[10px] text-text-muted mt-1">Stage transition initiated by {evt.user?.name || 'System'}</p>
                  </div>
                </div>
              )) || (
                <p className="text-xs text-text-muted text-center pt-10">No recent activity logged.</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
