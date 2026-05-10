"use client";

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { tasksService } from '@/services/tasks';
import {
  ListTodo,
  Plus,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  LayoutGrid,
  List,
  Briefcase,
  Layers,
  ArrowUpCircle,
  ArrowRightCircle,
  ArrowDownCircle,
  Flame
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Modal } from '@/components/ui/modal';
import type { Task } from '@/types';

const priorityConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  urgent: { icon: Flame, color: 'text-red-400', label: 'Urgent' },
  high: { icon: ArrowUpCircle, color: 'text-amber-400', label: 'High' },
  medium: { icon: ArrowRightCircle, color: 'text-blue-400', label: 'Medium' },
  low: { icon: ArrowDownCircle, color: 'text-slate-400', label: 'Low' },
};

const columns = [
  { key: 'todo' as const, label: 'To Do', icon: ListTodo, color: 'text-slate-400', borderColor: 'border-slate-400/20' },
  { key: 'in_progress' as const, label: 'In Progress', icon: Loader2, color: 'text-blue-400', borderColor: 'border-blue-400/20' },
  { key: 'done' as const, label: 'Done', icon: CheckCircle2, color: 'text-emerald-400', borderColor: 'border-emerald-400/20' },
];

export default function TasksPage() {
  const [view, setView] = React.useState<'kanban' | 'list'>('kanban');
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => tasksService.getAll(),
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => { setIsSubmitting(false); setIsModalOpen(false); }, 1500);
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-3 gap-6">
          <Skeleton className="h-[500px] rounded-2xl" />
          <Skeleton className="h-[500px] rounded-2xl" />
          <Skeleton className="h-[500px] rounded-2xl" />
        </div>
      </div>
    );
  }

  const tasksByStatus = (status: Task['status']) => tasks?.filter(t => t.status === status) || [];

  const renderTaskCard = (task: Task) => {
    const pConfig = priorityConfig[task.priority];
    const PIcon = pConfig.icon;
    return (
      <div key={task.id} className="bg-navy-900/50 p-5 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
        <div className="flex justify-between items-start mb-3">
          <h4 className="font-bold text-sm leading-snug flex-1 mr-2">{task.title}</h4>
          <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${pConfig.color}`}>
            <PIcon className="w-3.5 h-3.5" />
            {pConfig.label}
          </div>
        </div>

        {task.project_name && (
          <div className="flex items-center gap-1.5 text-xs text-text-muted mb-2">
            <Briefcase className="w-3 h-3" />
            {task.project_name}
          </div>
        )}
        {task.sample_name && (
          <div className="flex items-center gap-1.5 text-xs text-text-muted mb-3">
            <Layers className="w-3 h-3" />
            {task.sample_name}
          </div>
        )}

        <div className="flex justify-between items-center mt-4 pt-3 border-t border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-teal to-blue-500 flex items-center justify-center text-navy-900 text-[10px] font-black">
              {task.assignee_initials}
            </div>
            <span className="text-xs text-text-muted">{task.assignee.split(' ')[0]}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <Calendar className="w-3 h-3" />
            {task.due_date}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Tasks</h1>
          <p className="text-text-muted">Track assignments and deadlines across your team.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-navy-800 border border-white/10 rounded-xl p-1">
            <button
              onClick={() => setView('kanban')}
              className={`p-2 rounded-lg transition-all ${view === 'kanban' ? 'bg-brand-teal text-navy-900' : 'text-text-muted hover:text-white'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-brand-teal text-navy-900' : 'text-text-muted hover:text-white'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all"
          >
            <Plus className="w-5 h-5" />
            New Task
          </button>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Task">
        <form onSubmit={handleCreateTask} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Task Title</label>
            <input required placeholder="e.g. Review sample feedback" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Assignee</label>
              <select className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none text-white">
                <option>Sarah Jenkins</option>
                <option>Marcus Chen</option>
                <option>Elena Rodriguez</option>
                <option>Anders Holm</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Priority</label>
              <select className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none text-white">
                <option>Medium</option>
                <option>Low</option>
                <option>High</option>
                <option>Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Due Date</label>
            <input type="date" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none text-white" />
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full bg-brand-teal text-navy-900 py-4 rounded-xl font-bold hover:bg-brand-teal-hover transition-all disabled:opacity-50">
            {isSubmitting ? 'Creating...' : 'Create Task'}
          </button>
        </form>
      </Modal>

      {/* Kanban View */}
      {view === 'kanban' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {columns.map((col) => {
            const colTasks = tasksByStatus(col.key);
            return (
              <div key={col.key} className={`bg-navy-800 rounded-2xl border ${col.borderColor} overflow-hidden`}>
                <div className="p-6 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <col.icon className={`w-5 h-5 ${col.color}`} />
                    <h3 className="font-bold">{col.label}</h3>
                    <span className="bg-white/5 text-text-muted text-xs font-bold px-2 py-0.5 rounded-full">{colTasks.length}</span>
                  </div>
                </div>
                <div className="p-4 space-y-4 min-h-[300px]">
                  {colTasks.length > 0 ? (
                    colTasks.map(renderTaskCard)
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[200px] text-text-muted">
                      <CheckCircle2 className="w-8 h-8 mb-2 opacity-20" />
                      <p className="text-xs">No tasks</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="bg-navy-800 rounded-2xl border border-white/5 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">Task</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">Assignee</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">Priority</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">Status</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {tasks?.map((task) => {
                const pConfig = priorityConfig[task.priority];
                const PIcon = pConfig.icon;
                return (
                  <tr key={task.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-5">
                      <p className="font-bold text-sm">{task.title}</p>
                      {task.project_name && <p className="text-xs text-text-muted mt-0.5">{task.project_name}</p>}
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-teal to-blue-500 flex items-center justify-center text-navy-900 text-[10px] font-black">
                          {task.assignee_initials}
                        </div>
                        <span className="text-sm">{task.assignee}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className={`flex items-center gap-1.5 text-xs font-bold ${pConfig.color}`}>
                        <PIcon className="w-4 h-4" />
                        {pConfig.label}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        task.status === 'done' ? 'bg-emerald-400/10 text-emerald-400' :
                        task.status === 'in_progress' ? 'bg-blue-400/10 text-blue-400' :
                        'bg-slate-400/10 text-slate-400'
                      }`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-sm text-text-muted">{task.due_date}</td>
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
