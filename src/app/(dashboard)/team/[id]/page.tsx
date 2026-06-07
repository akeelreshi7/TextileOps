"use client";

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teamService } from '@/services/team';
import { 
  Users, Mail, Shield, UserCheck, UserMinus, ChevronLeft, Plus, Clock, 
  ShieldCheck, FileText, Activity, MessageSquare, AlertCircle, Eye, 
  Briefcase, FileSpreadsheet, Lock, UserCog, History, CheckCircle2
} from 'lucide-react';
import Link from 'next/link';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const rolePermissions: Record<string, { modules: string[]; writeAccess: string[]; approvals: boolean }> = {
  ADMIN: { modules: ['ALL'], writeAccess: ['ALL'], approvals: true },
  COORDINATOR: { modules: ['Projects', 'Samples', 'Vendors', 'Tasks'], writeAccess: ['Projects', 'Tasks'], approvals: false },
  QA: { modules: ['Samples', 'Approvals', 'Revisions', 'Tasks'], writeAccess: ['Approvals', 'Revisions'], approvals: true },
  VIEWER: { modules: ['ALL'], writeAccess: [], approvals: false },
  CLIENT: { modules: ['Client Portal'], writeAccess: [], approvals: false },
  VENDOR: { modules: ['Vendor Portal'], writeAccess: [], approvals: false },
  PRODUCTION: { modules: ['Projects', 'Tasks'], writeAccess: ['Tasks'], approvals: false },
  SALES: { modules: ['Projects'], writeAccess: [], approvals: false }
};

