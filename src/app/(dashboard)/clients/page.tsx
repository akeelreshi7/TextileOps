"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsService } from '@/services/clients';
import { inviteClientUser } from '@/app/actions/clients';
import { 
  Search, Plus, Briefcase, ShieldCheck, FileText, Activity, Users, Building2, 
  Filter, AlertCircle, Star, Trash2, Mail, Shield, UserPlus, Eye, Download, Archive
} from 'lucide-react';
import { Skeleton, TableSkeleton } from '@/components/ui/skeleton';
import { Modal } from '@/components/ui/modal';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/page-header';
import { ClientOnboardingWizard } from '@/components/clients/client-onboarding-wizard';
import { useToast } from '@/hooks/use-toast';
import { jsPDF } from "jspdf";
import { LockedButton } from '@/components/ui/locked-button';

const healthConfig: Record<string, { color: string; label: string; bg: string }> = {
  'HEALTHY': { color: 'text-emerald-400', label: 'Healthy', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  'WAITING_RESPONSE': { color: 'text-amber-400', label: 'Waiting Response', bg: 'bg-amber-400/10 border-amber-400/20' },
  'APPROVAL_DELAYED': { color: 'text-rose-400', label: 'Approval Delayed', bg: 'bg-rose-400/10 border-rose-400/20' },
  'HIGH_REVISION_LOAD': { color: 'text-indigo-400', label: 'High Revision Load', bg: 'bg-indigo-400/10 border-indigo-400/20' },
  'AT_RISK': { color: 'text-red-500', label: 'At Risk', bg: 'bg-red-500/10 border-red-500/20' },
};

export default function ClientsPage() {
  const [search, setSearch] = useState('');
  const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
  const [inviteClient, setInviteClient] = useState<any>(null);
  
  // Invitation Form state
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);

  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: () => clientsService.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => clientsService.delete(id),
    onSuccess: () => {
      addToast('Stakeholder account completely deleted.', 'success');
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
    onError: () => {
      addToast('Failed to delete stakeholder account.', 'error');
    }
  });

  const archiveMutation = useMutation({
    mutationFn: async (id: string) => {
      // Archive client by patching status to INACTIVE
      await clientsService.updateProfile(id, { status: 'INACTIVE' as any });
    },
    onSuccess: () => {
      addToast('Client status updated to INACTIVE.', 'success');
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
    onError: () => {
      addToast('Failed to archive client.', 'error');
    }
  });

  const handleArchive = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to archive client "${name}"?`)) {
      archiveMutation.mutate(id);
    }
  };

  const handleDelete = (id: string, name: string, activeProjectsCount: number) => {
    const message = activeProjectsCount > 0
      ? `WARNING: Client "${name}" has ${activeProjectsCount} active projects. Deleting them will completely hard-delete all associated projects, samples, approvals, tasks, comments, and file documents from both the database and Cloudflare R2 storage.\n\nAre you absolutely sure you want to proceed?`
      : `Are you sure you want to completely delete client "${name}"?`;

    if (window.confirm(message)) {
      deleteMutation.mutate(id);
    }
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim() || !inviteClient) return;
    setInviting(true);

    try {
      await inviteClientUser({
        name: inviteName,
        email: inviteEmail,
        clientId: inviteClient.id
      });
      addToast(`Invitation sent to ${inviteEmail}`, 'success');
      setInviteClient(null);
      setInviteName('');
      setInviteEmail('');
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    } catch (err: any) {
      addToast(err.message || 'Failed to send client portal invitation.', 'error');
    } finally {
      setInviting(false);
    }
  };

  const handleExportPDF = (client: any) => {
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
    doc.text("CLIENT SUMMARY DOSSIER", 120, 25);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(client.name, 20, 55);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Sector: ${client.industry || 'N/A'} | Location: ${client.location || 'Global'}`, 20, 62);
    doc.text(`Health Status: ${client.health || 'HEALTHY'} | Account Status: ${client.status}`, 20, 67);
    doc.text(`Assigned Coordinator: ${client.coordinator?.name || 'Unassigned'}`, 20, 72);

    doc.setFont("helvetica", "bold");
    doc.text("Active Client Projects", 20, 85);
    doc.setFont("helvetica", "normal");
    let py = 92;
    const activeProjects = (client.projects || []).filter((p: any) => p.status !== 'COMPLETED' && p.status !== 'ARCHIVED');
    if (activeProjects.length === 0) {
      doc.text("No active projects found.", 20, py);
      py += 10;
    } else {
      activeProjects.forEach((p: any, idx: number) => {
        doc.text(`${idx + 1}. ${p.name} (Deadline: ${p.deadline ? new Date(p.deadline).toLocaleDateString() : 'N/A'})`, 20, py);
        py += 8;
      });
    }

    doc.setFont("helvetica", "bold");
    doc.text("Pending Approvals", 20, py + 5);
    doc.setFont("helvetica", "normal");
    let ty = py + 12;
    const pendingApprovals = (client.approvals || []).filter((a: any) => a.status === 'client_reviewing' || a.status === 'internal_review');
    if (pendingApprovals.length === 0) {
      doc.text("No pending approvals awaiting client response.", 20, ty);
      ty += 10;
    } else {
      pendingApprovals.forEach((a: any, idx: number) => {
        doc.text(`- Sample: ${a.sample?.name || 'Ref'} [Status: ${a.status.replace('_', ' ')}]`, 20, ty);
        ty += 8;
      });
    }

    doc.save(`client_report_${client.name.replace(/\s+/g, '_')}.pdf`);
    addToast('PDF Client Report generated.', 'success');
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

  if (isLoading) {
    return <TableSkeleton />;
  }

  const filtered = (clients || []).filter((c: any) =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || (c.company?.name && c.company.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6 p-6 max-w-[1600px] mx-auto animate-fade-in pb-24">
      <title>Relationship Operations Directory | TextileOps</title>
      <meta name="description" content="List of active buyer client partner accounts, overall account health status, and active project counts." />
      
      {/* HEADER */}
      <PageHeader
        title="Client Operations"
        icon={Users}
        description="Global client coordination, portal user mapping, approvals tracking, and health metrics."
        badge={clients?.length || 0}
        actions={
          <div className="flex gap-3">
            <button className="bg-navy-900 text-text-muted px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 border border-white/5 hover:text-white transition-all">
              <Filter className="w-4 h-4" />
              Status Filter
            </button>
            <LockedButton
              onClick={() => setIsOnboardModalOpen(true)}
              className="bg-brand-teal text-navy-950 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-brand-teal/90 transition-all shadow-lg hover:shadow-brand-teal/20"
            >
              <Plus className="w-4 h-4" />
              Onboard Client
            </LockedButton>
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
            placeholder="Search operational client stakeholders..."
            className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-brand-teal/50 transition-all placeholder:text-text-muted/50"
          />
        </div>
      </div>

      {/* STAKEHOLDERS HIGH-DENSITY TABLE */}
      <div className="bg-navy-900 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="bg-navy-955/50 border-b border-white/5">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Client Name</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Coordinator</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Active Projects</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Pending Approvals</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Open Revisions</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Last Activity</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Client Health</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Portal Users</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((client: any) => {
                const health = client.health || 'HEALTHY';
                const hc = healthConfig[health] || healthConfig['HEALTHY'];
                
                // Aggregations
                const activeProjects = (client.projects || []).filter((p: any) => p.status !== 'COMPLETED' && p.status !== 'ARCHIVED');
                const pendingApprovals = (client.approvals || []).filter((a: any) => a.status === 'client_reviewing' || a.status === 'internal_review');
                
                let openRevisions = 0;
                activeProjects.forEach((p: any) => openRevisions += (p.revisions?.length || 0));
                pendingApprovals.forEach((a: any) => openRevisions += (a.revisions?.length || 0));

                // Calculate Last Activity
                let lastActivityDate = new Date(client.updatedAt);
                activeProjects.forEach((p: any) => {
                  const pDate = new Date(p.updatedAt);
                  if (pDate > lastActivityDate) lastActivityDate = pDate;
                });
                pendingApprovals.forEach((a: any) => {
                  const aDate = new Date(a.updatedAt);
                  if (aDate > lastActivityDate) lastActivityDate = aDate;
                });

                // Count active portal users
                const portalUsersCount = client.users?.length || 0;

                return (
                  <tr key={client.id} className={cn("hover:bg-white/[0.02] transition-colors group", client.isPriorityAccount && "bg-amber-500/[0.02]")}>
                    
                    {/* Client Name */}
                    <td className="px-6 py-4">
                      <Link href={`/clients/${client.id}`} className="block">
                        <span className="font-extrabold flex items-center gap-2 text-white group-hover:text-brand-teal transition-colors">
                          {client.isPriorityAccount && <Star className="w-4 h-4 text-amber-400 fill-amber-400" />}
                          {client.name}
                        </span>
                        <span className="text-[10px] font-bold text-text-muted flex items-center gap-1.5 mt-1 uppercase tracking-widest">
                          <Building2 className="w-3 h-3" />
                          {client.industry || 'Unknown Sector'} • {client.status}
                        </span>
                      </Link>
                    </td>

                    {/* Coordinator */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white">
                          {client.coordinator?.name ? client.coordinator.name.substring(0,2).toUpperCase() : 'UA'}
                        </div>
                        <span className="text-xs text-text-muted">{client.coordinator?.name || 'Unassigned'}</span>
                      </div>
                    </td>

                    {/* Active Projects */}
                    <td className="px-6 py-4">
                      {activeProjects.length > 0 ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-400/10 text-blue-400 border border-blue-400/20 text-xs font-bold">
                          <Briefcase className="w-3.5 h-3.5" /> {activeProjects.length}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>

                    {/* Pending Approvals */}
                    <td className="px-6 py-4">
                      {pendingApprovals.length > 0 ? (
                        <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-bold", 
                          health === 'APPROVAL_DELAYED' ? "bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse" : "bg-amber-400/10 text-amber-400 border-amber-400/20"
                        )}>
                          <ShieldCheck className="w-3.5 h-3.5" /> {pendingApprovals.length}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>

                    {/* Open Revisions */}
                    <td className="px-6 py-4">
                      {openRevisions > 0 ? (
                        <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-bold",
                          health === 'HIGH_REVISION_LOAD' ? "bg-indigo-400/10 text-indigo-400 border-indigo-400/20" : "bg-white/5 text-text-muted border-white/10"
                        )}>
                          <FileText className="w-3.5 h-3.5" /> {openRevisions}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>

                    {/* Last Activity */}
                    <td className="px-6 py-4 text-xs text-slate-300">
                      {formatEventTime(lastActivityDate)}
                    </td>

                    {/* Client Health */}
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-widest border",
                        hc.bg, hc.color
                      )}>
                        <Activity className="w-3.5 h-3.5" />
                        {hc.label}
                      </span>
                    </td>

                    {/* Portal Users */}
                    <td className="px-6 py-4 text-xs text-slate-300 font-bold">
                      {portalUsersCount > 0 ? (
                        <span className="bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 px-2 py-0.5 rounded">
                          {portalUsersCount} Users
                        </span>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right flex items-center justify-end gap-1.5">
                      <Link
                        href={`/clients/${client.id}`}
                        className="p-2 bg-navy-950 border border-white/5 hover:bg-white/5 text-xs text-brand-teal rounded-lg font-bold flex items-center gap-1 hover:text-white transition-all"
                        title="Open Workspace"
                      >
                        <Eye className="w-3.5 h-3.5" /> Workspace
                      </Link>
                      <button
                        onClick={() => setInviteClient(client)}
                        className="p-2 bg-navy-950 border border-white/5 hover:bg-brand-teal/10 text-xs text-slate-300 rounded-lg hover:text-brand-teal transition-all flex items-center gap-1"
                        title="Invite Portal User"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> Invite
                      </button>
                      <button
                        onClick={() => handleExportPDF(client)}
                        className="p-2 bg-navy-955 border border-white/5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors"
                        title="Generate PDF Report"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleArchive(client.id, client.name)}
                        className="p-2 bg-navy-955 border border-white/5 hover:bg-amber-500/10 rounded-lg text-slate-400 hover:text-amber-400 transition-colors"
                        title="Archive Client"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(client.id, client.name, activeProjects.length)}
                        className="p-2 hover:bg-red-500/10 rounded-lg text-text-muted hover:text-red-400 transition-colors"
                        title="Delete client account"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>

                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-text-muted text-sm">
                    No operational clients found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Onboard Client Modal */}
      <Modal isOpen={isOnboardModalOpen} onClose={() => setIsOnboardModalOpen(false)} title="Onboard New Operational Client" size="2xl">
         <ClientOnboardingWizard onClose={() => setIsOnboardModalOpen(false)} />
      </Modal>

      {/* Invite Client User Modal */}
      <Modal isOpen={!!inviteClient} onClose={() => setInviteClient(null)} title={`Invite User to ${inviteClient?.name} Client Portal`}>
        <form onSubmit={handleSendInvite} className="space-y-4 p-4">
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
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setInviteClient(null)}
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
