"use client";

import { useState } from 'react';
import {
  Briefcase, Plus, Search, AlertTriangle, CheckCircle2, ChevronRight, Activity, Filter
} from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { projectsService } from '@/services/projects';
import { Skeleton, TableSkeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/modal';

const healthConfig: Record<string, { color: string; bg: string }> = {
  'Healthy': { color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  'Waiting Client': { color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20' },
  'At Risk': { color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/20' },
  'Critical': { color: 'text-rose-400', bg: 'bg-rose-400/10 border-rose-400/20' },
  'Blocked': { color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20' },
};

const stageConfig: Record<string, { label: string; color: string }> = {
  'PLANNING': { label: 'Planning', color: 'text-slate-400' },
  'SAMPLING': { label: 'Sampling', color: 'text-indigo-400' },
  'INTERNAL_REVIEW': { label: 'Internal Review', color: 'text-orange-400' },
  'CLIENT_APPROVAL': { label: 'Client Approval', color: 'text-blue-400' },
  'PRODUCTION_READY': { label: 'Production Ready', color: 'text-brand-teal' },
  'MANUFACTURING': { label: 'Manufacturing', color: 'text-amber-400' },
  'DELIVERED': { label: 'Delivered', color: 'text-emerald-400' },
};

export default function ProjectsPage() {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsService.getAll(),
  });

  if (isLoading) {
    return <TableSkeleton />;
  }

  const filtered = (projects || []).filter((p: any) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.client?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 p-6 max-w-[1600px] mx-auto animate-fade-in">
      <title>Active Projects Board | TextileOps</title>
      <meta name="description" content="Manage active fabric manufacturing projects, workflow status stages, client accounts, and production timelines." />
      
      {/* HEADER TOP BAR */}
      <PageHeader
        title="Active Operations"
        icon={Briefcase}
        description="Global command center for tracking cross-functional manufacturing workflows."
        badge={projects?.length || 0}
        actions={
          <div className="flex gap-3">
            <button className="bg-navy-900 text-text-muted px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 border border-white/5 hover:text-white transition-all">
              <Filter className="w-4 h-4" />
              Advanced Filters
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-brand-teal text-navy-950 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-brand-teal/90 transition-all shadow-lg hover:shadow-brand-teal/20"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          </div>
        }
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Initialize Project Operation">
        <div className="space-y-4 p-2 text-center text-text-muted text-sm">
          UI Action stub for creating new projects.
        </div>
      </Modal>

      {/* TOOLBAR */}
      <div className="bg-navy-900 border border-white/5 p-2 rounded-2xl flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, clients, or coordinators..."
            className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-brand-teal/50 transition-all placeholder:text-text-muted/50"
          />
        </div>
        <div className="flex items-center gap-2 px-3 border-l border-white/5">
          <span className="text-xs font-bold text-text-muted uppercase tracking-widest mr-2">Sort:</span>
          <select className="bg-transparent text-sm text-white focus:outline-none cursor-pointer">
            <option>Health Risk (Highest)</option>
            <option>Deadline (Closest)</option>
            <option>Recently Updated</option>
          </select>
        </div>
      </div>

      {/* HIGH-DENSITY OPERATIONAL TABLE */}
      <div className="bg-navy-900 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="bg-navy-950/50 border-b border-white/5">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Project & Client</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Coordinator</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted text-center">Active Samples</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted text-center">Pending Approvals</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted text-center">Revisions</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Production Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Delivery Target</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Project Health</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((project: any) => {
                
                // Calculate dynamic metrics
                let activeSamples = project.samples?.length || 0;
                let pendingApprovals = 0;
                let revisionsCount = 0;
                
                project.samples?.forEach((s: any) => {
                  pendingApprovals += s.approvals?.filter((a: any) => a.status !== 'approved' && a.status !== 'production_ready').length || 0;
                  revisionsCount += s.revisions?.length || 0;
                });

                const health = project.health?.status || 'Healthy';
                const hc = healthConfig[health] || healthConfig['Healthy'];
                const st = stageConfig[project.stage] || stageConfig['PLANNING'];

                return (
                  <tr key={project.id} className="hover:bg-white/[0.02] transition-colors group">
                    
                    {/* Project & Client */}
                    <td className="px-6 py-4">
                      <Link href={`/projects/${project.id}`} className="block">
                        <span className="font-extrabold text-white group-hover:text-brand-teal transition-colors flex items-center gap-2">
                          {project.priority === 'URGENT' && <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />}
                          {project.name}
                        </span>
                        <span className="text-xs text-text-muted block mt-0.5">{project.client?.name || 'Internal'}</span>
                      </Link>
                    </td>

                    {/* Coordinator */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white">
                          {project.coordinator?.name ? project.coordinator.name.substring(0,2).toUpperCase() : 'UA'}
                        </div>
                        <span className="text-xs text-text-muted">{project.coordinator?.name || 'Unassigned'}</span>
                      </div>
                    </td>

                    {/* Operational Metrics */}
                    <td className="px-6 py-4 text-center">
                      <span className="font-mono font-bold text-white bg-white/5 px-2 py-1 rounded text-xs">
                        {activeSamples}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={cn(
                        "font-mono font-bold px-2 py-1 rounded text-xs",
                        pendingApprovals > 0 ? "text-amber-400 bg-amber-400/10" : "text-text-muted bg-white/5"
                      )}>
                        {pendingApprovals}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="font-mono font-bold text-white bg-white/5 px-2 py-1 rounded text-xs">
                        {revisionsCount}
                      </span>
                    </td>

                    {/* Stage */}
                    <td className="px-6 py-4">
                      <span className={cn("text-xs font-black uppercase tracking-wider", st.color)}>
                        {st.label}
                      </span>
                    </td>

                    {/* Deadline */}
                    <td className="px-6 py-4">
                      <span className="text-xs text-white font-medium">
                        {project.deadline ? new Date(project.deadline).toLocaleDateString() : '—'}
                      </span>
                    </td>

                    {/* Health Status */}
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                        hc.bg, hc.color
                      )}>
                        <Activity className="w-3 h-3" />
                        {health}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="px-6 py-4 text-right">
                      <Link 
                        href={`/projects/${project.id}`} 
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-navy-950 border border-white/5 hover:bg-brand-teal hover:border-brand-teal group/btn transition-all"
                      >
                        <ChevronRight className="w-4 h-4 text-text-muted group-hover/btn:text-navy-950 transition-colors" />
                      </Link>
                    </td>

                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-text-muted text-sm">
                    No active operations found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
