"use client";

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsService } from '@/services/clients';
import { 
  Building2, Mail, MapPin, Users, Briefcase, ExternalLink,
  ChevronLeft, Plus, CheckCircle2, Clock, ShieldCheck, 
  FileText, Activity, MessageSquare, AlertTriangle, Eye, EyeOff, Trash2
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton, DetailSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/page-header';
import { useToast } from '@/hooks/use-toast';

export default function ClientDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'approvals' | 'revisions'>('overview');

  const { data: client, isLoading } = useQuery({
    queryKey: ['client', id],
    queryFn: () => clientsService.getById(id as string),
  });

  const deleteMutation = useMutation({
    mutationFn: () => clientsService.delete(id as string),
    onSuccess: () => {
      addToast('Stakeholder account completely deleted.', 'success');
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      router.push('/clients');
    },
    onError: () => {
      addToast('Failed to delete stakeholder account.', 'error');
    }
  });

  const handleDelete = () => {
    if (!client) return;
    const activeProjectsCount = (client.projects || []).filter((p: any) => p.status !== 'COMPLETED').length;
    const message = activeProjectsCount > 0
      ? `WARNING: Client "${client.name}" has ${activeProjectsCount} active projects. Deleting them will completely hard-delete all associated projects, samples, approvals, tasks, comments, and file documents from both the database and Cloudflare R2 storage.\n\nAre you absolutely sure you want to proceed?`
      : `Are you sure you want to completely delete client "${client.name}"?`;

    if (window.confirm(message)) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!client) return <div className="p-20 text-center text-text-muted">Client profile not found</div>;

  // Derive metrics
  const activeProjects = (client.projects || []).filter((p: any) => p.status !== 'COMPLETED');
  const pendingApprovals = (client.approvals || []).filter((a: any) => a.status === 'client_reviewing' || a.status === 'internal_review');
  
  let openRevisions = 0;
  activeProjects.forEach((p: any) => openRevisions += (p.revisions?.length || 0));

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in">
      <title>Client Account Workspace | TextileOps</title>
      <meta name="description" content="View client contact details, active fabric samples, approval logs, and key account statistics." />
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/clients" className="p-3 bg-navy-900 border border-white/5 hover:border-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-5 h-5 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
                {client.name}
              </h1>
              {client.isPriorityAccount && (
                <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded text-[10px] font-black uppercase tracking-widest">
                  Priority Account
                </span>
              )}
            </div>
            <p className="text-text-muted text-sm font-bold flex items-center gap-2">
              <Building2 className="w-4 h-4" /> {client.industry || 'Unknown Sector'} • {client.status}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="bg-navy-900 text-white px-6 py-3 rounded-xl font-bold transition-all border border-white/5 hover:bg-white/5 text-sm">
            Edit Account
          </button>
          <button 
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 px-6 py-3 rounded-xl font-bold transition-all border border-rose-500/20 text-sm flex items-center gap-2 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            Delete Stakeholder
          </button>
          <button className="bg-brand-teal text-navy-950 px-6 py-3 rounded-xl font-black transition-all shadow-lg hover:shadow-brand-teal/20 text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Workflow
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* LEFT PANE: OPERATIONAL CONTEXT */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* TAB NAVIGATION */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-1 flex gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'projects', label: 'Projects', icon: Briefcase, count: activeProjects.length },
              { id: 'approvals', label: 'Approvals', icon: ShieldCheck, count: pendingApprovals.length },
              { id: 'revisions', label: 'Revisions', icon: FileText, count: openRevisions },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                  activeTab === tab.id 
                    ? "bg-navy-950 text-white border border-white/5 shadow-inner" 
                    : "text-text-muted hover:text-white hover:bg-white/5"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={cn("px-1.5 py-0.5 rounded text-[10px]", activeTab === tab.id ? "bg-brand-teal/20 text-brand-teal" : "bg-white/10")}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* TAB CONTENT: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid sm:grid-cols-3 gap-6">
                <div className="bg-navy-900 p-6 rounded-2xl border border-white/5">
                  <Briefcase className="w-5 h-5 text-blue-400 mb-4" />
                  <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Active Projects</p>
                  <p className="text-3xl font-black text-white">{activeProjects.length}</p>
                </div>
                <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 relative overflow-hidden">
                  <ShieldCheck className="w-5 h-5 text-amber-400 mb-4 relative z-10" />
                  <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1 relative z-10">Pending Approvals</p>
                  <p className="text-3xl font-black text-white relative z-10">{pendingApprovals.length}</p>
                  {pendingApprovals.length > 2 && <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 to-transparent" />}
                </div>
                <div className="bg-navy-900 p-6 rounded-2xl border border-white/5">
                  <Clock className="w-5 h-5 text-brand-teal mb-4" />
                  <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Avg Response Time</p>
                  <p className="text-3xl font-black text-white">1.2d</p>
                </div>
              </div>

              {activeProjects.length > 0 && (
                <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Active Production</h3>
                  <div className="space-y-3">
                    {activeProjects.map((p: any) => (
                      <div key={p.id} className="flex justify-between items-center p-4 bg-navy-950 rounded-xl border border-white/5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                            <Briefcase className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-bold text-sm text-white">{p.name}</p>
                            <p className="text-xs text-text-muted mt-0.5">Due {p.deadline}</p>
                          </div>
                        </div>
                        <span className="px-2 py-1 rounded bg-white/5 text-[10px] font-bold uppercase tracking-widest text-text-muted">
                          {p.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: APPROVALS */}
          {activeTab === 'approvals' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-black uppercase tracking-widest text-white">Pending Client Approvals</h3>
                <span className="px-2 py-1 rounded bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase tracking-widest">
                  Action Required
                </span>
              </div>
              
              {pendingApprovals.length > 0 ? (
                <div className="space-y-3">
                  {pendingApprovals.map((a: any) => (
                    <div key={a.id} className="flex flex-col gap-3 p-4 bg-navy-950 rounded-xl border border-white/5">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-sm text-white">{a.sample?.name || 'Unknown Sample'} Approval</p>
                          <p className="text-xs text-text-muted mt-0.5">Sent 2 days ago</p>
                        </div>
                        <span className="flex items-center gap-1.5 px-2 py-1 rounded bg-rose-500/10 text-rose-400 text-[10px] font-black uppercase tracking-widest border border-rose-500/20">
                          <AlertTriangle className="w-3 h-3" />
                          Aging
                        </span>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <button className="flex-1 bg-white/5 hover:bg-white/10 text-xs font-bold py-2 rounded text-white transition-colors">
                          Send Reminder
                        </button>
                        <button className="flex-1 bg-brand-teal/10 hover:bg-brand-teal/20 text-brand-teal text-xs font-bold py-2 rounded transition-colors">
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No pending approvals blocking production.</p>
              )}
            </div>
          )}

          {/* Stubs for Projects/Revisions */}
          {(activeTab === 'projects' || activeTab === 'revisions') && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-12 text-center animate-fade-in">
              <p className="text-sm font-bold text-text-muted uppercase tracking-widest">
                {activeTab} Workflow View coming soon
              </p>
            </div>
          )}

        </div>

        {/* RIGHT SIDEBAR: COMMUNICATION CENTER */}
        <div className="space-y-6">
          
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 mb-6 text-white">
              <MessageSquare className="w-4 h-4 text-brand-teal" />
              Communication Center
            </h3>

            {/* Stubbed Activity Feed ensuring strict RBAC tags */}
            <div className="relative space-y-6 before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
              
              {/* Event 1: Client Visible PDF */}
              <div className="relative flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0 z-10 relative mt-1">
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                </div>
                <div className="flex-1 bg-navy-950 p-4 rounded-xl border border-white/5">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-bold text-white">Approval PDF Shared</p>
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">
                      <Eye className="w-3 h-3" /> Client Visible
                    </span>
                  </div>
                  <p className="text-xs text-text-muted">Tech Pack v2 sent to Jane Doe for final signature.</p>
                  <p className="text-[10px] text-text-muted/50 mt-3 uppercase font-bold tracking-widest">2 hours ago</p>
                </div>
              </div>

              {/* Event 2: Internal Note */}
              <div className="relative flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center shrink-0 z-10 relative mt-1">
                  <Users className="w-3.5 h-3.5 text-rose-400" />
                </div>
                <div className="flex-1 bg-navy-950 p-4 rounded-xl border border-white/5 border-l-2 border-l-rose-500">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-bold text-white">Internal Discussion</p>
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                      <EyeOff className="w-3 h-3" /> Internal Only
                    </span>
                  </div>
                  <p className="text-xs text-text-muted">Client is delaying again. If they don't sign by EOD, production is pushed 3 weeks.</p>
                  <p className="text-[10px] text-text-muted/50 mt-3 uppercase font-bold tracking-widest">Yesterday</p>
                </div>
              </div>

              {/* Event 3: Client Revision Request */}
              <div className="relative flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-brand-teal/20 border border-brand-teal/30 flex items-center justify-center shrink-0 z-10 relative mt-1">
                  <Activity className="w-3.5 h-3.5 text-brand-teal" />
                </div>
                <div className="flex-1 bg-navy-950 p-4 rounded-xl border border-white/5">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-bold text-white">Revision Requested</p>
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">
                      <Eye className="w-3 h-3" /> Client Visible
                    </span>
                  </div>
                  <p className="text-xs text-text-muted">Client requested a color strike-off change (Pantone 123C).</p>
                  <p className="text-[10px] text-text-muted/50 mt-3 uppercase font-bold tracking-widest">2 days ago</p>
                </div>
              </div>

            </div>
          </div>

          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 mb-4 text-white">
              <Building2 className="w-4 h-4 text-brand-teal" />
              Account Context
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Primary Coordinator</p>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white">
                    {client.coordinator?.name ? client.coordinator.name.substring(0,2).toUpperCase() : 'UA'}
                  </div>
                  <span className="text-xs font-bold text-white">{client.coordinator?.name || 'Unassigned'}</span>
                </div>
              </div>
              <hr className="border-white/5" />
              <div>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Location</p>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-text-muted" /> {client.location || 'Unknown'}
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
