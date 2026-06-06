"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsService } from '@/services/clients';
import { 
  inviteClientUser, 
  getClientInvitations, 
  resendClientInvitation, 
  disableClientUserAccess,
  getClientComments,
  createClientComment
} from '@/app/actions/clients';
import { 
  Building2, Mail, MapPin, Users, Briefcase, ExternalLink,
  ChevronLeft, Plus, CheckCircle2, Clock, ShieldCheck, 
  FileText, Activity, MessageSquare, AlertTriangle, Eye, EyeOff, Trash2, Send, Lock, UserPlus, Upload, Download
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton, DetailSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Modal } from '@/components/ui/modal';

export default function ClientDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'samples' | 'approvals' | 'revisions' | 'documents' | 'portalUsers' | 'activity'>('overview');

  // Modals / forms state
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteJobTitle, setInviteJobTitle] = useState('');
  const [inviting, setInviting] = useState(false);

  // Comments feed state
  const [commentInput, setCommentInput] = useState('');
  const [commentType, setCommentType] = useState<'internal' | 'client'>('internal');
  const [submittingComment, setSubmittingComment] = useState(false);

  const { data: client, isLoading } = useQuery({
    queryKey: ['client', id],
    queryFn: () => clientsService.getById(id as string),
  });

  const { data: invitations = [], refetch: refetchInvitations } = useQuery({
    queryKey: ['client-invitations', id],
    queryFn: () => getClientInvitations(id as string),
    enabled: !!id
  });

  const { data: comments = [], refetch: refetchComments } = useQuery({
    queryKey: ['client-comments', id],
    queryFn: () => getClientComments(id as string),
    enabled: !!id
  });

  // Fetch documents (company-wide)
  const { data: allDocs = [] } = useQuery({
    queryKey: ['documents'],
    queryFn: async () => {
      const res = await fetch('/api/documents');
      if (res.ok) return res.json();
      return [];
    }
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

  const handleInviteClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    setInviting(true);

    try {
      await inviteClientUser({
        name: inviteName,
        email: inviteEmail,
        clientId: id as string,
        jobTitle: inviteJobTitle.trim() || undefined
      });
      addToast(`Invitation sent to ${inviteEmail}`, 'success');
      setIsInviteModalOpen(false);
      setInviteName('');
      setInviteEmail('');
      setInviteJobTitle('');
      refetchInvitations();
    } catch (err: any) {
      addToast(err.message || 'Failed to send client portal invitation.', 'error');
    } finally {
      setInviting(false);
    }
  };

  const handleResendInvite = async (inviteId: string) => {
    try {
      await resendClientInvitation(inviteId);
      addToast('Client portal invitation resent.', 'success');
      refetchInvitations();
    } catch (err: any) {
      addToast(err.message || 'Failed to resend invitation.', 'error');
    }
  };

  const handleDisableAccess = async (userId: string) => {
    if (window.confirm("Are you sure you want to disable this client user's portal access?")) {
      try {
        await disableClientUserAccess(userId);
        addToast('Client user portal access disabled.', 'success');
        queryClient.invalidateQueries({ queryKey: ['client', id] });
      } catch (err: any) {
        addToast(err.message || 'Failed to disable access.', 'error');
      }
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setSubmittingComment(true);

    try {
      const isInternal = commentType === 'internal';
      await createClientComment(id as string, commentInput, isInternal);
      setCommentInput('');
      addToast(isInternal ? 'Internal note saved.' : 'Message posted to Client portal.', 'success');
      refetchComments();
    } catch (err: any) {
      addToast(err.message || 'Failed to add comment.', 'error');
    } finally {
      setSubmittingComment(false);
    }
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!client) return <div className="p-20 text-center text-text-muted">Client profile not found</div>;

  const getPortalStatus = () => {
    if (!client.portalEnabled) {
      return { label: 'Contact Only', colorClass: 'text-slate-400 bg-slate-500/10 border-slate-500/20', dot: '⚪' };
    }
    
    const hasActiveUsers = client.users && client.users.some((u: any) => u.isActive);
    const hasUsers = client.users && client.users.length > 0;
    
    if (hasActiveUsers) {
      return { label: 'Active', colorClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', dot: '🟢' };
    }
    
    if (hasUsers && !hasActiveUsers) {
      return { label: 'Disabled', colorClass: 'text-rose-400 bg-rose-500/10 border-rose-500/20', dot: '🔴' };
    }
    
    if (client.invitedAt) {
      return { label: 'Invited', colorClass: 'text-amber-400 bg-amber-500/10 border-amber-500/20', dot: '🟡' };
    }
    
    return { label: 'Contact Only', colorClass: 'text-slate-400 bg-slate-500/10 border-slate-500/20', dot: '⚪' };
  };
  const portalStatus = getPortalStatus();

  // Derive metrics
  const activeProjects = (client.projects || []).filter((p: any) => p.status !== 'COMPLETED' && p.status !== 'ARCHIVED');
  const pendingApprovals = (client.approvals || []).filter((a: any) => a.status === 'client_reviewing' || a.status === 'internal_review');
  
  // Calculate Open Revisions
  let openRevisionsCount = 0;
  activeProjects.forEach((p: any) => openRevisionsCount += (p.revisions?.length || 0));

  // Extract all samples from projects
  const samples: any[] = [];
  (client.projects || []).forEach((p: any) => {
    if (p.samples) {
      p.samples.forEach((s: any) => {
        samples.push({ ...s, project: p });
      });
    }
  });

  // Extract all revisions
  const revisions: any[] = [];
  samples.forEach((s: any) => {
    if (s.revisions) {
      s.revisions.forEach((r: any) => {
        revisions.push({ ...r, sample: s });
      });
    }
  });

  // Filter client related documents
  const clientProjectIds = new Set((client.projects || []).map((p: any) => p.id));
  const clientDocs = allDocs.filter((doc: any) => 
    doc.projectId && clientProjectIds.has(doc.projectId)
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in pb-20">
      <title>{client.name} — Workspace Dashboard | TextileOps</title>
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/clients" className="p-3 bg-navy-900 border border-white/5 hover:border-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-5 h-5 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-2">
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
        <div className="flex flex-wrap gap-2.5">
          <button className="bg-navy-900 text-white px-5 py-2.5 rounded-xl font-bold transition-all border border-white/5 hover:bg-white/5 text-xs">
            Edit Account
          </button>
          <button 
            onClick={() => setIsInviteModalOpen(true)}
            className="bg-brand-teal text-navy-950 px-5 py-2.5 rounded-xl font-black transition-all shadow-lg hover:shadow-brand-teal/20 text-xs flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            Invite Client User
          </button>
          <button 
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 px-5 py-2.5 rounded-xl font-bold transition-all border border-rose-500/20 text-xs flex items-center gap-1.5 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            Delete Stakeholder
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* LEFT COMPONENT: WORKSPACE DATA */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* TABS SELECTOR */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-1 flex flex-wrap gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'projects', label: 'Projects', icon: Briefcase, count: activeProjects.length },
              { id: 'samples', label: 'Samples', icon: Users, count: samples.length },
              { id: 'approvals', label: 'Approvals', icon: ShieldCheck, count: pendingApprovals.length },
              { id: 'revisions', label: 'Revisions', icon: FileText, count: openRevisionsCount },
              { id: 'documents', label: 'Documents', icon: FileText, count: clientDocs.length },
              { id: 'portalUsers', label: 'Portal Users', icon: Users },
              { id: 'activity', label: 'Activity', icon: MessageSquare },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-wider transition-all",
                  activeTab === tab.id 
                    ? "bg-navy-950 text-white border border-white/5 shadow-inner" 
                    : "text-text-muted hover:text-white hover:bg-white/5"
                )}
              >
                <tab.icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={cn("px-1 py-0.2 rounded text-[8px]", activeTab === tab.id ? "bg-brand-teal/20 text-brand-teal" : "bg-white/10")}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW */}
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
                  <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Avg Sign-off Time</p>
                  <p className="text-3xl font-black text-white">1.8d</p>
                </div>
              </div>

              {activeProjects.length > 0 && (
                <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Current active pipelines</h3>
                  <div className="space-y-3">
                    {activeProjects.map((p: any) => (
                      <div key={p.id} className="flex justify-between items-center p-4 bg-navy-950 rounded-xl border border-white/5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                            <Briefcase className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-bold text-sm text-white">{p.name}</p>
                            <p className="text-xs text-text-muted mt-0.5">Stage: {p.stage.replace('_', ' ')}</p>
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

          {/* TAB 2: PROJECTS */}
          {activeTab === 'projects' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 space-y-4 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-4">Assigned Projects</h3>
              {client.projects && client.projects.length > 0 ? (
                <div className="divide-y divide-white/5">
                  {client.projects.map((p: any) => (
                    <div key={p.id} className="py-4 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-sm text-white">{p.name}</p>
                        <p className="text-xs text-slate-400 mt-1">{p.description || "No description provided."}</p>
                        {p.deadline && <p className="text-[10px] text-slate-500 mt-1">Deadline: {new Date(p.deadline).toLocaleDateString()}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[10px] font-bold uppercase text-slate-300">
                          {p.stage}
                        </span>
                        <span className={cn(
                          "px-2 py-1 rounded text-[10px] font-bold uppercase",
                          p.status === "ACTIVE" ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" : "bg-zinc-500/10 text-zinc-400"
                        )}>
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No projects associated with this client.</p>
              )}
            </div>
          )}

          {/* TAB 3: SAMPLES */}
          {activeTab === 'samples' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 space-y-4 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-4">Fabric Spec Sheets & Samples</h3>
              {samples.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {samples.map((s: any) => (
                    <div key={s.id} className="p-4 bg-navy-950 rounded-xl border border-white/5 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-sm text-white">{s.name}</p>
                          <p className="text-[10px] text-slate-500 uppercase font-mono mt-0.5">{s.sku || "No SKU"}</p>
                        </div>
                        <span className="px-2 py-0.5 bg-white/5 text-slate-300 text-[10px] rounded uppercase font-bold">
                          {s.status}
                        </span>
                      </div>
                      <hr className="border-white/5" />
                      <div className="text-xs space-y-1 text-slate-400">
                        <p><span className="text-slate-500 font-bold">Composition:</span> {s.composition}</p>
                        <p><span className="text-slate-500 font-bold">GSM:</span> {s.gsm} | <span className="text-slate-500 font-bold">Color:</span> {s.color}</p>
                        <p><span className="text-slate-500 font-bold">Project:</span> {s.project?.name || "General"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No samples recorded for this client's projects.</p>
              )}
            </div>
          )}

          {/* TAB 4: APPROVALS */}
          {activeTab === 'approvals' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Pending Client Approvals</h3>
              {pendingApprovals.length > 0 ? (
                <div className="space-y-3">
                  {pendingApprovals.map((a: any) => (
                    <div key={a.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{a.sample?.name || 'Unknown Sample'} Approval</p>
                        <p className="text-xs text-text-muted mt-0.5">Stage Status: {a.status.replace('_', ' ')}</p>
                        {a.deadline && <p className="text-[10px] text-slate-500 mt-1">Target Deadline: {new Date(a.deadline).toLocaleDateString()}</p>}
                      </div>
                      <span className="px-2.5 py-1 bg-white/5 border border-white/10 text-white rounded-lg text-xs font-bold">
                        {a.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No pending approvals blocking production.</p>
              )}
            </div>
          )}

          {/* TAB 5: REVISIONS */}
          {activeTab === 'revisions' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in space-y-4">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-4">Sample Spec Revisions</h3>
              {revisions.length > 0 ? (
                <div className="space-y-3">
                  {revisions.map((rev: any) => (
                    <div key={rev.id} className="p-4 bg-navy-950 rounded-xl border border-white/5 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-sm text-white">{rev.sample?.name} — Revision v{rev.versionNumber}</p>
                        <p className="text-xs text-slate-400 mt-1">Note: {rev.note || "No details."}</p>
                        <p className="text-[10px] text-slate-500 mt-1">Reason: {rev.reason || "N/A"}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] rounded font-bold">
                        {rev.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No revisions logged for this client's samples.</p>
              )}
            </div>
          )}

          {/* TAB 6: DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-black uppercase tracking-widest text-white">Spec Sheets & Shared Tech Pack Documents</h3>
              </div>
              {clientDocs.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {clientDocs.map((doc: any) => (
                    <div key={doc.id} className="p-4 bg-navy-950 rounded-xl border border-white/5 flex justify-between items-start">
                      <div>
                        <p className="font-bold text-xs text-white truncate max-w-[200px]">{doc.name}</p>
                        <p className="text-[9px] text-text-muted mt-1 uppercase tracking-wider">{doc.type} • {new Date(doc.createdAt).toLocaleDateString()}</p>
                        <span className={cn(
                          "inline-block mt-2.5 px-2 py-0.5 rounded text-[8px] font-black uppercase border",
                          doc.visibility === 'CLIENT_VISIBLE' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : 'bg-white/5 text-slate-400 border-white/5'
                        )}>
                          {doc.visibility}
                        </span>
                      </div>
                      <a 
                        href={`/api/upload/confirm?key=${doc.s3Key}`} // Mock download URL resolver
                        target="_blank"
                        className="text-brand-teal hover:text-white transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No documents shared under this client's projects.</p>
              )}
            </div>
          )}

          {/* TAB 7: PORTAL USERS */}
          {activeTab === 'portalUsers' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 space-y-6 animate-fade-in">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-black uppercase tracking-widest text-white">Invited & Active Client Portal Users</h3>
                <button
                  onClick={() => setIsInviteModalOpen(true)}
                  className="bg-brand-teal text-navy-950 px-4 py-2 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-brand-teal/90 transition-all flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Invite User
                </button>
              </div>

              {/* Active Users */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Active Access Accounts</h4>
                {client.users && client.users.length > 0 ? (
                  <div className="divide-y divide-white/5 bg-navy-950 rounded-xl p-4 border border-white/5">
                    {client.users.map((user: any) => (
                      <div key={user.id} className="py-3 flex justify-between items-center">
                        <div>
                          <p className="text-xs font-extrabold text-white flex items-center gap-2">
                            {user.name}
                            {user.jobTitle && <span className="text-[10px] font-medium text-slate-400">({user.jobTitle})</span>}
                            {!user.isActive && <span className="bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded text-[8px] uppercase">Disabled</span>}
                          </p>
                          <p className="text-[10px] text-slate-500">{user.email}</p>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          <div className="text-right">
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Last Login</p>
                            <p className="text-slate-300 mt-0.5">
                              {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "Never"}
                            </p>
                          </div>
                          {user.isActive && (
                            <button
                              onClick={() => handleDisableAccess(user.id)}
                              className="px-3 py-1.5 border border-red-500/20 bg-red-500/5 hover:bg-red-500/15 text-red-400 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-all"
                            >
                              Disable Access
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted py-2">No active portal users found.</p>
                )}
              </div>

              {/* Pending Invitations */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Sent Invitations</h4>
                {invitations.length > 0 ? (
                  <div className="divide-y divide-white/5 bg-navy-950 rounded-xl p-4 border border-white/5">
                    {invitations.map((invite: any) => {
                      const isExpired = new Date(invite.expiresAt).getTime() < Date.now();
                      const isAccepted = invite.status === "ACCEPTED" || !!invite.acceptedAt;
                      
                      return (
                        <div key={invite.id} className="py-3 flex justify-between items-center text-xs">
                          <div>
                            <p className="font-bold text-white flex items-center gap-2">
                              {invite.email}
                              {invite.jobTitle && <span className="text-[10px] font-medium text-slate-400">({invite.jobTitle})</span>}
                            </p>
                            <p className="text-[10px] text-text-muted mt-0.5">
                              Invited by {invite.invitedBy?.name || 'System'} on {new Date(invite.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={cn(
                              "px-2 py-0.5 text-[8px] font-black uppercase tracking-wider rounded",
                              isAccepted 
                                ? "bg-emerald-500/10 text-emerald-400" 
                                : isExpired 
                                ? "bg-rose-500/10 text-rose-400" 
                                : "bg-amber-500/10 text-amber-400"
                            )}>
                              {invite.status}
                            </span>
                            {!isAccepted && invite.status !== "REVOKED" && (
                              <button 
                                onClick={() => handleResendInvite(invite.id)}
                                className="text-[10px] text-brand-teal hover:underline font-black uppercase cursor-pointer"
                              >
                                Resend
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted py-2">No pending invitations.</p>
                )}
              </div>

            </div>
          )}

          {/* TAB 8: ACTIVITY (PORTAL MESSAGES & CHAT) */}
          {activeTab === 'activity' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 space-y-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white border-b border-white/5 pb-3">Client Portal Communication Feed</h3>
              
              {/* Chat messages */}
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 divide-y divide-white/[0.03]">
                {comments.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">No messages recorded in the communication log.</p>
                ) : (
                  comments.map((comm: any) => (
                    <div key={comm.id} className={cn("pt-4 first:pt-0 flex gap-3 items-start")}>
                      <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-xs shrink-0 text-brand-teal">
                        {comm.user.name ? comm.user.name[0].toUpperCase() : 'U'}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between items-center">
                          <p className="text-xs font-bold text-slate-200">
                            {comm.user.name} 
                            <span className={cn(
                              "ml-2 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded border",
                              comm.isInternal 
                                ? "bg-rose-500/10 text-rose-400 border-rose-500/20" 
                                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            )}>
                              {comm.isInternal ? "Internal Note" : "Client Portal Visible"}
                            </span>
                          </p>
                          <span className="text-[10px] text-slate-500">{new Date(comm.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-slate-300 font-light leading-relaxed">{comm.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message inputs */}
              <form onSubmit={handleAddComment} className="border-t border-white/5 pt-4 space-y-4">
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-400 cursor-pointer">
                    <input 
                      type="radio" 
                      name="commentType" 
                      checked={commentType === 'internal'} 
                      onChange={() => setCommentType('internal')}
                      className="accent-brand-teal"
                    />
                    Internal Note (Hidden from Portal)
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-400 cursor-pointer">
                    <input 
                      type="radio" 
                      name="commentType" 
                      checked={commentType === 'client'} 
                      onChange={() => setCommentType('client')}
                      className="accent-brand-teal"
                    />
                    Client Portal Message (Visible to Buyer)
                  </label>
                </div>
                <div className="relative">
                  <input
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder={commentType === 'internal' ? "Save an internal coordinator note..." : "Send a message directly to the client portal..."}
                    className="w-full bg-navy-950 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-brand-teal/50"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment || !commentInput.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-lg disabled:opacity-50 transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>

        {/* RIGHT SIDEBAR: ACCOUNT DETAILS */}
        <div className="space-y-6">
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 mb-4 text-white">
              <ShieldCheck className="w-4 h-4 text-brand-teal" />
              Portal Access Management
            </h3>
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Portal Status:</span>
                <span className={cn("px-2 py-0.5 rounded border font-black uppercase tracking-wider text-[10px]", portalStatus.colorClass)}>
                  {portalStatus.dot} {portalStatus.label}
                </span>
              </div>
              
              {client.lastLoginAt && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Last Login:</span>
                  <span className="font-bold text-white">{new Date(client.lastLoginAt).toLocaleString()}</span>
                </div>
              )}

              <div className="pt-2">
                {!client.portalEnabled ? (
                  <button
                    onClick={async () => {
                      if (!client.email || !client.contactName) {
                        addToast("Email and contact name are required to enable portal access.", "error");
                        return;
                      }
                      try {
                        await inviteClientUser({
                          email: client.email,
                          name: client.contactName,
                          clientId: client.id
                        });
                        addToast("Portal access enabled and invitation sent.", "success");
                        queryClient.invalidateQueries({ queryKey: ['client', id] });
                        refetchInvitations();
                      } catch (err: any) {
                        addToast(err.message || "Failed to enable portal access.", "error");
                      }
                    }}
                    className="w-full bg-brand-teal hover:bg-brand-teal-hover text-navy-950 font-bold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    Enable Portal Access
                  </button>
                ) : (
                  <>
                    {!client.acceptedAt && invitations.length > 0 && (
                      <button
                        onClick={async () => {
                          const pendingInvite = invitations.find((inv: any) => inv.status === 'PENDING' || !inv.acceptedAt);
                          if (pendingInvite) {
                            await handleResendInvite(pendingInvite.id);
                          } else {
                            addToast("No pending invitation found to resend.", "error");
                          }
                        }}
                        className="w-full bg-white/5 hover:bg-white/10 text-brand-teal border border-brand-teal/20 font-bold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        Resend Pending Invite
                      </button>
                    )}
                  </>
                )}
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
              <hr className="border-white/5" />
              <div>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Contact Details</p>
                <p className="text-xs font-bold text-slate-300">{client.contactName || "N/A"}</p>
                <p className="text-xs text-slate-500">{client.email || "No email"}</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Invite Modal */}
      <Modal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)} title={`Invite User to ${client.name} Client Portal`}>
        <form onSubmit={handleInviteClient} className="space-y-4 p-4">
          <p className="text-xs text-slate-400">
            Invite an external buyer contact to collaborate and sign off on fabric specs in real time.
          </p>
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-text-muted mb-2">User's Name</label>
            <input
              type="text"
              required
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="Jane Doe"
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal/50"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-text-muted mb-2">Work Email Address</label>
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="jane.doe@client.com"
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal/50"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-text-muted mb-2">Job Title</label>
            <input
              type="text"
              value={inviteJobTitle}
              onChange={(e) => setInviteJobTitle(e.target.value)}
              placeholder="e.g. QA Manager"
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal/50"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsInviteModalOpen(false)}
              className="flex-1 py-3 bg-white/5 border border-white/10 hover:border-white/20 text-xs text-text-muted hover:text-white rounded-xl font-bold uppercase tracking-wider cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={inviting}
              className="flex-1 py-3 bg-brand-teal text-navy-950 text-xs rounded-xl font-black uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2"
            >
              {inviting && <span className="w-4 h-4 border-2 border-navy-950 border-t-transparent rounded-full animate-spin" />}
              Send Portal Invite
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
