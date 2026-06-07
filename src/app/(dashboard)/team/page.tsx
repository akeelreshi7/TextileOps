"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teamService } from '@/services/team';
import { 
  Users, Plus, Search, Mail, ShieldAlert, CheckCircle2, Clock, 
  UserPlus, UserCheck, Trash2, Shield, Eye, AlertOctagon, CornerDownRight, Filter
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import Link from 'next/link';
import { Skeleton, TableSkeleton } from '@/components/ui/skeleton';
import { LockedButton } from '@/components/ui/locked-button';
import { cn } from '@/lib/utils';
import type { TeamMember, UserRole } from '@/types';
import { useToast } from '@/hooks/use-toast';

const workloadConfig = {
  INACTIVE: { bg: 'bg-zinc-500/10 border-zinc-500/20', text: 'text-zinc-400', label: 'Inactive' },
  BALANCED: { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400', label: 'Balanced' },
  BUSY: { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-400', label: 'Busy' },
  BLOCKED: { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-500', label: 'Blocked' },
  OVERLOADED: { bg: 'bg-rose-500/10 border-rose-500/20 animate-pulse text-rose-400', text: 'text-rose-400', label: 'Overloaded' }
};

const roleLabels: Record<string, string> = {
  admin: 'Admin',
  coordinator: 'Coordinator',
  qa_manager: 'QA Manager',
  qa: 'QA Analyst',
  production: 'Production Coordinator',
  sales: 'Sales Representative',
  client: 'Client User',
  vendor: 'Vendor Rep',
  viewer: 'Auditor',
  ADMIN: 'Admin',
  COORDINATOR: 'Coordinator',
  QA: 'QA Analyst',
  PRODUCTION: 'Production Coordinator',
  SALES: 'Sales Representative',
  CLIENT: 'Client User',
  VENDOR: 'Vendor Rep'
};

const availabilityConfig: Record<string, { color: string; label: string }> = {
  AVAILABLE: { color: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]', label: 'Available' },
  AWAY: { color: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]', label: 'Away' },
  ON_LEAVE: { color: 'bg-rose-500', label: 'On Leave' },
  OFFLINE: { color: 'bg-zinc-600', label: 'Offline' }
};

export default function TeamPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [workloadFilter, setWorkloadFilter] = useState<string>('ALL');
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('coordinator');
  const [inviteName, setInviteName] = useState('');
  const [inviteJobTitle, setInviteJobTitle] = useState('');

  const { data: team = [], isLoading } = useQuery({
    queryKey: ['team'],
    queryFn: teamService.getAll
  });

  const inviteMutation = useMutation({
    mutationFn: () => teamService.invite(inviteEmail, inviteRole, inviteName, inviteJobTitle),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team'] });
      setIsInviteOpen(false);
      setInviteEmail('');
      setInviteName('');
      setInviteJobTitle('');
      setInviteRole('coordinator');
      addToast('Team member invited successfully', 'success');
    },
    onError: (error: any) => {
      addToast(error.message || 'Failed to invite team member', 'error');
    }
  });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;
    inviteMutation.mutate();
  };

  const filteredTeam = team.filter(member => {
    // Hide external users from internal team page
    const role = member.role?.toUpperCase();
    if (role === 'CLIENT' || role === 'VENDOR' || role === 'CLIENT_USER' || role === 'VENDOR_USER' || member.role === 'client' || member.role === 'vendor') return false;

    const matchesSearch = 
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || member.role === roleFilter;
    const matchesWorkload = workloadFilter === 'ALL' || member.workload === workloadFilter;

    return matchesSearch && matchesRole && matchesWorkload;
  });

  if (isLoading) {
    return <TableSkeleton />;
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in pb-20">
      <title>Workforce & Accountability | TextileOps</title>
      <meta name="description" content="Manage coordinator staff accounts, role designations, dynamic workload capacity, and availability." />
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight mb-1">Workforce & Accountability</h1>
          <p className="text-text-muted text-sm font-medium">Coordinate internal team operations, workloads, and delegation logic.</p>
        </div>
        <LockedButton
          onClick={() => setIsInviteOpen(true)}
          className="bg-brand-teal text-navy-950 px-6 py-3 rounded-xl font-black transition-all shadow-lg hover:shadow-brand-teal/20 text-sm flex items-center gap-2"
        >
          <Plus className="w-4.5 h-4.5" />
          Invite Team Member
        </LockedButton>
      </div>

      {/* FILTER BAR */}
      <div className="bg-navy-900 p-4 rounded-2xl border border-white/5 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[280px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search team members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-brand-teal transition-all"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 bg-navy-955 border border-white/5 px-3 py-1.5 rounded-xl">
            <Filter className="w-3.5 h-3.5 text-text-muted" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-transparent border-none text-xs font-bold text-white focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Roles</option>
              <option value="admin">Admin</option>
              <option value="coordinator">Coordinator</option>
              <option value="qa_manager">QA Manager</option>
              <option value="production">Production</option>
              <option value="sales">Sales</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-navy-955 border border-white/5 px-3 py-1.5 rounded-xl">
            <Shield className="w-3.5 h-3.5 text-text-muted" />
            <select
              value={workloadFilter}
              onChange={(e) => setWorkloadFilter(e.target.value)}
              className="bg-transparent border-none text-xs font-bold text-white focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Workloads</option>
              <option value="BALANCED">Balanced</option>
              <option value="BUSY">Busy</option>
              <option value="OVERLOADED">Overloaded</option>
              <option value="BLOCKED">Blocked</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-navy-900 rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-navy-955/50">
                <th className="px-6 py-4.5 text-[10px] font-black text-text-muted uppercase tracking-widest">User</th>
                <th className="px-6 py-4.5 text-[10px] font-black text-text-muted uppercase tracking-widest">Role</th>
                <th className="px-6 py-4.5 text-[10px] font-black text-text-muted uppercase tracking-widest text-center">Assigned Projects</th>
                <th className="px-6 py-4.5 text-[10px] font-black text-text-muted uppercase tracking-widest text-center">Pending Approvals</th>
                <th className="px-6 py-4.5 text-[10px] font-black text-text-muted uppercase tracking-widest text-center">Active Tasks</th>
                <th className="px-6 py-4.5 text-[10px] font-black text-text-muted uppercase tracking-widest text-center">Overdue Tasks</th>
                <th className="px-6 py-4.5 text-[10px] font-black text-text-muted uppercase tracking-widest">Workload</th>
                <th className="px-6 py-4.5 text-[10px] font-black text-text-muted uppercase tracking-widest">Availability</th>
                <th className="px-6 py-4.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTeam.map((member) => {
                const workload = workloadConfig[member.workload] || workloadConfig.INACTIVE;
                const availability = availabilityConfig[member.availability] || availabilityConfig.OFFLINE;

                return (
                  <tr key={member.id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-10 h-10 rounded-xl bg-navy-955 border border-white/10 flex items-center justify-center font-black text-white text-xs">
                            {member.name.substring(0, 2).toUpperCase()}
                          </div>
                          <span className={cn("absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-navy-900", availability.color)} />
                        </div>
                        <div>
                          <Link href={`/team/${member.id}`} prefetch={false} className="font-bold text-sm text-white hover:text-brand-teal transition-colors block flex items-center gap-2">
                            {member.name}
                            {member.status === 'INVITED' && <span className="text-[10px] text-amber-400 font-bold bg-amber-400/10 px-1.5 py-0.5 rounded">🟡 Invited</span>}
                            {member.status === 'DISABLED' && <span className="text-[10px] text-rose-500 font-bold bg-rose-500/10 px-1.5 py-0.5 rounded">🔴 Disabled</span>}
                            {member.status === 'ACTIVE' && <span className="text-[10px] text-emerald-400 font-bold bg-emerald-400/10 px-1.5 py-0.5 rounded hidden">🟢 Active</span>}
                          </Link>
                          <span className="text-xs text-text-muted font-bold block mt-0.5">{member.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className="px-2.5 py-1 bg-white/5 border border-white/10 text-white rounded-lg text-xs font-bold">
                        {roleLabels[member.role] || member.role}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-center font-bold text-sm text-white">{member.projectsCount}</td>
                    <td className="px-6 py-4.5 text-center font-bold text-sm text-white">
                      {member.pendingApprovalsCount > 0 ? (
                        <span className="text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded font-black text-xs">
                          {member.pendingApprovalsCount}
                        </span>
                      ) : '0'}
                    </td>
                    <td className="px-6 py-4.5 text-center font-bold text-sm text-white">{member.activeTasksCount}</td>
                    <td className="px-6 py-4.5 text-center font-bold text-sm">
                      {member.overdueTasksCount > 0 ? (
                        <span className="text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded font-black text-xs">
                          {member.overdueTasksCount}
                        </span>
                      ) : '0'}
                    </td>
                    <td className="px-6 py-4.5">
                      <span className={cn("px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border", workload.bg, workload.text)}>
                        {workload.label}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className="text-xs font-bold text-text-muted">{availability.label}</span>
                    </td>
                    <td className="px-6 py-4.5 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {member.status === 'INVITED' && (
                          <button
                            onClick={() => {
                              setInviteEmail(member.email);
                              setInviteName(member.name !== 'Pending Invite' ? member.name : '');
                              setInviteRole(member.role);
                              // Using the standard invite mutation for resend works perfectly
                              // because the backend now deletes old invites and generates a fresh 2-hour token
                              teamService.invite(member.email, member.role, member.name !== 'Pending Invite' ? member.name : undefined, undefined)
                                .then(() => {
                                  addToast('Invitation resent successfully', 'success');
                                  queryClient.invalidateQueries({ queryKey: ['team'] });
                                })
                                .catch((e) => {
                                  addToast(e.message || 'Failed to resend invite', 'error');
                                });
                            }}
                            className="p-2 bg-navy-955 hover:bg-navy-950 border border-white/5 rounded-lg inline-flex items-center text-brand-teal hover:text-teal-400 transition-all"
                            title="Resend Invite"
                          >
                            <Mail className="w-4 h-4" />
                          </button>
                        )}
                        <Link href={`/team/${member.id}`} prefetch={false} className="p-2 bg-navy-955 hover:bg-navy-950 border border-white/5 rounded-lg inline-flex items-center text-text-muted hover:text-white transition-all">
                          <Eye className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredTeam.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-20 text-text-muted text-sm font-bold">
                    No workforce records matched active selection filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* INVITE DIALOG */}
      <Modal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} title="Invite Team Member">
        <form onSubmit={handleInvite} className="space-y-5">
          <div>
            <label className="block text-xs font-black text-text-muted uppercase tracking-widest mb-2">Full Name</label>
            <div className="relative">
              <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                required
                type="text"
                placeholder="John Smith"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none text-white font-medium"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-black text-text-muted uppercase tracking-widest mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                required
                type="email"
                placeholder="john@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none text-white font-medium"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-black text-text-muted uppercase tracking-widest mb-2">Job Title</label>
            <input
              required
              type="text"
              placeholder="e.g. Production Coordinator"
              value={inviteJobTitle}
              onChange={(e) => setInviteJobTitle(e.target.value)}
              className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none text-white font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-text-muted uppercase tracking-widest mb-2">Role Assignment</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none text-white font-bold"
            >
              <option value="admin">Admin</option>
              <option value="coordinator">Coordinator</option>
              <option value="qa_manager">QA Manager</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={inviteMutation.isPending}
            className="w-full bg-brand-teal text-navy-950 py-4 rounded-xl font-black uppercase tracking-wider hover:bg-brand-teal/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {inviteMutation.isPending ? 'Sending Invite...' : (
              <>
                <UserPlus className="w-4 h-4" /> Send Invitation
              </>
            )}
          </button>
        </form>
      </Modal>

    </div>
  );
}
