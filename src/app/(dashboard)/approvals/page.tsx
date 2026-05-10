"use client";

import { useState } from 'react';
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
  Timer,
  Send,
  Flame
} from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { approvalsService } from '@/services/approvals';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/ui/page-header';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils';

const tabs = [
  { label: 'All Requests', value: 'all', count: null },
  { label: 'Pending', value: 'pending', count: 3 },
  { label: 'In Review', value: 'review', count: 2 },
  { label: 'Revision Requested', value: 'revision', count: 1 },
  { label: 'Approved', value: 'approved', count: null },
];

const statusConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  'Pending': { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  'In Review': { icon: GitPullRequest, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  'Revision Requested': { icon: History, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  'Approved': { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  'Rejected': { icon: XCircle, color: 'text-red-400', bg: 'bg-red-400/10' },
  'Sent to Client': { icon: Send, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
};

export default function ApprovalsPage() {
  const [activeTab, setActiveTab] = useState('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: approvals, isLoading } = useQuery({
    queryKey: ['approvals'],
    queryFn: () => approvalsService.getAll(),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[400px] w-full rounded-xl" />
      </div>
    );
  }

  // Filter by tab
  const filtered = (approvals || []).filter((req: any) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return req.status === 'Pending';
    if (activeTab === 'review') return req.status === 'In Review';
    if (activeTab === 'revision') return req.status === 'Revision Requested';
    if (activeTab === 'approved') return req.status === 'Approved';
    return true;
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Approval Workflow"
        icon={GitPullRequest}
        description="Track and manage sample approvals across your organization."
        badge={approvals?.length || 0}
        actions={
          <button
            onClick={() => setIsCreateOpen(true)}
            className="bg-brand-teal text-navy-900 px-5 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-brand-teal-hover transition-all"
          >
            <Plus className="w-4 h-4" />
            New Approval
          </button>
        }
      />

      {/* Create Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Approval">
        <form onSubmit={(e) => { e.preventDefault(); setIsCreateOpen(false); }} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Sample</label>
            <select className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white">
              <option>Linen Blend SL-240</option>
              <option>Organic Cotton Twill</option>
              <option>Velvet Soft-Touch</option>
              <option>Silk Satin Prime</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Client</label>
            <select className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white">
              <option>Zara Home</option>
              <option>H&M Group</option>
              <option>West Elm</option>
              <option>Anthropologie</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Deadline</label>
            <input type="date" className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white" />
          </div>
          <button type="submit" className="w-full bg-brand-teal text-navy-900 py-3 rounded-lg font-bold hover:bg-brand-teal-hover transition-all">
            Create Approval
          </button>
        </form>
      </Modal>

      {/* Tabs */}
      <div className="flex gap-1 bg-navy-800 p-1 rounded-lg border border-white/5 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={cn(
              "px-3 py-1.5 text-[11px] font-bold rounded-md transition-all flex items-center gap-1.5",
              activeTab === tab.value
                ? "bg-brand-teal/10 text-brand-teal"
                : "text-text-muted hover:text-white"
            )}
          >
            {tab.label}
            {tab.count && (
              <span className={cn(
                "min-w-[16px] h-4 flex items-center justify-center rounded-full text-[9px] font-bold",
                activeTab === tab.value ? "bg-brand-teal text-navy-900" : "bg-white/10"
              )}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Approvals Table */}
      <div className="bg-navy-800 rounded-xl border border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.02] border-b border-white/5">
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">ID</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Client</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Sample</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Status</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Progress</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Aging</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Activity</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered?.map((req: any) => {
              const config = statusConfig[req.status] || statusConfig['Pending'];
              const StatusIcon = config.icon;
              const isOverdue = req.aging && parseInt(req.aging) > 5;

              return (
                <tr key={req.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-4 py-3">
                    <span className="font-mono text-[11px] text-brand-teal">{req.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-bold">{req.client}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium text-text-secondary">{req.sample}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <StatusIcon className={cn("w-3.5 h-3.5", config.color)} />
                      <span className={cn("text-[11px] font-bold", config.color)}>{req.status}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        {Array.from({ length: req.totalSteps || 4 }, (_, i) => (
                          <div
                            key={i}
                            className={cn(
                              "w-5 h-1.5 rounded-full",
                              i < (req.currentStep || 1) ? 'bg-brand-teal' :
                              i === (req.currentStep || 1) ? 'bg-brand-teal/40' :
                              'bg-white/10'
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-text-muted tabular-nums">{req.currentStep || 1}/{req.totalSteps || 4}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {isOverdue && <AlertTriangle className="w-3 h-3 text-red-400" />}
                      <span className={cn(
                        "text-[11px] font-medium tabular-nums",
                        isOverdue ? 'text-red-400' : 'text-text-muted'
                      )}>
                        {req.aging || '2'}d
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 text-text-muted">
                      <div className="flex items-center gap-1 text-[10px]">
                        <MessageSquare className="w-3 h-3" />
                        {req.comments}
                      </div>
                      <div className="flex items-center gap-1 text-[10px]">
                        <History className="w-3 h-3" />
                        v{req.versions}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/approvals/${req.id}`}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-teal hover:text-brand-teal-hover transition-colors opacity-0 group-hover:opacity-100"
                    >
                      Manage
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {(!approvals || filtered.length === 0) && (
        <div className="bg-navy-800 border-2 border-dashed border-white/5 rounded-xl p-16 text-center">
          <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7 text-text-muted" />
          </div>
          <h3 className="text-lg font-bold mb-1">All caught up</h3>
          <p className="text-text-muted text-sm max-w-sm mx-auto">No approvals match your current filter. New requests from clients will appear here.</p>
        </div>
      )}
    </div>
  );
}
