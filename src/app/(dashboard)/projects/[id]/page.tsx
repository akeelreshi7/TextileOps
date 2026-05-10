"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { projectsService } from '@/services/projects';
import {
  Briefcase,
  ChevronLeft,
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  Layers,
  Plus,
  MoreVertical,
  TrendingUp
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProjectDetailPage() {
  const { id } = useParams();

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsService.getById(id as string),
  });

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <Skeleton className="h-10 w-64" />
        <div className="grid lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-[500px] rounded-3xl" />
          <Skeleton className="h-[500px] rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!project) return <div className="p-20 text-center">Project not found</div>;

  const statusColor: Record<string, string> = {
    planning: 'bg-slate-400/10 text-slate-400',
    active: 'bg-blue-400/10 text-blue-400',
    completed: 'bg-emerald-400/10 text-emerald-400',
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/projects" className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-6 h-6 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${statusColor[project.status] || 'bg-white/10 text-white'}`}>
                {project.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-text-muted text-sm font-medium flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              {project.client_name} • Created {new Date(project.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <button className="bg-brand-teal text-navy-900 px-8 py-3.5 rounded-xl font-bold hover:bg-brand-teal-hover transition-all flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Sample
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Samples', value: project.samples_count, icon: Layers, color: 'text-brand-teal' },
          { label: 'Tasks', value: project.tasks_count, icon: CheckCircle2, color: 'text-blue-400' },
          { label: 'Team', value: project.team_members.length, icon: Users, color: 'text-purple-400' },
          { label: 'Progress', value: `${project.progress}%`, icon: TrendingUp, color: 'text-emerald-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-navy-800 p-6 rounded-2xl border border-white/5">
            <stat.icon className={`w-5 h-5 ${stat.color} mb-4`} />
            <p className="text-xs font-black text-text-muted uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
            <h2 className="text-xl font-bold mb-4">Project Details</h2>
            <p className="text-text-secondary leading-relaxed">{project.description || 'No description provided.'}</p>
          </div>

          {/* Progress bar */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
            <h2 className="text-xl font-bold mb-6">Overall Progress</h2>
            <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden mb-4">
              <div className="h-full bg-gradient-to-r from-brand-teal to-brand-teal-hover rounded-full transition-all duration-700" style={{ width: `${project.progress}%` }} />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">Started {new Date(project.created_at).toLocaleDateString()}</span>
              <span className="text-text-muted">Deadline: <span className="text-white font-bold">{project.deadline}</span></span>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Team */}
          <div className="bg-navy-800 p-8 rounded-3xl border border-white/5">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <Users className="w-5 h-5 text-brand-teal" />
              Team
            </h3>
            <div className="space-y-4">
              {project.team_members.map((member, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white/[0.02] rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-teal to-blue-500 flex items-center justify-center text-navy-900 text-xs font-black">
                    {member.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{member}</p>
                    <p className="text-[10px] text-text-muted uppercase tracking-widest">{i === 0 ? 'Owner' : 'Member'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-navy-800 p-8 rounded-3xl border border-white/5">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <Calendar className="w-5 h-5 text-brand-teal" />
              Timeline
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Created</span>
                <span className="font-medium">{new Date(project.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Last Updated</span>
                <span className="font-medium">{new Date(project.updated_at).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Deadline</span>
                <span className="font-bold text-brand-teal">{project.deadline}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
