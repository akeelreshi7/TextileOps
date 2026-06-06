"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vendorsService } from '@/services/vendors';
import { 
  getVendorComments, 
  createVendorComment, 
  inviteVendorUser, 
  getVendorInvitations, 
  resendVendorInvitation,
  disableVendorUserAccess
} from '@/app/actions/vendors';
import { 
  Building2, Mail, MapPin, Users, Briefcase, ExternalLink,
  ChevronLeft, Plus, CheckCircle2, Clock, ShieldCheck, 
  FileText, Activity, MessageSquare, AlertTriangle, Eye, EyeOff, Layers, FileSpreadsheet, Upload, Trash2, Send, Calendar, UserPlus, Info, Phone
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton, DetailSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Modal } from '@/components/ui/modal';
import { LockedButton } from '@/components/ui/locked-button';
import { generateSpecSheetPDF } from '@/lib/pdf';
import { jsPDF } from "jspdf";

const healthConfig: Record<string, { color: string; label: string; bg: string }> = {
  'HEALTHY': { color: 'text-emerald-400', label: 'Healthy', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  'DELAYED': { color: 'text-amber-400', label: 'Delayed', bg: 'bg-amber-400/10 border-amber-400/20' },
  'QA_RISK': { color: 'text-rose-400', label: 'QA Risk', bg: 'bg-rose-400/10 border-rose-400/20' },
  'BLOCKING_PRODUCTION': { color: 'text-red-500', label: 'Blocking Production', bg: 'bg-red-500/10 border-red-500/20' },
  'SUSPENDED': { color: 'text-gray-400', label: 'Suspended', bg: 'bg-gray-400/10 border-gray-400/20' },
  'BLACKLISTED': { color: 'text-slate-500', label: 'Blacklisted', bg: 'bg-slate-500/10 border-slate-500/20' },
  'INACTIVE': { color: 'text-zinc-400', label: 'Inactive', bg: 'bg-zinc-400/10 border-zinc-400/20' },
};

export default function VendorDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'samples' | 'tasks' | 'approvals' | 'documents' | 'portalUsers' | 'activity'>('overview');

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  // Form states
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'MEDIUM', type: 'VENDOR', dueDate: '' });
  const [docForm, setDocForm] = useState({ name: '', type: 'COMPLIANCE', visibility: 'INTERNAL' });
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', notes: '' });

  // Chat/comment states
  const [commentType, setCommentType] = useState<'internal' | 'vendor'>('internal');
  const [commentInput, setCommentInput] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Fetch Vendor
  const { data: vendor, isLoading } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => vendorsService.getById(id as string),
  });

  // Fetch Comments
  const { data: comments = [], refetch: refetchComments } = useQuery({
    queryKey: ['vendor-comments', id],
    queryFn: () => getVendorComments(id as string),
    enabled: !!id
  });

  // Fetch Invitations
  const { data: invitations = [], refetch: refetchInvitations } = useQuery({
    queryKey: ['vendor-invitations', id],
    queryFn: () => getVendorInvitations(id as string),
    enabled: !!id
  });

  const deleteMutation = useMutation({
    mutationFn: () => vendorsService.delete(id as string),
    onSuccess: () => {
      addToast('Supplier account completely deleted.', 'success');
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      router.push('/vendors');
    },
    onError: () => {
      addToast('Failed to delete supplier account.', 'error');
    }
  });

  const handleDelete = () => {
    if (!vendor) return;
    if (window.confirm(`WARNING: Deleting supplier "${vendor.name}" will completely hard-delete the supplier and all their compliance documents, tasks, and reports from the database and Cloudflare R2 storage.\n\nAre you sure you want to proceed?`)) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!vendor) return <div className="p-20 text-center text-text-muted font-bold">Vendor profile not found</div>;

  // Deriving metrics
  const activeTasks = (vendor.tasks || []).filter((t: any) => t.status !== 'COMPLETED' && t.status !== 'ARCHIVED');
  const delayedTasks = activeTasks.filter((t: any) => {
    const now = new Date();
    return t.dueDate && new Date(t.dueDate).getTime() < now.getTime();
  });
  
  const qaFlags = activeTasks.filter((t: any) => t.type === 'QA');
  
  const activeProjectIds = new Set<string>();
  const activeProjects: any[] = [];
  (vendor.samples || []).forEach((s: any) => {
    if (s.project && s.project.status !== 'COMPLETED' && !activeProjectIds.has(s.project.id)) {
      activeProjectIds.add(s.project.id);
      activeProjects.push(s.project);
    }
  });

  const materials = vendor.materialTypes && vendor.materialTypes.length > 0
    ? vendor.materialTypes.join(', ')
    : vendor.category || 'General Sourcing';

  const health = vendor.health || 'HEALTHY';
  const hc = healthConfig[health] || healthConfig['HEALTHY'];

  // ─── Comment Management ───────────────────────────────────────────
  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setSubmittingComment(true);

    try {
      const isInternal = commentType === 'internal';
      await createVendorComment(vendor.id, commentInput, isInternal);
      setCommentInput('');
      addToast(isInternal ? 'Internal note added.' : 'Supplier message sent.', 'success');
      refetchComments();
    } catch (err: any) {
      addToast(err.message || 'Failed to post comment.', 'error');
    } finally {
      setSubmittingComment(false);
    }
  };

  // ─── Task Management ──────────────────────────────────────────────
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: taskForm.title,
          description: taskForm.description || undefined,
          priority: taskForm.priority,
          type: taskForm.type,
          dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).toISOString() : undefined,
          vendorId: vendor.id
        })
      });

      if (res.ok) {
        addToast('Task created and assigned.', 'success');
        setIsTaskModalOpen(false);
        setTaskForm({ title: '', description: '', priority: 'MEDIUM', type: 'VENDOR', dueDate: '' });
        queryClient.invalidateQueries({ queryKey: ['vendor', id] });
        queryClient.invalidateQueries({ queryKey: ['tasks'] });
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to create task.', 'error');
      }
    } catch (err) {
      addToast('An error occurred.', 'error');
    }
  };

  // ─── Document Management ──────────────────────────────────────────
  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.name.trim()) return;

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: docForm.name,
          type: docForm.type,
          visibility: docForm.visibility,
          vendorId: vendor.id
        })
      });

      if (res.ok) {
        addToast('Document registered.', 'success');
        setIsDocModalOpen(false);
        setDocForm({ name: '', type: 'COMPLIANCE', visibility: 'INTERNAL' });
        queryClient.invalidateQueries({ queryKey: ['vendor', id] });
      } else {
        addToast('Failed to register document.', 'error');
      }
    } catch (err) {
      addToast('An error occurred.', 'error');
    }
  };

  const handleDownloadDoc = (doc: any) => {
    try {
      const pdfBuffer = generateSpecSheetPDF({
        sampleName: doc.name,
        type: doc.type.replace('_', ' '),
        composition: 'Controlled Supplier Copy',
        color: doc.visibility,
        gsm: 0,
        width: 'Vendor Operations Workspace',
        finish: `v${doc.version}`,
        vendorName: vendor.name,
        date: new Date(doc.createdAt).toLocaleDateString()
      });

      const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${doc.name.replace(/\s+/g, '_')}_v${doc.version}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast(`Downloaded ${doc.name}`, 'success');
    } catch (error) {
      addToast('Failed to export PDF copy', 'error');
    }
  };

  // ─── Vendor Invitations ───────────────────────────────────────────
  const handleInviteVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteForm.email.trim() || !inviteForm.name.trim()) return;

    try {
      await inviteVendorUser({
        email: inviteForm.email,
        name: inviteForm.name,
        vendorId: vendor.id,
        notes: inviteForm.notes || undefined
      });
      addToast('Vendor invitation sent successfully.', 'success');
      setIsInviteModalOpen(false);
      setInviteForm({ name: '', email: '', notes: '' });
      refetchInvitations();
    } catch (err: any) {
      addToast(err.message || 'Failed to send invitation.', 'error');
    }
  };

  const handleResendInvite = async (inviteId: string) => {
    try {
      await resendVendorInvitation(inviteId);
      addToast('Vendor invitation resent.', 'success');
      refetchInvitations();
    } catch (err: any) {
      addToast(err.message || 'Failed to resend invitation.', 'error');
    }
  };

  const handleDisableAccess = async (userId: string) => {
    if (window.confirm("Are you sure you want to disable this vendor user's portal access?")) {
      try {
        await disableVendorUserAccess(userId);
        addToast('Vendor user portal access disabled.', 'success');
        queryClient.invalidateQueries({ queryKey: ['vendor', id] });
      } catch (err: any) {
        addToast(err.message || 'Failed to disable access.', 'error');
      }
    }
  };

  const formatEventTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  // ─── Timeline Generation ──────────────────────────────────────────
  const getSourcingLog = () => {
    const events: any[] = [];

    if (vendor.createdAt) {
      events.push({
        id: `onboard-${vendor.id}`,
        title: 'Supplier Onboarded',
        description: `Supplier "${vendor.name}" was onboarded to TextileOps.`,
        date: new Date(vendor.createdAt),
        type: 'building',
        badge: { label: 'System', color: 'text-brand-teal bg-brand-teal/10 border-brand-teal/20' }
      });
    }

    (vendor.documents || []).forEach((doc: any) => {
      events.push({
        id: `doc-${doc.id}`,
        title: 'Document Uploaded',
        description: `Controlled asset "${doc.name}" (${doc.type.replace('_', ' ')}) was uploaded.`,
        date: new Date(doc.createdAt),
        type: 'document',
        badge: doc.visibility === 'VENDOR_VISIBLE' 
          ? { label: 'Supplier Visible', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' }
          : { label: 'Internal Only', color: 'text-rose-400 bg-rose-400/10 border-rose-400/20' }
      });
    });

    (vendor.tasks || []).forEach((task: any) => {
      events.push({
        id: `task-create-${task.id}`,
        title: 'Task Created',
        description: `Task "${task.title}" was created with priority ${task.priority}.`,
        date: new Date(task.createdAt),
        type: 'task',
        badge: { label: 'Task Open', color: 'text-blue-400 bg-blue-400/10 border-blue-400/20' }
      });

      if (task.status === 'COMPLETED') {
        events.push({
          id: `task-complete-${task.id}`,
          title: 'Task Completed',
          description: `Task "${task.title}" was marked as completed.`,
          date: new Date(task.updatedAt),
          type: 'task-check',
          badge: { label: 'Task Resolved', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' }
        });
      }
    });

    (vendor.samples || []).forEach((sample: any) => {
      events.push({
        id: `sample-create-${sample.id}`,
        title: 'Sample Registered',
        description: `Fabric sample "${sample.name}" (${sample.composition}, ${sample.gsm} GSM) was registered.`,
        date: new Date(sample.createdAt),
        type: 'sample',
        badge: { label: 'Sample', color: 'text-amber-400 bg-amber-400/10 border-amber-400/20' }
      });
    });

    return events.sort((a: any, b: any) => b.date.getTime() - a.date.getTime());
  };

  const timelineEvents = getSourcingLog();

  const getIcon = (type: string) => {
    switch (type) {
      case 'building': return <Building2 className="w-3.5 h-3.5 text-brand-teal" />;
      case 'document': return <FileText className="w-3.5 h-3.5 text-blue-400" />;
      case 'task': return <Clock className="w-3.5 h-3.5 text-amber-400" />;
      case 'task-check': return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      case 'sample': return <Layers className="w-3.5 h-3.5 text-indigo-400" />;
      default: return <Activity className="w-3.5 h-3.5 text-text-muted" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'building': return 'bg-brand-teal/20 border-brand-teal/30';
      case 'document': return 'bg-blue-500/20 border-blue-500/30';
      case 'task': return 'bg-amber-500/20 border-amber-500/30';
      case 'task-check': return 'bg-emerald-500/20 border-emerald-500/30';
      case 'sample': return 'bg-indigo-500/20 border-indigo-500/30';
      default: return 'bg-white/5 border-white/10';
    }
  };

  // ─── Generate Supplier PDF Report ─────────────────────────────────
  const handleGenerateReport = () => {
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42); // Navy-900
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(0, 209, 193); // Brand Teal
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("TEXTILEOPS", 20, 25);
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("PARTNER PERFORMANCE DOSSIER", 120, 25);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(vendor.name, 20, 55);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Category: ${vendor.category || 'N/A'} | Location: ${vendor.country || 'Global'}`, 20, 62);
    doc.text(`Lead Time: ${vendor.leadTimeDays || 'N/A'} Days | Status: ${vendor.status}`, 20, 67);
    doc.text(`Assigned Coordinator: ${vendor.coordinator?.name || 'Unassigned'}`, 20, 72);

    doc.setFont("helvetica", "bold");
    doc.text("Active Projects Directory", 20, 85);
    doc.setFont("helvetica", "normal");
    let py = 92;
    if (activeProjects.length === 0) {
      doc.text("No active projects depend on this supplier.", 20, py);
      py += 10;
    } else {
      activeProjects.forEach((p, idx) => {
        doc.text(`${idx + 1}. ${p.name} (Stage: ${p.stage})`, 20, py);
        py += 8;
      });
    }

    doc.setFont("helvetica", "bold");
    doc.text("Pending Sourcing Tasks", 20, py + 5);
    doc.setFont("helvetica", "normal");
    let ty = py + 12;
    const openTasks = (vendor.tasks || []).filter((t: any) => t.status !== 'COMPLETED');
    if (openTasks.length === 0) {
      doc.text("No pending tasks recorded.", 20, ty);
      ty += 10;
    } else {
      openTasks.forEach((t, idx) => {
        doc.text(`- ${t.title} [Priority: ${t.priority}]`, 20, ty);
        ty += 8;
      });
    }

    doc.save(`supplier_report_${vendor.name.replace(/\s+/g, '_')}.pdf`);
    addToast('PDF Report generated.', 'success');
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in pb-20">
      <title>{vendor.name} — Supplier Workspace | TextileOps</title>
      
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b border-white/5 pb-6">
        <div className="flex items-center gap-5">
          <Link href="/vendors" prefetch={false} className="p-3 bg-navy-900 border border-white/5 hover:border-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-5 h-5 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-2">
                {vendor.name}
              </h1>
              <span className="px-2 py-0.5 bg-brand-teal/15 text-brand-teal border border-brand-teal/20 rounded text-[10px] font-black uppercase tracking-widest">
                {vendor.status}
              </span>
              <span className={cn("px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border", hc.bg, hc.color)}>
                {hc.label}
              </span>
            </div>
            <p className="text-text-muted text-sm font-bold flex items-center gap-2">
              <Building2 className="w-4 h-4" /> {materials} • {vendor.country || 'Global'}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2.5">
          <LockedButton 
            onClick={() => setIsTaskModalOpen(true)}
            className="bg-navy-900 text-white px-4 py-2.5 border border-white/5 hover:bg-white/5 rounded-xl font-bold text-xs transition-all cursor-pointer"
          >
            Assign Task
          </LockedButton>
          <LockedButton 
            onClick={() => setIsDocModalOpen(true)}
            className="bg-navy-900 text-white px-4 py-2.5 border border-white/5 hover:bg-white/5 rounded-xl font-bold text-xs transition-all cursor-pointer"
          >
            Upload Document
          </LockedButton>
          <button 
            onClick={handleGenerateReport}
            className="bg-navy-900 text-white px-4 py-2.5 border border-white/5 hover:bg-white/5 rounded-xl font-bold text-xs transition-all cursor-pointer"
          >
            Generate Report
          </button>
          <LockedButton 
            onClick={() => setIsInviteModalOpen(true)}
            className="bg-brand-teal text-navy-950 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-brand-teal-hover transition-all cursor-pointer flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" /> Invite Vendor User
          </LockedButton>
          <LockedButton 
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 px-4 py-2.5 rounded-xl font-bold text-xs transition-all border border-rose-500/20 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </LockedButton>
        </div>
      </div>

      {/* QUICK METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-navy-900 p-5 rounded-2xl border border-white/5">
          <Layers className="w-5 h-5 text-brand-teal mb-2" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Linked Samples</p>
          <p className="text-2xl font-black text-white">{vendor.samples?.length || 0}</p>
        </div>
        <div className="bg-navy-900 p-5 rounded-2xl border border-white/5">
          <Briefcase className="w-5 h-5 text-blue-400 mb-2" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Active Projects</p>
          <p className="text-2xl font-black text-white">{activeProjects.length}</p>
        </div>
        <div className="bg-navy-900 p-5 rounded-2xl border border-white/5">
          <Clock className="w-5 h-5 text-amber-400 mb-2" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Delayed Tasks</p>
          <p className="text-2xl font-black text-white">{delayedTasks.length}</p>
        </div>
        <div className="bg-navy-900 p-5 rounded-2xl border border-white/5">
          <ShieldCheck className="w-5 h-5 text-rose-400 mb-2" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">QA Flags</p>
          <p className="text-2xl font-black text-white">{qaFlags.length}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* LEFT WORKSPACE TABS */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-1 flex flex-wrap gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'projects', label: 'Projects', icon: Briefcase, count: activeProjects.length },
              { id: 'samples', label: 'Samples', icon: Layers, count: vendor.samples?.length },
              { id: 'tasks', label: 'Tasks', icon: FileSpreadsheet, count: activeTasks.length },
              { id: 'approvals', label: 'QA & Approvals', icon: ShieldCheck },
              { id: 'documents', label: 'Documents & Tech Specs', icon: FileText, count: vendor.documents?.length },
              { id: 'portalUsers', label: 'Portal Users', icon: Users },
              { id: 'activity', label: 'Activity', icon: MessageSquare },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer",
                  activeTab === tab.id 
                    ? "bg-navy-950 text-white border border-white/5 shadow-inner" 
                    : "text-text-muted hover:text-white hover:bg-white/5"
                )}
              >
                <tab.icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={cn("px-1 py-0.2 rounded text-[8px] font-black", activeTab === tab.id ? "bg-brand-teal/20 text-brand-teal" : "bg-white/10")}>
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
                <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Sourcing Performance Summary</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <p className="text-xs text-text-muted">On-Time Sourcing Delivery</p>
                    <p className="text-xl font-bold text-white mt-1">94.2%</p>
                  </div>
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <p className="text-xs text-text-muted">Avg Lead Time</p>
                    <p className="text-xl font-bold text-white mt-1">{vendor.leadTimeDays ? `${vendor.leadTimeDays} Days` : 'Not Tracked'}</p>
                  </div>
                </div>
              </div>

              {/* Active Blockers */}
              {(qaFlags.length > 0 || delayedTasks.length > 0) && (
                <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Active Sourcing Blockers</h3>
                  <div className="space-y-3">
                    {qaFlags.map((flag: any) => (
                      <div key={flag.id} className="flex justify-between items-center p-4 bg-rose-500/5 rounded-xl border border-rose-500/10">
                        <div>
                          <p className="font-bold text-sm text-white">Quality Inspection Flag: {flag.title}</p>
                          <p className="text-xs text-text-muted mt-0.5">{flag.description || 'Pending QA inspection response.'}</p>
                        </div>
                        <span className="px-2 py-1 rounded bg-rose-500/10 text-rose-400 text-[10px] font-bold uppercase tracking-widest">
                          QA FAILURE
                        </span>
                      </div>
                    ))}
                    {delayedTasks.map((delay: any) => (
                      <div key={delay.id} className="flex justify-between items-center p-4 bg-amber-500/5 rounded-xl border border-amber-500/10">
                        <div>
                          <p className="font-bold text-sm text-white">Overdue Task: {delay.title}</p>
                          <p className="text-xs text-text-muted mt-0.5">Awaiting feedback from mill representative.</p>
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
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Linked Production Projects</h3>
              {activeProjects.length > 0 ? (
                <div className="space-y-3">
                  {activeProjects.map((p: any) => (
                    <div key={p.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{p.name}</p>
                        <p className="text-xs text-text-muted mt-0.5">Stage: {p.stage}</p>
                      </div>
                      <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-widest">
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12 animate-pulse">No active projects depend on materials from this vendor.</p>
              )}
            </div>
          )}

          {/* SAMPLES TAB */}
          {activeTab === 'samples' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Linked Fabric Samples</h3>
              {(vendor.samples?.length ?? 0) > 0 ? (
                <div className="space-y-3">
                  {(vendor.samples || []).map((s: any) => (
                    <div key={s.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{s.name}</p>
                        <p className="text-xs text-text-muted mt-0.5">{s.composition} • {s.color} • {s.gsm} GSM</p>
                      </div>
                      <span className="px-2 py-1 rounded bg-white/5 text-[10px] font-bold uppercase tracking-widest text-text-muted">
                        {s.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12 animate-pulse">No samples registered for this supplier.</p>
              )}
            </div>
          )}

          {/* TASKS TAB */}
          {activeTab === 'tasks' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Sourcing & Compliance Tasks</h3>
              {vendor.tasks && vendor.tasks.length > 0 ? (
                <div className="space-y-3">
                  {(vendor.tasks || []).map((t: any) => (
                    <div key={t.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{t.title}</p>
                        <p className="text-xs text-text-muted mt-0.5">{t.description || 'No additional details.'}</p>
                        {t.dueDate && <p className="text-[10px] text-slate-500 mt-1">Due: {new Date(t.dueDate).toLocaleDateString()}</p>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-1 rounded bg-white/5 text-[10px] font-bold uppercase tracking-widest text-text-muted">
                          {t.priority}
                        </span>
                        <span className={cn(
                          "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest",
                          t.status === 'COMPLETED' ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
                        )}>
                          {t.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12 animate-pulse">No tasks assigned for this supplier.</p>
              )}
            </div>
          )}

          {/* QA & APPROVALS TAB */}
          {activeTab === 'approvals' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">QA & Approvals</h3>
              <p className="text-xs text-text-muted leading-relaxed mb-4">
                Workflows currently awaiting QA verification, compliance sign-offs, or lab dip checks linked to materials manufactured by this supplier.
              </p>
              {vendor.samples?.some((s: any) => s.approvals && s.approvals.length > 0) ? (
                <div className="space-y-3">
                  {(vendor.samples || []).flatMap((s: any) => s.approvals || []).map((app: any) => (
                    <div key={app.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">Approval #{app.id.slice(-6).toUpperCase()}</p>
                        <p className="text-xs text-text-muted mt-0.5">Sample: {(vendor.samples || []).find((s: any) => s.id === app.sampleId)?.name || 'Linked Sample'}</p>
                      </div>
                      <span className="px-2.5 py-1 bg-white/5 border border-white/10 text-white rounded-lg text-xs font-bold">
                        {app.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12 animate-pulse">No active approvals linked to this supplier's fabric samples.</p>
              )}
            </div>
          )}

          {/* DOCUMENTS TAB */}
          {activeTab === 'documents' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-black uppercase tracking-widest text-white">Spec Sheets & Shared Tech Pack Documents</h3>
                <LockedButton 
                  onClick={() => setIsDocModalOpen(true)}
                  className="bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Upload Document
                </LockedButton>
              </div>
              {vendor.documents && vendor.documents.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {(vendor.documents || []).map((doc: any, i: number) => (
                    <div key={doc.id || i} className="p-4 bg-navy-955 rounded-xl border border-white/5 flex justify-between items-start">
                      <div>
                        <p className="font-bold text-xs text-white">{doc.name}</p>
                        <p className="text-[10px] text-text-muted mt-1 uppercase tracking-widest">{doc.type} • {new Date(doc.createdAt).toLocaleDateString()}</p>
                        <span className="inline-block mt-2 px-1.5 py-0.5 rounded text-[8px] font-black uppercase bg-white/5 text-text-secondary border border-white/5">
                          {doc.visibility}
                        </span>
                      </div>
                      <button 
                        onClick={() => handleDownloadDoc(doc)}
                        className="text-brand-teal hover:text-white transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12 animate-pulse">No documents registered for this vendor.</p>
              )}
            </div>
          )}

          {/* PORTAL USERS TAB */}
          {activeTab === 'portalUsers' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 space-y-6 animate-fade-in">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-black uppercase tracking-widest text-white">Invited & Active Vendor Portal Users</h3>
                <LockedButton
                  onClick={() => setIsInviteModalOpen(true)}
                  className="bg-brand-teal text-navy-950 px-4 py-2 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-brand-teal/90 transition-all flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Invite User
                </LockedButton>
              </div>

              {/* Active Users */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Active Access Accounts</h4>
                {vendor.users && vendor.users.length > 0 ? (
                  <div className="divide-y divide-white/5 bg-navy-955 rounded-xl p-4 border border-white/5">
                    {vendor.users.map((user: any) => (
                      <div key={user.id} className="py-3 flex justify-between items-center">
                        <div>
                          <p className="text-xs font-extrabold text-white flex items-center gap-2">
                            {user.name}
                            {!user.isActive && <span className="bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded text-[8px] uppercase">Disabled</span>}
                          </p>
                          <p className="text-[10px] text-slate-500">{user.email}</p>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          <div className="text-right">
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Last Login</p>
                            <p className="text-slate-300 mt-0.5">
                              {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "Never"}
                            </p>
                          </div>
                          {user.isActive && (
                            <LockedButton
                              onClick={() => handleDisableAccess(user.id)}
                              className="px-3 py-1.5 border border-red-500/20 bg-red-500/5 hover:bg-red-500/15 text-red-400 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-all"
                            >
                              Disable Access
                            </LockedButton>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted py-2">No active portal users found.</p>
                )}
              </div>

              {/* Pending Invitations */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Sent Invitations</h4>
                {invitations.length > 0 ? (
                  <div className="divide-y divide-white/5 bg-navy-955 rounded-xl p-4 border border-white/5">
                    {invitations.map((invite: any) => {
                      const isExpired = new Date(invite.expiresAt).getTime() < Date.now();
                      const isAccepted = invite.status === "ACCEPTED" || !!invite.acceptedAt;
                      
                      return (
                        <div key={invite.id} className="py-3 flex justify-between items-center text-xs">
                          <div>
                            <p className="font-bold text-white">{invite.email}</p>
                            <p className="text-[10px] text-text-muted mt-0.5">
                              Invited by {invite.invitedBy?.name || 'System'} on {new Date(invite.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={cn(
                              "px-2 py-0.5 text-[8px] font-black uppercase tracking-wider rounded",
                              isAccepted 
                                ? "bg-emerald-500/10 text-emerald-400" 
                                : isExpired 
                                ? "bg-rose-500/10 text-rose-400" 
                                : "bg-amber-500/10 text-amber-400"
                            )}>
                              {invite.status}
                            </span>
                            {!isAccepted && invite.status !== "REVOKED" && (
                              <button 
                                onClick={() => handleResendInvite(invite.id)}
                                className="text-[10px] text-brand-teal hover:underline font-black uppercase cursor-pointer"
                              >
                                Resend
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted py-2">No pending invitations.</p>
                )}
              </div>
            </div>
          )}

          {/* ACTIVITY TAB */}
          {activeTab === 'activity' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 space-y-6">
                <h3 className="text-sm font-black uppercase tracking-widest text-white border-b border-white/5 pb-3">Vendor Portal Communication Feed</h3>
                
                {/* Chat messages */}
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 divide-y divide-white/[0.03]">
                  {comments.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-8">No messages recorded in the communication log.</p>
                  ) : (
                    comments.map((comm: any) => (
                      <div key={comm.id} className="pt-4 first:pt-0 flex gap-3 items-start">
                        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-xs shrink-0 text-brand-teal">
                          {comm.user?.name ? comm.user.name[0].toUpperCase() : 'U'}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-center">
                            <p className="text-xs font-bold text-slate-200">
                              {comm.user?.name || 'System User'}
                              <span className={cn(
                                "ml-2 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded border",
                                comm.isInternal 
                                  ? "bg-rose-500/10 text-rose-400 border-rose-500/20" 
                                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              )}>
                                {comm.isInternal ? "Internal Note" : "Vendor Portal Visible"}
                              </span>
                            </p>
                            <span className="text-[10px] text-slate-500">{new Date(comm.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-slate-300 font-light leading-relaxed">{comm.content}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Message inputs */}
                <form onSubmit={handleAddComment} className="border-t border-white/5 pt-4 space-y-4">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-400 cursor-pointer">
                      <input 
                        type="radio" 
                        name="commentType" 
                        checked={commentType === 'internal'} 
                        onChange={() => setCommentType('internal')}
                        className="accent-brand-teal"
                      />
                      Internal Note (Hidden from Portal)
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-400 cursor-pointer">
                      <input 
                        type="radio" 
                        name="commentType" 
                        checked={commentType === 'vendor'} 
                        onChange={() => setCommentType('vendor')}
                        className="accent-brand-teal"
                      />
                      Vendor Portal Message (Visible to Supplier)
                    </label>
                  </div>
                  <div className="relative">
                    <input
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder={commentType === 'internal' ? "Save an internal note..." : "Send message directly to vendor portal..."}
                      className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-brand-teal/50"
                    />
                    <LockedButton
                      type="submit"
                      disabled={submittingComment || !commentInput.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-lg disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center"
                    >
                      <Send className="w-4 h-4" />
                    </LockedButton>
                  </div>
                </form>
              </div>

              {/* Timeline Sourcing Log */}
              <div className="bg-navy-900 border border-white/5 rounded-2xl p-6">
                <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 mb-6 text-white border-b border-white/5 pb-3">
                  <Activity className="w-4 h-4 text-brand-teal" />
                  Sourcing Log (Activity Timeline)
                </h3>

                {timelineEvents.length === 0 ? (
                  <p className="text-xs text-text-muted py-6 text-center">No sourcing activities logged.</p>
                ) : (
                  <div className="relative space-y-6 before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
                    {timelineEvents.map((evt) => (
                      <div key={evt.id} className="relative flex items-start gap-4">
                        <div className={cn("w-8 h-8 rounded-full border flex items-center justify-center shrink-0 z-10 relative mt-1", getIconBg(evt.type))}>
                          {getIcon(evt.type)}
                        </div>
                        <div className="flex-1 bg-navy-955 p-4 rounded-xl border border-white/5">
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-xs font-bold text-white">{evt.title}</p>
                            <span className={cn("flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border", evt.badge.color)}>
                              {evt.badge.label}
                            </span>
                          </div>
                          <p className="text-xs text-text-muted leading-relaxed">{evt.description}</p>
                          <p className="text-[9px] text-text-muted/50 mt-3 uppercase font-bold tracking-widest">{formatEventTime(evt.date)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT SIDEBAR: ACCOUNT DETAILS */}
        <div className="space-y-6">
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 mb-4 text-white">
              <Building2 className="w-4 h-4 text-brand-teal" />
              Account Context
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Primary Coordinator</p>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white">
                    {vendor.coordinator?.name ? vendor.coordinator.name.substring(0,2).toUpperCase() : 'UA'}
                  </div>
                  <span className="text-xs font-bold text-white">{vendor.coordinator?.name || 'Unassigned'}</span>
                </div>
              </div>
              <hr className="border-white/5" />
              <div>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Location</p>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-text-muted" /> {vendor.location || 'Global'}, {vendor.country || ''}
                </p>
              </div>
              <hr className="border-white/5" />
              <div>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Supplier Representative</p>
                <p className="text-xs font-bold text-slate-300">{vendor.contactName || "N/A"}</p>
                <p className="text-xs text-slate-500">{vendor.email || "No email"}</p>
                {vendor.phone && <p className="text-[10px] text-slate-600 mt-0.5">{vendor.phone}</p>}
              </div>
              <hr className="border-white/5" />
              <div>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Operational Metrics</p>
                <div className="text-xs space-y-1 text-slate-400">
                  <p><span className="text-slate-500 font-bold">Category:</span> {vendor.category || 'General'}</p>
                  <p><span className="text-slate-500 font-bold">Average Lead Time:</span> {vendor.leadTimeDays ? `${vendor.leadTimeDays} Days` : 'N/A'}</p>
                  <p><span className="text-slate-500 font-bold">Material Specialization:</span> {vendor.materialTypes && vendor.materialTypes.length > 0 ? vendor.materialTypes.join(', ') : 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ASSIGN TASK MODAL */}
      <Modal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} title="Assign Vendor Task">
        <form onSubmit={handleCreateTask} className="space-y-4 p-4">
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Task Title</label>
            <input 
              required
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-brand-teal outline-none font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Description</label>
            <textarea 
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-brand-teal outline-none font-bold resize-none"
              rows={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Priority</label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:border-brand-teal outline-none font-bold"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Task Type</label>
              <select
                value={taskForm.type}
                onChange={(e) => setTaskForm({ ...taskForm, type: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:border-brand-teal outline-none font-bold"
              >
                <option value="PRODUCTION">Production</option>
                <option value="QA">QA Request</option>
                <option value="APPROVAL">Approval Request</option>
                <option value="DOCUMENTATION">Document Request</option>
                <option value="VENDOR">Information Request</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Due Date</label>
            <input 
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-brand-teal outline-none font-bold"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsTaskModalOpen(false)}
              className="flex-1 py-3 bg-white/5 border border-white/10 text-xs text-text-muted rounded-xl font-bold uppercase cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-brand-teal text-navy-950 text-xs rounded-xl font-black uppercase cursor-pointer"
            >
              Create Task
            </button>
          </div>
        </form>
      </Modal>

      {/* UPLOAD DOCUMENT MODAL */}
      <Modal isOpen={isDocModalOpen} onClose={() => setIsDocModalOpen(false)} title="Upload Controlled Document">
        <form onSubmit={handleCreateDoc} className="space-y-4 p-4">
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Document Name</label>
            <input 
              required
              value={docForm.name}
              onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-brand-teal outline-none font-bold"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Document Type</label>
              <select
                value={docForm.type}
                onChange={(e) => setDocForm({ ...docForm, type: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:border-brand-teal outline-none font-bold"
              >
                <option value="COMPLIANCE">Compliance</option>
                <option value="SPEC_SHEET">Spec Sheet</option>
                <option value="QA_REPORT">QA Report</option>
                <option value="INVOICE">Quotation</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Visibility Layer</label>
              <select
                value={docForm.visibility}
                onChange={(e) => setDocForm({ ...docForm, visibility: e.target.value })}
                className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:border-brand-teal outline-none font-bold"
              >
                <option value="INTERNAL">Internal Only</option>
                <option value="VENDOR_VISIBLE">Vendor Portal (Visible)</option>
                <option value="CLIENT_VISIBLE">Client Portal (Visible)</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsDocModalOpen(false)}
              className="flex-1 py-3 bg-white/5 border border-white/10 text-xs text-text-muted rounded-xl font-bold uppercase cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-brand-teal text-navy-950 text-xs rounded-xl font-black uppercase cursor-pointer"
            >
              Register Document
            </button>
          </div>
        </form>
      </Modal>

      {/* INVITE VENDOR USER MODAL */}
      <Modal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)} title="Invite Supplier Contact">
        <form onSubmit={handleInviteVendor} className="space-y-4 p-4">
          <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl text-xs flex gap-2.5 leading-relaxed">
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <p>
              Vendor users do not consume paid coordinator seats. They can securely log in to <strong>vendors.textileops.com</strong> to view assigned tasks and upload compliance certificates.
            </p>
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Full Name</label>
            <input 
              required
              value={inviteForm.name}
              onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-brand-teal outline-none font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Email Address</label>
            <input 
              required
              type="email"
              value={inviteForm.email}
              onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-brand-teal outline-none font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Notes (Optional)</label>
            <textarea 
              value={inviteForm.notes}
              onChange={(e) => setInviteForm({ ...inviteForm, notes: e.target.value })}
              className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-brand-teal outline-none font-bold resize-none"
              rows={2}
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsInviteModalOpen(false)}
              className="flex-1 py-3 bg-white/5 border border-white/10 text-xs text-text-muted rounded-xl font-bold uppercase cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-brand-teal text-navy-950 text-xs rounded-xl font-black uppercase cursor-pointer"
            >
              Send Invitation
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