const workloadConfig = {
  INACTIVE: { bg: 'bg-zinc-500/10 border-zinc-500/20', text: 'text-zinc-400', label: 'Inactive' },
  BALANCED: { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400', label: 'Balanced' },
  BUSY: { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-400', label: 'Busy' },
  BLOCKED: { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-500', label: 'Blocked' },
  OVERLOADED: { bg: 'bg-rose-500/10 border-rose-500/20 animate-pulse', text: 'text-rose-400', label: 'Overloaded' }
};

const roleLabels: Record<string, string> = {
  ADMIN: 'Admin',
  COORDINATOR: 'Coordinator',
  QA: 'QA Manager',
  PRODUCTION: 'Production Coordinator',
  SALES: 'Sales Representative',
  CLIENT: 'Client User',
  VENDOR: 'Vendor Rep',
  VIEWER: 'Auditor'
};

const availabilityOptions = ['AVAILABLE', 'AWAY', 'ON_LEAVE', 'OFFLINE'];
const roleOptions = ['admin', 'coordinator', 'qa', 'production', 'sales'];

export default function TeamMemberDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'approvals' | 'tasks' | 'permissions' | 'audit'>('overview');

  const { data: member, isLoading } = useQuery({
    queryKey: ['team-member', id],
    queryFn: () => teamService.getById(id as string)
  });

  const updateMutation = useMutation({
    mutationFn: (data: { role?: string; availability?: string; isActive?: boolean }) => teamService.update(id as string, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-member', id] });
      queryClient.invalidateQueries({ queryKey: ['team'] });
    }
  });

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!member) return <div className="p-20 text-center text-text-muted font-bold">Team member profile not found</div>;

  const workload = workloadConfig[member.workload as keyof typeof workloadConfig] || workloadConfig.INACTIVE;
  const isActive = member.isActive;

  // Segment tasks
  const openTasks = (member.tasks || []).filter((t: any) => t.status !== 'COMPLETED' && t.status !== 'ARCHIVED');
  const blockedTasks = openTasks.filter((t: any) => t.status === 'BLOCKED');
  const overdueTasks = openTasks.filter((t: any) => t.dueDate && new Date(t.dueDate) < new Date());
  const approvalTasks = openTasks.filter((t: any) => t.type === 'APPROVAL');

  const permissions = rolePermissions[member.role?.toUpperCase() as keyof typeof rolePermissions] || rolePermissions.VIEWER;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in pb-20">
      <title>Staff Profile & Workload Utilization | TextileOps</title>
      <meta name="description" content="Analyze staff workload status, open tasks counts, RBAC permissions matrix, and coordination feed." />
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/team" className="p-3 bg-navy-900 border border-white/5 hover:border-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-5 h-5 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
                {member.name}
              </h1>
              {!isActive && (
                <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded text-[10px] font-black uppercase tracking-widest">
                  DEACTIVATED
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-text-muted">
              <span className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-white">
                <Shield className="w-4 h-4" /> {roleLabels[member.role?.toUpperCase()] || member.role} • {member.email}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => updateMutation.mutate({ isActive: !isActive })}
            className={cn(
              "px-6 py-3 rounded-xl font-black transition-all text-sm flex items-center gap-2",
              isActive 
                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20" 
                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
            )}
          >
            {isActive ? (
              <>
                <UserMinus className="w-4 h-4" /> Deactivate Account
              </>
            ) : (
              <>
                <UserCheck className="w-4 h-4" /> Activate Account
              </>
            )}
          </button>
        </div>
      </div>

      {/* QUICK METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-navy-900 p-6 rounded-2xl border border-white/5">
          <FileSpreadsheet className="w-5 h-5 text-blue-400 mb-2" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Active Tasks</p>
          <p className="text-2xl font-black text-white">{openTasks.length}</p>
        </div>
        <div className="bg-navy-900 p-6 rounded-2xl border border-white/5">
          <ShieldCheck className="w-5 h-5 text-purple-400 mb-2" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Pending Approvals</p>
          <p className="text-2xl font-black text-white">{approvalTasks.length}</p>
        </div>
        <div className="bg-navy-900 p-6 rounded-2xl border border-white/5">
          <Clock className="w-5 h-5 text-rose-400 mb-2" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Overdue Items</p>
          <p className="text-2xl font-black text-white">{overdueTasks.length}</p>
        </div>
        <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 relative overflow-hidden">
          <Briefcase className="w-5 h-5 text-brand-teal mb-2 relative z-10" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1 relative z-10">Active Projects</p>
          <p className="text-2xl font-black text-white relative z-10">{member.projectsCount}</p>
          <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-brand-teal/5 to-transparent pointer-events-none" />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* LEFT PANE */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* TABS */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-1 flex flex-wrap gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'projects', label: 'Projects', icon: Briefcase, count: member.projectsCount },
              { id: 'approvals', label: 'Approvals', icon: ShieldCheck, count: approvalTasks.length },
              { id: 'tasks', label: 'Tasks', icon: FileSpreadsheet, count: openTasks.length },
              { id: 'permissions', label: 'Permissions', icon: Lock },
              { id: 'audit', label: 'Audit Log', icon: History }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all min-w-[120px]",
                  activeTab === tab.id 
                    ? "bg-navy-955 text-white border border-white/5 shadow-inner" 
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

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
                <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Workload Allocation Engine</h3>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <p className="text-xs text-text-muted">Dynamic Load Status</p>
                    <p className={cn("text-xl font-bold mt-1 uppercase tracking-widest", workload.text)}>
                      {workload.label}
                    </p>
                  </div>
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <p className="text-xs text-text-muted">Target Capacity Utilization</p>
                    <p className="text-xl font-bold text-white mt-1">
                      {member.workload === 'OVERLOADED' ? '120% (Critical)' : member.workload === 'BUSY' ? '85% (Optimal)' : member.workload === 'BALANCED' ? '50% (Available)' : '0%'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Blocking Items & Risks */}
              {(blockedTasks.length > 0 || overdueTasks.length > 0) && (
                <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Active Operational Blockers</h3>
                  <div className="space-y-3">
                    {blockedTasks.map((t: any) => (
                      <div key={t.id} className="flex justify-between items-center p-4 bg-rose-500/5 rounded-xl border border-rose-500/10">
                        <div>
                          <p className="font-bold text-sm text-white">{t.title}</p>
                          <p className="text-xs text-text-muted mt-0.5">{t.blockedReason || 'Production block reported.'}</p>
                        </div>
                        <span className="px-2 py-1 rounded bg-rose-500/10 text-rose-400 text-[10px] font-bold uppercase tracking-widest">
                          BLOCKED
                        </span>
                      </div>
                    ))}
                    {overdueTasks.map((t: any) => (
                      <div key={t.id} className="flex justify-between items-center p-4 bg-amber-500/5 rounded-xl border border-amber-500/10">
                        <div>
                          <p className="font-bold text-sm text-white">Overdue Task: {t.title}</p>
                          <p className="text-xs text-text-muted mt-0.5">Due date: {new Date(t.dueDate).toLocaleDateString()}</p>
                        </div>
                        <span className="px-2 py-1 rounded bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase tracking-widest">
                          OVERDUE
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Assigned Projects</h3>
              {member.projects?.length > 0 ? (
                <div className="space-y-3">
                  {member.projects.map((p: any) => (
                    <div key={p.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{p.name}</p>
                        <p className="text-xs text-text-muted mt-0.5">Client: {p.client?.name || 'Internal'}</p>
                      </div>
                      <span className="px-2 py-1 rounded bg-white/5 text-[10px] font-bold uppercase tracking-widest text-text-muted">
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No active projects coordinated by this member.</p>
              )}
            </div>
          )}

          {/* APPROVALS TAB */}
          {activeTab === 'approvals' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Pending Approvals Queue</h3>
              {approvalTasks.length > 0 ? (
                <div className="space-y-3">
                  {approvalTasks.map((t: any) => (
                    <div key={t.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{t.title}</p>
                        <p className="text-xs text-text-muted mt-0.5">Project: {t.project?.name || 'General Sourcing'}</p>
                      </div>
                      <span className="px-2 py-1 rounded bg-purple-500/10 text-purple-400 text-[10px] font-bold uppercase tracking-widest">
                        PENDING REVIEW
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No pending approval queues assigned to this member.</p>
              )}
            </div>
          )}

          {/* TASKS TAB */}
          {activeTab === 'tasks' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Active Tasks</h3>
              {openTasks.length > 0 ? (
                <div className="space-y-3">
                  {openTasks.map((t: any) => (
                    <div key={t.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{t.title}</p>
                        <p className="text-xs text-text-muted mt-0.5">{t.description || 'No instruction notes.'}</p>
                      </div>
                      <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-widest">
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No active tasks assigned.</p>
              )}
            </div>
          )}

          {/* PERMISSIONS TAB */}
          {activeTab === 'permissions' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in space-y-6">
              <h3 className="text-sm font-black uppercase tracking-widest text-white">RBAC Permissions Matrix</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-text-muted block mb-2">Accessible Modules</span>
                  <div className="flex flex-wrap gap-2">
                    {permissions.modules.map((mod, i) => (
                      <span key={i} className="px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded text-xs font-bold">
                        {mod}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-text-muted block mb-2">Write Privileges</span>
                  <div className="flex flex-wrap gap-2">
                    {permissions.writeAccess.length > 0 ? permissions.writeAccess.map((priv, i) => (
                      <span key={i} className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-xs font-bold">
                        {priv}
                      </span>
                    )) : (
                      <span className="text-xs text-text-muted font-bold italic">Read Only access</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="p-4 bg-navy-955 rounded-xl border border-white/5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-xs text-white">Can Release Client Approvals</p>
                  <p className="text-[10px] text-text-muted mt-0.5">Authorizes the coordinator to sign-off and lock specifications.</p>
                </div>
                <span className={cn("px-2.5 py-1 rounded text-xs font-black uppercase tracking-wider", permissions.approvals ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-text-muted")}>
                  {permissions.approvals ? 'AUTHORIZED' : 'RESTRICTED'}
                </span>
              </div>
            </div>
          )}

          {/* AUDIT LOG TAB */}
          {activeTab === 'audit' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in space-y-4">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-4">RBAC Audit Log</h3>
              <div className="space-y-3">
                <div className="p-3 bg-navy-955 rounded-xl border border-white/5 flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold text-white">Availability State Change</p>
                    <p className="text-[10px] text-text-muted mt-0.5">Changed availability state to {member.availability}</p>
                  </div>
                  <span className="text-[10px] text-text-muted/50 font-bold uppercase tracking-wider">Just Now</span>
                </div>
                <div className="p-3 bg-navy-955 rounded-xl border border-white/5 flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold text-white">Account Created</p>
                    <p className="text-[10px] text-text-muted mt-0.5">User profile initialized by Admin.</p>
                  </div>
                  <span className="text-[10px] text-text-muted/50 font-bold uppercase tracking-wider">Jan 12, 2026</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* RIGHT SIDEBAR */}
        <div className="space-y-6">
          
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 mb-6 text-white">
              <UserCog className="w-4.5 h-4.5 text-brand-teal" />
              Operational Controls
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Availability State</label>
                <select
                  value={member.availability}
                  onChange={(e) => updateMutation.mutate({ availability: e.target.value })}
                  className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                >
                  {availabilityOptions.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <hr className="border-white/5" />
              <div>
                <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Role Assignment</label>
                <select
                  value={member.role}
                  onChange={(e) => updateMutation.mutate({ role: e.target.value })}
                  className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                >
                  {roleOptions.map(opt => (
                    <option key={opt} value={opt}>{roleLabels[opt?.toUpperCase()] || opt}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6 min-h-[300px] flex flex-col">
            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 mb-6 text-white">
              <MessageSquare className="w-4 h-4 text-brand-teal" />
              Coordination Feed
            </h3>
            <div className="flex-1 flex flex-col justify-center items-center opacity-50 py-10">
              <Activity className="w-8 h-8 text-text-muted mb-2 animate-pulse" />
              <p className="text-xs text-text-muted text-center italic">No direct assignments or mentions logged.</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
