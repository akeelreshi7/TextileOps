"use client";

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { tasksService } from '@/services/tasks';
import {
  ChevronLeft, FileText, CheckCircle2, Clock, ShieldCheck, 
  Settings, Activity, MessageSquare, Briefcase, Layers,
  AlertCircle, ChevronRight, Target, Share2, CornerDownRight, Truck
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton, DetailSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { AvatarGroup } from '@/components/ui/avatar-group';

const typeIconMap: Record<string, React.ElementType> = {
  'APPROVAL': ShieldCheck,
  'QA': AlertCircle,
  'VENDOR': Briefcase,
  'REVISION': FileText,
  'PRODUCTION': Settings,
  'CLIENT': Activity,
  'DOCUMENTATION': Layers
};

const statusConfig: Record<string, { color: string; label: string; bg: string }> = {
  'OPEN': { color: 'text-slate-400', label: 'Open', bg: 'bg-slate-400/10 border-slate-400/20' },
  'ASSIGNED': { color: 'text-indigo-400', label: 'Assigned', bg: 'bg-indigo-400/10 border-indigo-400/20' },
  'IN_PROGRESS': { color: 'text-blue-400', label: 'In Progress', bg: 'bg-blue-400/10 border-blue-400/20' },
  'WAITING': { color: 'text-amber-400', label: 'Waiting', bg: 'bg-amber-400/10 border-amber-400/20' },
  'BLOCKED': { color: 'text-red-500', label: 'Blocked', bg: 'bg-red-500/10 border-red-500/20' },
  'COMPLETED': { color: 'text-emerald-400', label: 'Completed', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  'ARCHIVED': { color: 'text-zinc-600', label: 'Archived', bg: 'bg-zinc-600/10 border-zinc-600/20' },
};

export default function TaskDetailPage() {
  const { id } = useParams();
  
  const { data: task, isLoading } = useQuery({
    queryKey: ['task', id],
    queryFn: () => tasksService.getById(id as string),
  });

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!task) return <div className="p-20 text-center text-text-muted">Task not found</div>;

  const TypeIcon = typeIconMap[task.type || 'PRODUCTION'] || Settings;
  const statusKey = (task.status || 'OPEN') as keyof typeof statusConfig;
  const sc = statusConfig[statusKey] || statusConfig['OPEN'];
  const isUrgent = task.priority === 'URGENT';

  return (
    <div className="space-y-6 p-6 max-w-[1600px] mx-auto animate-fade-in pb-20">
      <title>Task Details & Execution | TextileOps</title>
      <meta name="description" content="Verify action requirements, status updates, completion logs, and priority status for this task." />
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-white/5 pb-6">
        <div className="flex items-center gap-5">
          <Link href="/tasks" className="p-3 bg-navy-900 border border-white/5 hover:border-white/20 rounded-xl transition-all group">
            <ChevronLeft className="w-6 h-6 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
                {isUrgent && <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.6)]" />}
                {task.title}
              </h1>
              <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border", sc.bg, sc.color)}>
                {sc.label}
              </span>
            </div>
            <p className="text-text-muted text-sm font-medium flex items-center gap-3">
              <span className="flex items-center gap-1"><TypeIcon className="w-4 h-4" /> {task.type}</span>
              <span>•</span>
              <span>ID: {task.id.slice(-8).toUpperCase()}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* LEFT PANE: TASK CONTENT & DEPENDENCIES */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-navy-900 p-8 rounded-2xl border border-white/5 shadow-xl">
            <h2 className="text-sm font-black uppercase tracking-widest text-text-muted mb-4">Execution Context</h2>
            <p className="text-sm text-text-secondary leading-relaxed mb-8">
              {task.description || 'No detailed instructions provided for this action.'}
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-navy-950 p-4 rounded-xl border border-white/5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block mb-2">Assigned Responsible</span>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-teal text-navy-950 flex items-center justify-center text-xs font-black">
                    {task.assignee?.name ? task.assignee.name.substring(0,2).toUpperCase() : 'UA'}
                  </div>
                  <span className="text-sm font-bold text-white">{task.assignee?.name || 'Unassigned'}</span>
                </div>
              </div>
              <div className="bg-navy-950 p-4 rounded-xl border border-white/5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block mb-2">Target Deadline</span>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 text-text-muted flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                  <span className={cn("text-sm font-bold", (task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED') ? "text-rose-400" : "text-white")}>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No Deadline'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Operational Blockers / Dependencies */}
          <div className="bg-navy-900 p-8 rounded-2xl border border-white/5 shadow-xl border-l-4 border-l-rose-500">
            <h2 className="text-sm font-black uppercase tracking-widest text-text-muted mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500" /> Dependency Blockers
            </h2>
            
            {task.blockedReason ? (
              <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl flex flex-col gap-2 mb-4">
                <span className="text-xs font-bold text-rose-400 uppercase tracking-widest">Manual Blocker</span>
                <p className="text-sm text-white font-medium">{task.blockedReason}</p>
              </div>
            ) : null}

            {task.dependentOnMe && task.dependentOnMe.length > 0 ? (
              <div className="space-y-3">
                <span className="text-xs font-bold text-text-muted uppercase tracking-widest">Waiting on Systems:</span>
                {task.dependentOnMe.map((dep: any) => (
                  <Link key={dep.id} href={`/tasks/${dep.dependsOnTaskId}`} className="flex items-center justify-between p-3 bg-navy-950 rounded-xl border border-white/5 hover:border-brand-teal/50 transition-all group">
                    <div className="flex items-center gap-3">
                      <CornerDownRight className="w-4 h-4 text-text-muted" />
                      <span className="text-sm font-bold text-white group-hover:text-brand-teal transition-colors">Task #{dep.dependsOnTaskId.slice(-6)}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-brand-teal" />
                  </Link>
                ))}
              </div>
            ) : (
              !task.blockedReason && <p className="text-sm text-text-muted italic">No active blockers.</p>
            )}
          </div>          {/* Linked Workflow Embedding */}
          <div className="bg-navy-900 p-8 rounded-2xl border border-white/5 shadow-xl">
            <h2 className="text-sm font-black uppercase tracking-widest text-text-muted mb-6">Linked Workflow Matrix</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link href={task.project ? `/projects/${task.project.id}` : '#'} className={cn("p-4 rounded-xl border transition-all", task.project ? "bg-navy-950 border-white/10 hover:border-brand-teal group" : "bg-white/[0.01] border-white/5 opacity-50 pointer-events-none")}>
                <Briefcase className={cn("w-5 h-5 mb-2", task.project ? "text-blue-400 group-hover:scale-110 transition-transform" : "text-text-muted")} />
                <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Project</span>
                <span className="text-xs font-bold text-white truncate block">{task.project?.name || 'Unlinked'}</span>
              </Link>

              <Link href={task.vendor ? `/vendors/${task.vendor.id}` : '#'} className={cn("p-4 rounded-xl border transition-all", task.vendor ? "bg-navy-955 border-white/10 hover:border-brand-teal group" : "bg-white/[0.01] border-white/5 opacity-50 pointer-events-none")}>
                <Truck className={cn("w-5 h-5 mb-2", task.vendor ? "text-amber-400 group-hover:scale-110 transition-transform" : "text-text-muted")} />
                <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Vendor</span>
                <span className="text-xs font-bold text-white truncate block">{task.vendor?.name || 'Unlinked'}</span>
              </Link>

              <Link href={task.sample ? `/samples/${task.sample.id}` : '#'} className={cn("p-4 rounded-xl border transition-all", task.sample ? "bg-navy-955 border-white/10 hover:border-brand-teal group" : "bg-white/[0.01] border-white/5 opacity-50 pointer-events-none")}>
                <Layers className={cn("w-5 h-5 mb-2", task.sample ? "text-indigo-400 group-hover:scale-110 transition-transform" : "text-text-muted")} />
                <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Sample</span>
                <span className="text-xs font-bold text-white truncate block">{task.sample?.sku || task.sample?.name || 'Unlinked'}</span>
              </Link>
              
              <Link href={task.approval ? `/approvals/${task.approval.id}` : '#'} className={cn("p-4 rounded-xl border transition-all", task.approval ? "bg-navy-955 border-white/10 hover:border-brand-teal group" : "bg-white/[0.01] border-white/5 opacity-50 pointer-events-none")}>
                <ShieldCheck className={cn("w-5 h-5 mb-2", task.approval ? "text-emerald-400 group-hover:scale-110 transition-transform" : "text-text-muted")} />
                <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Approval Queue</span>
                <span className="text-xs font-bold text-white truncate block">{task.approval ? `App-${task.approval.id.slice(-4)}` : 'Unlinked'}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* RIGHT PANE: ACTIONS & ACTIVITY */}
        <div className="space-y-6">
          
          {/* Action Hub */}
          <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 shadow-xl">
            <h3 className="text-xs font-black text-text-muted uppercase tracking-widest mb-4">Execution Actions</h3>
            <div className="space-y-2">
              <button className="w-full text-left p-3 rounded-xl bg-brand-teal text-navy-950 hover:bg-brand-teal/90 transition-colors text-sm font-black uppercase tracking-wider flex items-center gap-3 justify-center shadow-lg">
                <CheckCircle2 className="w-4 h-4" /> Mark Completed
              </button>
              <button className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm font-bold text-white flex items-center gap-3">
                <Share2 className="w-4 h-4 text-blue-400" /> Delegate Assignee
              </button>
              <button className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm font-bold text-rose-400 flex items-center gap-3 mt-4">
                <AlertCircle className="w-4 h-4" /> Flag as Blocked
              </button>
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 shadow-xl min-h-[400px] flex flex-col">
            <h3 className="text-xs font-black text-text-muted uppercase tracking-widest mb-6 border-b border-white/5 pb-3">Operational Thread</h3>
            
            <div className="flex-1 space-y-4">
              <div className="text-center text-xs text-text-muted italic opacity-50 py-10">
                <MessageSquare className="w-8 h-8 mx-auto mb-2" />
                No comments or status shifts recorded yet.
              </div>
            </div>

            <div className="mt-4 relative">
              <input 
                type="text" 
                placeholder="Log an update or @mention team..." 
                className="w-full bg-navy-950 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-brand-teal transition-colors"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-white/5 hover:bg-brand-teal hover:text-navy-950 flex items-center justify-center transition-colors text-text-muted">
                <CornerDownRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
