"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksService } from '@/services/tasks';
import { teamService } from '@/services/team';
import { projectsService } from '@/services/projects';
import { vendorsService } from '@/services/vendors';
import { useToast } from '@/hooks/use-toast';
import {
  ListTodo, Plus, Calendar, AlertCircle, CheckCircle2, Clock, 
  Layers, ArrowUpCircle, ArrowRightCircle, ArrowDownCircle, Flame,
  Briefcase, Search, Filter, ShieldCheck, Activity, ShieldAlert, FileText, Settings, Truck
} from 'lucide-react';
import { Skeleton, TableSkeleton } from '@/components/ui/skeleton';
import { Modal } from '@/components/ui/modal';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/page-header';

const priorityConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  'URGENT': { icon: Flame, color: 'text-rose-400', bg: 'bg-rose-400/10 border-rose-400/20' },
  'HIGH': { icon: ArrowUpCircle, color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/20' },
  'MEDIUM': { icon: ArrowRightCircle, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20' },
  'LOW': { icon: ArrowDownCircle, color: 'text-slate-400', bg: 'bg-slate-400/10 border-slate-400/20' },
};

const statusConfig: Record<string, { color: string; label: string }> = {
  'OPEN': { color: 'text-slate-400', label: 'Open' },
  'ASSIGNED': { color: 'text-indigo-400', label: 'Assigned' },
  'IN_PROGRESS': { color: 'text-blue-400', label: 'In Progress' },
  'WAITING': { color: 'text-amber-400', label: 'Waiting' },
  'BLOCKED': { color: 'text-red-500', label: 'Blocked' },
  'COMPLETED': { color: 'text-emerald-400', label: 'Completed' },
  'ARCHIVED': { color: 'text-zinc-600', label: 'Archived' },
};

const typeIconMap: Record<string, React.ElementType> = {
  'APPROVAL': ShieldCheck,
  'QA': ShieldAlert,
  'VENDOR': Briefcase,
  'REVISION': FileText,
  'PRODUCTION': Settings,
  'CLIENT': Activity,
  'DOCUMENTATION': Layers
};

export default function TasksPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'PRODUCTION',
    priority: 'MEDIUM',
    status: 'OPEN',
    dueDate: '',
    isClientVisible: false,
    assigneeId: '',
    projectId: '',
    vendorId: '',
    blockedReason: ''
  });

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => tasksService.getAll(),
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['teamMembers'],
    queryFn: () => teamService.getAll()
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsService.getAll()
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorsService.getAll()
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => tasksService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      addToast('Task initialized successfully.', 'success');
      setIsModalOpen(false);
      setFormData({
        title: '',
        description: '',
        type: 'PRODUCTION',
        priority: 'MEDIUM',
        status: 'OPEN',
        dueDate: '',
        isClientVisible: false,
        assigneeId: '',
        projectId: '',
        vendorId: '',
        blockedReason: ''
      });
    },
    onError: (err: any) => {
      addToast(err.message || 'Failed to initialize task', 'error');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) {
      addToast('Task Title is required.', 'error');
      return;
    }
    createMutation.mutate({
      title: formData.title,
      description: formData.description || null,
      type: formData.type,
      priority: formData.priority,
      status: formData.status,
      dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
      isClientVisible: formData.isClientVisible,
      assigneeId: formData.assigneeId || null,
      projectId: formData.projectId || null,
      vendorId: formData.vendorId || null,
      blockedReason: formData.status === 'BLOCKED' ? formData.blockedReason || null : null
    });
  };

  if (isLoading) {
    return <TableSkeleton />;
  }

  const filtered = (tasks || []).filter((t: any) =>
    !search || t.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 p-6 max-w-[1600px] mx-auto animate-fade-in">
      <title>Execution Engine Tasks | TextileOps</title>
      <meta name="description" content="Checklist of operational actions, task status, due dates, and assignee coordinators." />
      
      {/* HEADER */}
      <PageHeader
        title="Execution Engine"
        icon={ListTodo}
        description="Global operational action tracking and dependency management."
        badge={tasks?.length || 0}
        actions={
          <div className="flex gap-3">
            <button className="bg-navy-900 text-text-muted px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 border border-white/5 hover:text-white transition-all">
              <Filter className="w-4 h-4" />
              Operational Filters
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-brand-teal text-navy-950 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-brand-teal/90 transition-all shadow-lg hover:shadow-brand-teal/20"
            >
              <Plus className="w-4 h-4" />
              Execute Action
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
            placeholder="Search operational tasks or assignees..."
            className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-brand-teal/50 transition-all placeholder:text-text-muted/50"
          />
        </div>
      </div>

      {/* HIGH-DENSITY OPERATIONAL TABLE */}
      <div className="bg-navy-900 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="bg-navy-950/50 border-b border-white/5">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Task</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Linked Entity</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Assigned To</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Priority</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Deadline</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Blocked By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((task: any) => {
                const pc = priorityConfig[task.priority || 'MEDIUM'];
                const sc = statusConfig[task.status || 'OPEN'];
                const TypeIcon = typeIconMap[task.type] || Settings;

                // Subtle Urgent Glow
                const isUrgent = task.priority === 'URGENT';

                return (
                  <tr key={task.id} className={cn("hover:bg-white/[0.02] transition-colors group", isUrgent && "bg-rose-500/[0.02]")}>
                    
                    {/* Task Title & Type */}
                    <td className="px-6 py-4">
                      <Link href={`/tasks/${task.id}`} className="block">
                        <span className={cn("font-extrabold flex items-center gap-2 transition-colors", isUrgent ? "text-rose-400 group-hover:text-rose-300" : "text-white group-hover:text-brand-teal")}>
                          {isUrgent && <span className="absolute left-0 w-1 h-8 bg-rose-500 rounded-r-full shadow-[0_0_10px_rgba(244,63,94,0.5)]"></span>}
                          {task.title}
                        </span>
                        <span className="text-[10px] font-bold text-text-muted flex items-center gap-1.5 mt-1 uppercase tracking-widest">
                          <TypeIcon className="w-3 h-3" />
                          {task.type} {task.isClientVisible && '• CLIENT VISIBLE'}
                        </span>
                      </Link>
                    </td>

                    {/* Linked Entity Context */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        {task.project && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded border border-blue-400/20 w-fit">
                            <Briefcase className="w-3 h-3" /> {task.project.name}
                          </span>
                        )}
                        {task.vendor && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20 w-fit">
                            <Truck className="w-3 h-3" /> {task.vendor.name}
                          </span>
                        )}
                        {task.sample && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-teal bg-brand-teal/10 px-2 py-0.5 rounded border border-brand-teal/20 w-fit">
                            <Layers className="w-3 h-3" /> {task.sample.sku || task.sample.name}
                          </span>
                        )}
                        {!task.project && !task.vendor && !task.sample && <span className="text-xs text-text-muted">—</span>}
                      </div>
                    </td>

                    {/* Assignee */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white">
                          {task.assignee?.name ? task.assignee.name.substring(0,2).toUpperCase() : 'UA'}
                        </div>
                        <span className="text-xs text-text-muted">{task.assignee?.name || 'Unassigned'}</span>
                      </div>
                    </td>

                    {/* Priority */}
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border",
                        pc.bg, pc.color,
                        isUrgent && "shadow-[0_0_10px_rgba(244,63,94,0.3)] animate-pulse"
                      )}>
                        <pc.icon className="w-3.5 h-3.5" />
                        {task.priority}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className={cn("text-[10px] font-black uppercase tracking-widest", sc.color)}>
                        {sc.label}
                      </span>
                    </td>

                    {/* Deadline */}
                    <td className="px-6 py-4">
                      <span className={cn("text-xs font-bold", (task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED') ? "text-rose-400" : "text-white")}>
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                      </span>
                    </td>

                    {/* Blocked By */}
                    <td className="px-6 py-4">
                      {task.blockedReason ? (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-red-500 bg-red-500/10 px-2 py-1 rounded border border-red-500/20 max-w-xs truncate">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{task.blockedReason}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>

                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-text-muted text-sm">
                    No operational tasks found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Initialize Execution Action">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Task Title *</label>
            <input 
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="" 
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Description</label>
            <textarea 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide a detailed summary of requirements, instructions, and outcomes..." 
              rows={3}
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Linked Project</label>
              <select
                value={formData.projectId}
                onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11 text-text-secondary"
              >
                <option value="">-- None --</option>
                {projects.map((p: any) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Linked Vendor</label>
              <select
                value={formData.vendorId}
                onChange={(e) => setFormData({ ...formData, vendorId: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11 text-text-secondary"
              >
                <option value="">-- None --</option>
                {vendors.map((v: any) => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Assignee</label>
              <select
                value={formData.assigneeId}
                onChange={(e) => setFormData({ ...formData, assigneeId: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11 text-text-secondary"
              >
                <option value="">-- Unassigned --</option>
                {teamMembers.map((u: any) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Task Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11 text-text-secondary"
              >
                <option value="PRODUCTION">Production</option>
                <option value="APPROVAL">Approval</option>
                <option value="QA">Quality Assurance</option>
                <option value="VENDOR">Vendor</option>
                <option value="REVISION">Revision</option>
                <option value="CLIENT">Client</option>
                <option value="DOCUMENTATION">Documentation</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11 text-text-secondary"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11 text-text-secondary"
              >
                <option value="OPEN">Open</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="WAITING">Waiting</option>
                <option value="BLOCKED">Blocked</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Due Date</label>
              <input 
                type="date" 
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11"
              />
            </div>
            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={formData.isClientVisible}
                  onChange={(e) => setFormData({ ...formData, isClientVisible: e.target.checked })}
                  className="rounded bg-navy-955 border-white/10 text-brand-teal focus:ring-brand-teal"
                />
                <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">Client Visible</span>
              </label>
            </div>
          </div>

          {formData.status === 'BLOCKED' && (
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Blocked Reason *</label>
              <input 
                required
                value={formData.blockedReason}
                onChange={(e) => setFormData({ ...formData, blockedReason: e.target.value })}
                placeholder="" 
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
              />
            </div>
          )}

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 py-3 bg-navy-955 text-xs text-text-muted hover:text-white rounded-xl font-black uppercase tracking-wider border border-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 py-3 bg-brand-teal hover:bg-brand-teal-hover text-navy-900 text-xs rounded-xl font-black uppercase tracking-wider transition-all disabled:opacity-50"
            >
              {createMutation.isPending ? 'Initializing...' : 'Initialize Task'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
