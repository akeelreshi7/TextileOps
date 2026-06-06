"use client";

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { 
  ListTodo, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Upload,
  FileText,
  Send,
  Calendar,
  Layers,
  CheckCircle,
  ExternalLink,
  Plus
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { 
  getTaskComments, 
  createTaskComment, 
  updateTaskStatus,
  getTaskDeliverables
} from '@/app/actions/tasks';
import { documentsService } from '@/services/documents';
import { cn } from '@/lib/utils';

export default function VendorTasksPage() {
  const { data: session } = useSession();
  const { addToast } = useToast();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Expanded task ID
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  
  // Comments state for expanded task
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  
  // Deliverables state for expanded task
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [loadingDeliverables, setLoadingDeliverables] = useState(false);
  
  // Status changing state
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  
  // Uploading state
  const [uploading, setUploading] = useState(false);
  
  // Filter state
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      if (res.ok) {
        const data = await res.json();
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

  // Load comments & deliverables for expanded task
  useEffect(() => {
    if (expandedTaskId) {
      setLoadingComments(true);
      setLoadingDeliverables(true);
      
      // Fetch comments
      getTaskComments(expandedTaskId)
        .then(setComments)
        .catch(err => addToast('Failed to load comments.', 'error'))
        .finally(() => setLoadingComments(false));
        
      // Fetch deliverables
      getTaskDeliverables(expandedTaskId)
        .then(setDeliverables)
        .catch(err => addToast('Failed to load deliverables.', 'error'))
        .finally(() => setLoadingDeliverables(false));
    } else {
      setComments([]);
      setDeliverables([]);
    }
  }, [expandedTaskId]);

  const handleUpdateStatus = async (taskId: string, newStatus: string) => {
    setUpdatingId(taskId);
    try {
      await updateTaskStatus(taskId, newStatus);
      addToast(`Task status updated to ${newStatus.replace('_', ' ')}.`, 'success');
      
      // Update local task state
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    } catch (err: any) {
      addToast(err.message || 'Failed to update task status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !expandedTaskId) return;
    
    try {
      const newComment = await createTaskComment(expandedTaskId, commentInput, false);
      setComments(prev => [...prev, newComment]);
      setCommentInput('');
      addToast('Comment added.', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to add comment.', 'error');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !expandedTaskId || !session?.user?.vendorId) return;

    setUploading(true);
    try {
      const doc = await documentsService.upload(file, {
        type: 'VENDOR_DOCUMENT',
        visibility: 'VENDOR_VISIBLE',
        vendorId: session.user.vendorId,
        taskId: expandedTaskId
      });

      setDeliverables(prev => [doc, ...prev]);
      addToast('Deliverable file uploaded and attached successfully.', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to upload deliverable file.', 'error');
    } finally {
      setUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filterStatus === 'PENDING') return task.status !== 'COMPLETED';
    if (filterStatus === 'COMPLETED') return task.status === 'COMPLETED';
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'IN_PROGRESS': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'BLOCKED': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'WAITING': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      default: return 'bg-white/5 text-slate-400 border border-white/5';
    }
  };

  return (
    <div className="space-y-6">
      <title>Supplier Portal Tasks | TextileOps</title>
      
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ListTodo className="w-5 h-5 text-brand-teal" />
            Supplier Task Manager
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Update task execution states, post verification comments, and upload compliance deliverables.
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
                  ? 'bg-brand-teal text-navy-950 shadow'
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
          <Loader2 className="w-8 h-8 text-brand-teal animate-spin" />
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-navy-800 rounded-2xl border border-white/5 p-12 text-center">
          <AlertCircle className="w-8 h-8 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No tasks assigned to your supplier account under this filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => {
            const isExpanded = expandedTaskId === task.id;
            const isCompleted = task.status === 'COMPLETED';

            return (
              <div 
                key={task.id} 
                className={cn(
                  "bg-navy-800 border rounded-2xl overflow-hidden transition-all duration-300",
                  isExpanded ? "border-brand-teal/40 shadow-xl" : "border-white/5 hover:border-white/10"
                )}
              >
                {/* Task Header */}
                <div 
                  onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                  className="p-5 flex items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateStatus(task.id, isCompleted ? 'OPEN' : 'COMPLETED');
                      }}
                      disabled={updatingId === task.id}
                      className="shrink-0 focus:outline-none cursor-pointer p-1 rounded hover:bg-white/5"
                    >
                      {updatingId === task.id ? (
                        <Loader2 className="w-5 h-5 text-brand-teal animate-spin" />
                      ) : isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-400/10" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-white/20 hover:border-brand-teal transition-all" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className={`text-sm font-bold truncate ${isCompleted ? 'text-slate-500 line-through' : 'text-white'}`}>
                          {task.title}
                        </h4>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                          task.priority === 'URGENT' || task.priority === 'HIGH' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-500/10 text-slate-400'
                        }`}>
                          {task.priority}
                        </span>
                        {task.type !== 'PRODUCTION' && (
                          <span className="px-2 py-0.5 rounded text-[8px] font-bold uppercase bg-brand-teal/10 text-brand-teal">
                            {task.type}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                        {task.dueDate && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-600" />
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                        {task.sample && (
                          <span className="flex items-center gap-1 truncate max-w-[150px]">
                            <Layers className="w-3.5 h-3.5 text-slate-600" />
                            Ref: {task.sample.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider", getStatusColor(task.status))}>
                      {task.status.replace('_', ' ')}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Task Details Content */}
                {isExpanded && (
                  <div className="border-t border-white/5 bg-navy-950/30 p-6 space-y-6 animate-fade-in">
                    
                    {/* Description & Status Actions */}
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="md:col-span-2 space-y-3">
                        <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider block">Description</span>
                        <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {task.description || 'No description provided by coordinator.'}
                        </p>
                      </div>
                      <div className="space-y-3 bg-navy-900/50 p-4 rounded-2xl border border-white/5">
                        <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider block">Update Task State</span>
                        <div className="grid grid-cols-1 gap-1.5">
                          {['OPEN', 'IN_PROGRESS', 'WAITING', 'BLOCKED', 'COMPLETED'].map((statusOption) => (
                            <button
                              key={statusOption}
                              disabled={updatingId === task.id}
                              onClick={() => handleUpdateStatus(task.id, statusOption)}
                              className={cn(
                                "w-full py-2 px-3 rounded-lg text-left text-xs font-bold transition-all flex items-center justify-between cursor-pointer",
                                task.status === statusOption
                                  ? getStatusColor(statusOption)
                                  : "text-slate-400 hover:text-white hover:bg-white/5"
                              )}
                            >
                              <span>{statusOption.replace('_', ' ')}</span>
                              {task.status === statusOption && <CheckCircle className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Chat Comments & Upload Deliverables Row */}
                    <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
                      
                      {/* Comments feed */}
                      <div className="space-y-4">
                        <h5 className="font-bold text-xs flex items-center gap-2 border-b border-white/5 pb-2 text-white">
                          <MessageSquare className="w-3.5 h-3.5 text-brand-teal" />
                          Inspections & Updates Chat Log
                        </h5>

                        <div className="space-y-3 max-h-52 overflow-y-auto pr-2 custom-scrollbar">
                          {loadingComments ? (
                            <div className="py-6 flex justify-center">
                              <Loader2 className="w-6 h-6 text-brand-teal animate-spin" />
                            </div>
                          ) : comments.length === 0 ? (
                            <p className="text-xs text-slate-500 text-center py-6">No updates logged. Post a message to update the team.</p>
                          ) : (
                            comments.map((comm) => {
                              const isMe = comm.userId === session?.user?.id;
                              return (
                                <div key={comm.id} className="flex gap-2.5 items-start text-xs">
                                  <div className={cn("w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 text-navy-950", isMe ? 'bg-brand-teal' : 'bg-slate-600 text-white')}>
                                    {comm.user?.name ? comm.user.name[0].toUpperCase() : 'U'}
                                  </div>
                                  <div className="flex-1 bg-white/5 p-3 rounded-xl border border-white/5">
                                    <div className="flex justify-between items-center mb-1 text-[9px] text-slate-500">
                                      <span className="font-bold">{isMe ? 'You (Supplier)' : comm.user?.name || 'Coordinator'}</span>
                                      <span>{new Date(comm.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-slate-300 leading-relaxed font-light">{comm.content}</p>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        <form onSubmit={handleAddComment} className="flex gap-2">
                          <input 
                            type="text"
                            value={commentInput}
                            onChange={(e) => setCommentInput(e.target.value)}
                            placeholder="Add task status comment..."
                            className="flex-1 bg-navy-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs focus:border-brand-teal outline-none"
                          />
                          <button type="submit" className="p-2.5 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-xl transition-all cursor-pointer">
                            <Send className="w-4 h-4" />
                          </button>
                        </form>
                      </div>

                      {/* Deliverables section */}
                      <div className="space-y-4">
                        <h5 className="font-bold text-xs flex items-center gap-2 border-b border-white/5 pb-2 text-white">
                          <FileText className="w-3.5 h-3.5 text-brand-teal" />
                          Task Deliverables & Verification Files
                        </h5>

                        <div className="space-y-2 max-h-52 overflow-y-auto pr-2 custom-scrollbar">
                          {loadingDeliverables ? (
                            <div className="py-6 flex justify-center">
                              <Loader2 className="w-6 h-6 text-brand-teal animate-spin" />
                            </div>
                          ) : deliverables.length === 0 ? (
                            <p className="text-xs text-slate-500 text-center py-6">No deliverables uploaded yet for this action.</p>
                          ) : (
                            <div className="space-y-2">
                              {deliverables.map((doc) => (
                                <div key={doc.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center text-xs">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <FileText className="w-4 h-4 text-brand-teal shrink-0" />
                                    <span className="text-slate-200 truncate max-w-[180px]" title={doc.name}>
                                      {doc.name}
                                    </span>
                                  </div>
                                  <a 
                                    href={`/api/upload/confirm?key=${doc.s3Key}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-brand-teal hover:text-white transition-colors cursor-pointer"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                  </a>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* File Upload Drop */}
                        <div>
                          <label className="flex flex-col items-center justify-center border border-dashed border-white/10 hover:border-brand-teal/40 rounded-2xl p-4 bg-navy-950/50 hover:bg-navy-950/70 transition-all cursor-pointer">
                            {uploading ? (
                              <div className="flex flex-col items-center text-center space-y-1.5 py-1">
                                <Loader2 className="w-5 h-5 text-brand-teal animate-spin" />
                                <span className="text-[10px] text-slate-400">Uploading verification file...</span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center text-center space-y-1 py-1">
                                <Upload className="w-5 h-5 text-brand-teal" />
                                <span className="text-xs font-bold text-slate-300">Upload Task Deliverable</span>
                                <span className="text-[9px] text-slate-500">PDF, JPG, PNG, CSV (Max 25MB)</span>
                              </div>
                            )}
                            <input 
                              type="file" 
                              className="hidden" 
                              onChange={handleFileUpload} 
                              disabled={uploading}
                            />
                          </label>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
