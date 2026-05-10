"use client";

import React from 'react';
import {
  Users,
  Plus,
  Search,
  Shield,
  Mail,
  CheckCircle2,
  Clock,
  MoreVertical,
  Activity
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import type { TeamMember } from '@/types';

const mockTeam: TeamMember[] = [
  { id: '1', name: 'Akeel Ashraf', email: 'akeel@textileops.com', role: 'admin', initials: 'AA', avatar_color: 'from-brand-teal to-brand-teal-hover', status: 'online', last_active: 'Now', tasks_count: 5, approvals_count: 12 },
  { id: '2', name: 'Sarah Jenkins', email: 'sarah@textileops.com', role: 'coordinator', initials: 'SJ', avatar_color: 'from-purple-400 to-purple-600', status: 'online', last_active: '2m ago', tasks_count: 8, approvals_count: 24 },
  { id: '3', name: 'Marcus Chen', email: 'marcus@textileops.com', role: 'production', initials: 'MC', avatar_color: 'from-blue-400 to-blue-600', status: 'online', last_active: '10m ago', tasks_count: 12, approvals_count: 18 },
  { id: '4', name: 'Elena Rodriguez', email: 'elena@textileops.com', role: 'qa', initials: 'ER', avatar_color: 'from-emerald-400 to-emerald-600', status: 'away', last_active: '1h ago', tasks_count: 6, approvals_count: 15 },
  { id: '5', name: 'Anders Holm', email: 'anders@textileops.com', role: 'sales', initials: 'AH', avatar_color: 'from-amber-400 to-amber-600', status: 'offline', last_active: '3h ago', tasks_count: 4, approvals_count: 9 },
];

const roleLabels: Record<string, string> = {
  admin: 'Admin',
  sales: 'Sales',
  coordinator: 'Coordinator',
  production: 'Production',
  qa: 'QA / Technical',
  client: 'Client',
};

const statusDot: Record<string, string> = {
  online: 'bg-emerald-400',
  away: 'bg-amber-400',
  offline: 'bg-text-muted',
};

export default function TeamPage() {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => { setIsSubmitting(false); setIsModalOpen(false); }, 1500);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Team</h1>
          <p className="text-text-muted">Manage team members, roles, and permissions.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all"
        >
          <Plus className="w-5 h-5" />
          Invite Member
        </button>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Invite Team Member">
        <form onSubmit={handleInvite} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input required type="email" placeholder="name@company.com" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Role</label>
            <select className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none text-white">
              <option>Coordinator</option>
              <option>Sales</option>
              <option>Production</option>
              <option>QA / Technical</option>
              <option>Admin</option>
            </select>
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full bg-brand-teal text-navy-900 py-4 rounded-xl font-bold hover:bg-brand-teal-hover transition-all disabled:opacity-50">
            {isSubmitting ? 'Sending Invite...' : 'Send Invitation'}
          </button>
        </form>
      </Modal>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Members', value: mockTeam.length, color: 'text-brand-teal' },
          { label: 'Online Now', value: mockTeam.filter(m => m.status === 'online').length, color: 'text-emerald-400' },
          { label: 'Active Tasks', value: mockTeam.reduce((sum, m) => sum + m.tasks_count, 0), color: 'text-blue-400' },
          { label: 'Total Approvals', value: mockTeam.reduce((sum, m) => sum + m.approvals_count, 0), color: 'text-purple-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-navy-800 p-6 rounded-2xl border border-white/5">
            <p className="text-xs font-black text-text-muted uppercase tracking-widest mb-2">{stat.label}</p>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Team Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockTeam.map((member) => (
          <div key={member.id} className="bg-navy-800 p-8 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${member.avatar_color} flex items-center justify-center text-white font-black text-lg`}>
                    {member.initials}
                  </div>
                  <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full ${statusDot[member.status]} border-2 border-navy-800`} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{member.name}</h3>
                  <div className="flex items-center gap-2">
                    <Shield className="w-3 h-3 text-brand-teal" />
                    <span className="text-xs font-bold text-brand-teal uppercase tracking-widest">{roleLabels[member.role]}</span>
                  </div>
                </div>
              </div>
              <button className="text-text-muted hover:text-white transition-colors">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2 text-sm text-text-muted">
                <Mail className="w-4 h-4" />
                {member.email}
              </div>
              <div className="flex items-center gap-2 text-sm text-text-muted">
                <Clock className="w-4 h-4" />
                Last active: {member.last_active}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/5">
              <div className="text-center">
                <p className="text-xl font-bold text-white">{member.tasks_count}</p>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Tasks</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-white">{member.approvals_count}</p>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Approvals</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
