"use client";

import { useState } from 'react';
import {
  Briefcase,
  Plus,
  Clock,
  Users,
  Layers,
  Calendar,
  ArrowRight,
  Search,
  LayoutGrid,
  List,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { projectsService } from '@/services/projects';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/ui/page-header';
import { SimpleProgress } from '@/components/ui/progress-bar';
import { AvatarGroup } from '@/components/ui/avatar-group';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils';

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  planning: { color: 'text-slate-400', bg: 'bg-slate-400/10', label: 'Planning' },
  active: { color: 'text-blue-400', bg: 'bg-blue-400/10', label: 'Active' },
  on_hold: { color: 'text-amber-400', bg: 'bg-amber-400/10', label: 'On Hold' },
  completed: { color: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'Completed' },
  cancelled: { color: 'text-red-400', bg: 'bg-red-400/10', label: 'Cancelled' },
};

export default function ProjectsPage() {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsService.getAll(),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid md:grid-cols-2 gap-5">
          <Skeleton className="h-[250px] rounded-xl" />
          <Skeleton className="h-[250px] rounded-xl" />
        </div>
      </div>
    );
  }

  const filtered = (projects || []).filter((p: any) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.client_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Projects"
        icon={Briefcase}
        description="Group workflows by client initiative or collection."
        badge={projects?.length || 0}
        actions={
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-brand-teal text-navy-900 px-5 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-brand-teal-hover transition-all"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        }
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Project">
        <form onSubmit={(e) => { e.preventDefault(); setIsModalOpen(false); }} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Project Name</label>
            <input required placeholder="e.g. Q4 Autumn Collection" className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none" />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Client</label>
            <select className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white">
              <option>Zara Home</option><option>H&M Group</option><option>West Elm</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Deadline</label>
            <input type="date" className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white" />
          </div>
          <button type="submit" className="w-full bg-brand-teal text-navy-900 py-3 rounded-lg font-bold hover:bg-brand-teal-hover transition-all">
            Create Project
          </button>
        </form>
      </Modal>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full bg-navy-800 border border-white/5 rounded-lg py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-brand-teal/50 transition-all"
          />
        </div>
        <div className="flex bg-navy-800 border border-white/5 rounded-lg p-0.5">
          <button onClick={() => setView('grid')} className={cn("p-1.5 rounded-md", view === 'grid' ? "bg-brand-teal text-navy-900" : "text-text-muted hover:text-white")}>
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setView('list')} className={cn("p-1.5 rounded-md", view === 'list' ? "bg-brand-teal text-navy-900" : "text-text-muted hover:text-white")}>
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Grid View */}
      {view === 'grid' && (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 stagger-children">
          {filtered.map((project: any) => {
            const config = statusConfig[project.status] || statusConfig.planning;
            const isOverdue = project.deadline && new Date(project.deadline) < new Date() && project.status !== 'completed';
            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="bg-navy-800 p-5 rounded-xl border border-white/5 hover:border-white/10 transition-all group block"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-sm font-bold group-hover:text-brand-teal transition-colors">{project.name}</h3>
                    <span className="text-[10px] text-text-muted">{project.client_name}</span>
                  </div>
                  <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-bold", config.bg, config.color)}>
                    {config.label}
                  </span>
                </div>

                {/* Progress */}
                <div className="mb-3">
                  <SimpleProgress value={project.progress || 0} showLabel size="sm" />
                </div>

                {/* Meta Grid */}
                <div className="grid grid-cols-2 gap-2 text-[10px] mb-3">
                  <div className="flex items-center gap-1.5 text-text-muted">
                    <Layers className="w-3 h-3" />
                    {project.samples_count || 0} samples
                  </div>
                  <div className="flex items-center gap-1.5 text-text-muted">
                    <CheckCircle2 className="w-3 h-3" />
                    {project.tasks_count || 0} tasks
                  </div>
                  <div className={cn("flex items-center gap-1.5 col-span-2", isOverdue ? 'text-red-400' : 'text-text-muted')}>
                    {isOverdue ? <AlertTriangle className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                    {project.deadline || 'No deadline'}
                  </div>
                </div>

                {/* Team */}
                <div className="flex justify-between items-center pt-3 border-t border-white/5">
                  <AvatarGroup
                    items={(project.team_members || ['SJ', 'MC']).map((m: string) => ({ initials: m.substring(0, 2).toUpperCase(), name: m }))}
                    max={3}
                    size="sm"
                  />
                  <ArrowRight className="w-3.5 h-3.5 text-text-muted/40 group-hover:text-brand-teal group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="bg-navy-800 rounded-xl border border-white/5 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5">
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Project</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Client</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Status</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Progress</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Deadline</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Samples</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((project: any) => {
                const config = statusConfig[project.status] || statusConfig.planning;
                return (
                  <tr key={project.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-4 py-3">
                      <Link href={`/projects/${project.id}`} className="text-xs font-bold hover:text-brand-teal transition-colors">{project.name}</Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-text-muted">{project.client_name}</td>
                    <td className="px-4 py-3">
                      <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-bold", config.bg, config.color)}>{config.label}</span>
                    </td>
                    <td className="px-4 py-3 w-32">
                      <SimpleProgress value={project.progress || 0} showLabel size="xs" />
                    </td>
                    <td className="px-4 py-3 text-[11px] text-text-muted">{project.deadline || '—'}</td>
                    <td className="px-4 py-3 text-[11px] text-text-muted tabular-nums">{project.samples_count || 0}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/projects/${project.id}`} className="text-brand-teal hover:text-brand-teal-hover opacity-0 group-hover:opacity-100 transition-all">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
