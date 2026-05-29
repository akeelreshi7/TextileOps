"use client";

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { ListTodo, Clock, CheckCircle2, ChevronRight, AlertCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function VendorTasksPage() {
  const { data: session } = useSession();
  const { addToast } = useToast();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      if (res.ok) {
        const data = await res.json();
        // Tasks returned are company-wide. Filter tasks matching the vendor ID of the logged-in supplier.
        if (session?.user?.vendorId) {
          setTasks(data.filter((t: any) => t.vendorId === session.user.vendorId));
        } else {
          setTasks([]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.vendorId) {
      fetchTasks();
    }
  }, [session]);

  const handleUpdateStatus = async (taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'OPEN' : 'COMPLETED';
    setUpdatingId(taskId);

    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });

      if (res.ok) {
        addToast(`Task status updated to ${nextStatus}.`, 'success');
        fetchTasks();
      } else {
        addToast('Failed to update task status.', 'error');
      }
    } catch (err) {
      addToast('An error occurred.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filterStatus === 'PENDING') return task.status !== 'COMPLETED';
    if (filterStatus === 'COMPLETED') return task.status === 'COMPLETED';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ListTodo className="w-5 h-5 text-orange-400" />
            Production Tasks & Actions
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manufacturing actions, inspections, and approvals assigned to you
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex gap-1.5 bg-navy-800 p-1 rounded-xl border border-white/5 shrink-0 self-start sm:self-auto">
          {(['ALL', 'PENDING', 'COMPLETED'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterStatus === status 
                  ? 'bg-orange-500 text-navy-950 shadow'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-navy-800 rounded-2xl border border-white/5 p-12 flex justify-center items-center">
          <Loader2 className="w-8 h-8 text-orange-400 animate-spin" />
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-navy-800 rounded-2xl border border-white/5 p-12 text-center">
          <AlertCircle className="w-8 h-8 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No tasks match the selected filter.</p>
        </div>
      ) : (
        <div className="bg-navy-800 border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/[0.04]">
          {filteredTasks.map((task) => {
            const isCompleted = task.status === 'COMPLETED';
            return (
              <div key={task.id} className="p-5 flex items-start justify-between gap-4 hover:bg-white/[0.01] transition-all">
                <div className="flex items-start gap-4 min-w-0">
                  <button
                    onClick={() => handleUpdateStatus(task.id, task.status)}
                    disabled={updatingId === task.id}
                    className="mt-0.5 shrink-0 focus:outline-none cursor-pointer"
                  >
                    {updatingId === task.id ? (
                      <Loader2 className="w-5 h-5 text-orange-400 animate-spin" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-400/10" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-white/20 hover:border-orange-400 transition-all" />
                    )}
                  </button>

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className={`text-sm font-bold truncate ${isCompleted ? 'text-slate-500 line-through' : 'text-white'}`}>
                        {task.title}
                      </h4>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                        task.priority === 'URGENT' || task.priority === 'HIGH' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-500/10 text-slate-400'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                    {task.description && (
                      <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">{task.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      {task.dueDate && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-600" />
                          <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                        </div>
                      )}
                      {task.sample && (
                        <span className="truncate">Sample Ref: {task.sample.name}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isCompleted ? 'bg-emerald-500/10 text-emerald-400' : 'bg-orange-500/10 text-orange-400'
                  }`}>
                    {task.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
