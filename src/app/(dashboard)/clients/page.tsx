"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsService } from '@/services/clients';
import { 
  Search, Plus, Briefcase, ShieldCheck, FileText, Activity, Users, Building2, Filter, AlertCircle, Star, Trash2
} from 'lucide-react';
import { Skeleton, TableSkeleton } from '@/components/ui/skeleton';
import { Modal } from '@/components/ui/modal';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/page-header';
import { ClientOnboardingWizard } from '@/components/clients/client-onboarding-wizard';
import { useToast } from '@/hooks/use-toast';

const healthConfig: Record<string, { color: string; label: string; bg: string }> = {
  'HEALTHY': { color: 'text-emerald-400', label: 'Healthy', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  'WAITING_RESPONSE': { color: 'text-amber-400', label: 'Waiting Response', bg: 'bg-amber-400/10 border-amber-400/20' },
  'APPROVAL_DELAYED': { color: 'text-rose-400', label: 'Approval Delayed', bg: 'bg-rose-400/10 border-rose-400/20' },
  'HIGH_REVISION_LOAD': { color: 'text-indigo-400', label: 'High Revision Load', bg: 'bg-indigo-400/10 border-indigo-400/20' },
  'AT_RISK': { color: 'text-red-500', label: 'At Risk', bg: 'bg-red-500/10 border-red-500/20' },
};

export default function ClientsPage() {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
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

  const handleDelete = (id: string, name: string, activeProjectsCount: number) => {
    const message = activeProjectsCount > 0
      ? `WARNING: Client "${name}" has ${activeProjectsCount} active projects. Deleting them will completely hard-delete all associated projects, samples, approvals, tasks, comments, and file documents from both the database and Cloudflare R2 storage.\n\nAre you absolutely sure you want to proceed?`
      : `Are you sure you want to completely delete client "${name}"?`;

    if (window.confirm(message)) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return <TableSkeleton />;
  }

  const filtered = (clients || []).filter((c: any) =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || (c.company?.name && c.company.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6 p-6 max-w-[1600px] mx-auto animate-fade-in">
      <title>Relationship Operations Directory | TextileOps</title>
      <meta name="description" content="List of active buyer client partner accounts, overall account health status, and active project counts." />
      
      {/* HEADER */}
      <PageHeader
        title="Relationship Operations"
        icon={Users}
        description="Global client coordination, operational blocking, and account health visibility."
        badge={clients?.length || 0}
        actions={
          <div className="flex gap-3">
            <button className="bg-navy-900 text-text-muted px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 border border-white/5 hover:text-white transition-all">
              <Filter className="w-4 h-4" />
              Status Filter
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-brand-teal text-navy-950 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-brand-teal/90 transition-all shadow-lg hover:shadow-brand-teal/20"
            >
              <Plus className="w-4 h-4" />
              Onboard Client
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
            placeholder="Search operational stakeholders..."
            className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-brand-teal/50 transition-all placeholder:text-text-muted/50"
          />
        </div>
      </div>

      {/* HIGH-DENSITY OPERATIONAL TABLE */}
      <div className="bg-navy-900 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="bg-navy-955/50 border-b border-white/5">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Stakeholder</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Coordinator</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Client Health</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Active Projects</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Pending Approvals</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Open Revisions</th>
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

                return (
                  <tr key={client.id} className={cn("hover:bg-white/[0.02] transition-colors group", client.isPriorityAccount && "bg-amber-500/[0.02]")}>
                    
                    {/* Stakeholder Info */}
                    <td className="px-6 py-4">
                      <Link href={`/clients/${client.id}`} className="block">
                        <span className="font-extrabold flex items-center gap-2 text-white group-hover:text-brand-teal transition-colors">
                          {client.isPriorityAccount && <Star className="w-4 h-4 text-amber-400 fill-amber-400" />}
                          {client.name}
                        </span>
                        <span className="text-[10px] font-bold text-text-muted flex items-center gap-1.5 mt-1 uppercase tracking-widest">
                          <Building2 className="w-3 h-3" />
                          {client.industry || 'Unknown Sector'} • {client.status.replace('_', ' ')}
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

                    {/* Client Health */}
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border",
                        hc.bg, hc.color
                      )}>
                        {health === 'AT_RISK' || health === 'APPROVAL_DELAYED' ? <AlertCircle className="w-3.5 h-3.5" /> : <Activity className="w-3.5 h-3.5" />}
                        {hc.label}
                      </span>
                    </td>

                    {/* Active Projects */}
                    <td className="px-6 py-4">
                      {activeProjects.length > 0 ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-blue-400/10 text-blue-400 border border-blue-400/20 text-xs font-bold">
                          <Briefcase className="w-3.5 h-3.5" /> {activeProjects.length}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>

                    {/* Pending Approvals */}
                    <td className="px-6 py-4">
                      {pendingApprovals.length > 0 ? (
                        <span className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded border text-xs font-bold", 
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
                        <span className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded border text-xs font-bold",
                          health === 'HIGH_REVISION_LOAD' ? "bg-indigo-400/10 text-indigo-400 border-indigo-400/20" : "bg-white/5 text-text-muted border-white/10"
                        )}>
                          <FileText className="w-3.5 h-3.5" /> {openRevisions}
                        </span>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(client.id, client.name, activeProjects.length)}
                        className="p-1 hover:bg-red-500/10 rounded text-text-muted hover:text-red-400 transition-colors"
                        title="Delete client account"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>

                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-text-muted text-sm">
                    No operational clients found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Modal Stub */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Onboard New Operational Client" size="2xl">
         <ClientOnboardingWizard onClose={() => setIsModalOpen(false)} />
      </Modal>

    </div>
  );
}
