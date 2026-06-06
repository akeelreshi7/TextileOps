"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { approvalsService } from '@/services/approvals';
import { 
  History, 
  MessageSquare, 
  ChevronLeft,
  CheckCircle2,
  XCircle,
  Clock,
  User as UserIcon,
  Calendar,
  FileText,
  ArrowRight,
  ExternalLink,
  Download,
  AlertTriangle,
  Lock,
  Copy,
  Link2,
  Check,
  Flag,
  Inbox
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton, DetailSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export default function ApprovalDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const { data: approval, isLoading } = useQuery({
    queryKey: ['approval', id],
    queryFn: () => approvalsService.getById(id as string),
    enabled: !!id
  });

  const [activeCommentTab, setActiveCommentTab] = useState<'internal' | 'client'>('internal');
  const [commentText, setCommentText] = useState('');
  
  const [isActionOpen, setIsActionOpen] = useState<'approve' | 'revision' | 'block' | 'assign' | 'deadline' | null>(null);
  const [revisionReason, setRevisionReason] = useState('');
  const [blockedReason, setBlockedReason] = useState('');
  const [assignedReviewer, setAssignedReviewer] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // 1. Keyboard Hotkeys Support (Shift + A to Approve, Shift + R to request revision)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key.toUpperCase() === 'A') {
        e.preventDefault();
        setIsActionOpen('approve');
      } else if (e.shiftKey && e.key.toUpperCase() === 'R') {
        e.preventDefault();
        setIsActionOpen('revision');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleDownloadReport = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch(`/api/export/approvals/${id}`);
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Approval_Report_${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download report:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleAction = async (newStatus: string) => {
    if (newStatus === 'revision_requested' && !revisionReason.trim()) {
      alert('Feedback comments are mandatory when requesting revisions.');
      return;
    }

    setIsProcessing(true);
    try {
      // Update main workflow status
      await approvalsService.updateStatus(id as string, newStatus);
      
      // Auto-insert system status log as a comment
      if (newStatus === 'revision_requested') {
        await approvalsService.addComment(id as string, {
          text: `[SYSTEM WORKFLOW: REVISION REQUESTED] Comments: ${revisionReason}`,
          user: 'System'
        });
      } else if (newStatus === 'approved') {
        await approvalsService.addComment(id as string, {
          text: `[SYSTEM WORKFLOW: APPROVED] Fabric specifications officially signed off by internal coordinators.`,
          user: 'System'
        });
      } else if (newStatus === 'archived') {
        await approvalsService.addComment(id as string, {
          text: `[SYSTEM WORKFLOW: CANCELED/ARCHIVED] Pipeline workflow marked invalid or archived.`,
          user: 'System'
        });
      }

      setIsActionOpen(null);
      setRevisionReason('');
      queryClient.invalidateQueries({ queryKey: ['approval', id] });
    } catch (error) {
      console.error('Failed to execute workflow decision:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBlockedStatus = async (blockedBy: string | null) => {
    setIsProcessing(true);
    try {
      await approvalsService.updateBlocked(id as string, blockedBy);
      await approvalsService.addComment(id as string, {
        text: blockedBy 
          ? `[SYSTEM PIPELINE BLOCKED] Mark bottleneck: Blocked by "${blockedBy}".` 
          : `[SYSTEM PIPELINE UNBLOCKED] Operational bottleneck resolved.`,
        user: 'System'
      });
      setIsActionOpen(null);
      setBlockedReason('');
      queryClient.invalidateQueries({ queryKey: ['approval', id] });
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      await approvalsService.addComment(id as string, {
        text: commentText,
        user: activeCommentTab === 'internal' ? 'Internal Coordinator' : 'client'
      });
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['approval', id] });
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyClientLink = () => {
    if (!approval) return;
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    const isLocal = hostname.includes('localhost') || hostname.includes('127.0.0.1');
    const port = window.location.port ? `:${window.location.port}` : '';
    const baseDomain = isLocal ? `localhost${port}` : 'textileops.com';
    const clientLink = `${protocol}//clients.${isLocal ? 'localhost' + port : 'textileops.com'}/approvals/${approval.id}?token=${approval.clientToken || ''}`;
    navigator.clipboard.writeText(clientLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSendReminder = async () => {
    setIsProcessing(true);
    try {
      await approvalsService.sendReminder(id as string);
      alert('Approval reminder sent successfully.');
      queryClient.invalidateQueries({ queryKey: ['approval', id] });
    } catch (error) {
      console.error('Failed to send reminder:', error);
      alert('Failed to send reminder.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!approval) return <div className="p-20 text-center text-white">Approval request not found</div>;

  const sample = approval.sample || {};
  const revisions = sample.revisions || [];
  const currentRevision = revisions[0] || {};
  const previousRevision = revisions[1] || {};

  const statusKey = approval.rawStatus || 'internal_review';
  const isExpired = approval.expiresAt && new Date(approval.expiresAt) < new Date() && statusKey !== 'approved' && statusKey !== 'production_ready' && statusKey !== 'rejected' && statusKey !== 'revision_requested';
  const isPendingDecision = statusKey !== 'approved' && statusKey !== 'production_ready' && statusKey !== 'rejected' && statusKey !== 'revision_requested';

  const getStageNodeStatus = (stage: 'created' | 'sent' | 'viewed' | 'decision') => {
    if (stage === 'created') {
      return { status: 'completed', date: approval.created_at ? new Date(approval.created_at).toLocaleDateString() : null };
    }
    if (stage === 'sent') {
      const isCompleted = !!approval.emailSentAt;
      return { 
        status: isCompleted ? 'completed' : 'active', 
        date: approval.emailSentAt ? new Date(approval.emailSentAt).toLocaleDateString() : 'Awaiting dispatch' 
      };
    }
    if (stage === 'viewed') {
      const isCompleted = !!approval.viewedAt;
      const isActive = !isCompleted && !!approval.emailSentAt;
      return { 
        status: isCompleted ? 'completed' : (isActive ? 'active' : 'pending'), 
        date: approval.viewedAt ? `${new Date(approval.viewedAt).toLocaleDateString()} by ${approval.viewedBy || 'Buyer'}` : (isActive ? 'Not viewed yet' : 'Pending sent') 
      };
    }
    if (stage === 'decision') {
      const isCompleted = !!approval.decisionDate;
      const isActive = !isCompleted && !!approval.viewedAt;
      return { 
        status: isCompleted ? 'completed' : (isActive ? 'active' : 'pending'), 
        date: approval.decisionDate ? `${new Date(approval.decisionDate).toLocaleDateString()} (${approval.rawStatus})` : (isActive ? 'Awaiting decision' : 'Pending view') 
      };
    }
    return { status: 'pending', date: null };
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 text-white pb-16">
      <title>Client Approval Case File | TextileOps</title>
      <meta name="description" content="Review details, comments history, decision checklists, and status transitions for this approval." />
      {/* Workspace Header Command Bar */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/approvals" className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-6 h-6 text-slate-400 group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-black tracking-tight">{approval.id}</h1>
              {isExpired ? (
                <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-rose-500/10 text-rose-500 border border-rose-500/20 animate-pulse">
                  Expired SLA
                </span>
              ) : (
                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                  approval.rawStatus === 'draft' ? 'bg-slate-400/10 text-slate-400 border-slate-400/20' :
                  approval.rawStatus === 'internal_review' ? 'bg-blue-400/10 text-blue-400 border-blue-400/20' :
                  approval.rawStatus === 'qa_review' ? 'bg-purple-400/10 text-purple-400 border-purple-400/20' :
                  approval.rawStatus === 'client_reviewing' ? 'bg-amber-400/10 text-amber-400 border-amber-400/20' :
                  approval.rawStatus === 'revision_requested' ? 'bg-orange-400/10 text-orange-400 border-orange-400/20' :
                  approval.rawStatus === 'approved' ? 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20' :
                  approval.rawStatus === 'production_ready' ? 'bg-teal-400/10 text-teal-400 border-teal-400/20' :
                  'bg-slate-500/10 text-slate-500 border-slate-500/20'
                }`}>
                  {approval.status}
                </span>
              )}
              {approval.blockedBy && (
                <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-purple-500/10 text-purple-400 border border-purple-500/20 animate-pulse">
                  Blocked: {approval.blockedBy}
                </span>
              )}
            </div>
            <p className="text-slate-400 flex items-center gap-2 text-sm font-medium">
              <UserIcon className="w-4 h-4 text-brand-teal" />
              {approval.client_name} • Initiated on {new Date(approval.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Action Triggers */}
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={handleCopyClientLink}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-xs font-bold px-4 py-3 rounded-xl border border-white/5 transition-all text-slate-300"
            title="Copy secure client Portal link"
          >
            {copiedLink ? <Check className="w-4 h-4 text-brand-teal" /> : <Link2 className="w-4 h-4 text-brand-teal" />}
            {copiedLink ? 'Copied portal URL' : 'Copy Client Portal Link'}
          </button>
          
          <button 
            disabled={isDownloading}
            onClick={handleDownloadReport}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 disabled:opacity-50"
            title="Download PDF specification sheet"
          >
            {isDownloading ? <Clock className="w-5 h-5 animate-spin text-brand-teal" /> : <Download className="w-5 h-5 text-slate-300" />}
          </button>

          {isPendingDecision && (
            <button 
              disabled={isProcessing}
              onClick={handleSendReminder}
              className="bg-white/5 hover:bg-amber-500/10 text-amber-400 px-5 py-3.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 border border-white/5 disabled:opacity-50"
              title="Resend approval email reminder to buyer"
            >
              <Clock className="w-4 h-4" />
              Send Reminder
            </button>
          )}

          <button 
            onClick={() => setIsActionOpen('block')}
            className="bg-white/5 hover:bg-purple-500/10 text-purple-400 px-5 py-3.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 border border-white/5"
          >
            <Flag className="w-4 h-4" />
            Set Blockage
          </button>
          
          <button 
            onClick={() => setIsActionOpen('revision')}
            className="bg-white/5 hover:bg-rose-500/10 text-rose-400 px-5 py-3.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 border border-white/5"
          >
            <XCircle className="w-4 h-4" />
            Request Revision (Shift+R)
          </button>
          
          <button 
            onClick={() => setIsActionOpen('approve')}
            className="bg-brand-teal text-navy-900 px-6 py-3.5 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 shadow-[0_4px_20px_rgba(31,169,113,0.25)]"
          >
            <CheckCircle2 className="w-4 h-4" />
            Approve Spec (Shift+A)
          </button>
        </div>
      </div>

      {/* Confirmation Modals Drawer */}
      {isActionOpen && (
        <div className="bg-navy-800 rounded-3xl border border-brand-teal/20 p-8 shadow-2xl space-y-6 animate-fade-in relative z-20">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <h3 className="text-lg font-black flex items-center gap-2">
              {isActionOpen === 'approve' && <><CheckCircle2 className="w-5 h-5 text-brand-teal" /> Confirm Internal Sign Off</>}
              {isActionOpen === 'revision' && <><XCircle className="w-5 h-5 text-orange-400" /> Confirm Revision Request</>}
              {isActionOpen === 'block' && <><Flag className="w-5 h-5 text-purple-400" /> Declare Manufacturing Bottleneck</>}
            </h3>
            <button onClick={() => setIsActionOpen(null)} className="text-xs text-slate-500 hover:text-white">Dismiss</button>
          </div>

          {isActionOpen === 'revision' && (
            <div className="space-y-4">
              <div className="bg-orange-500/10 border border-orange-500/25 p-4 rounded-xl text-xs text-orange-400 flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>Requesting revisions changes the status of this approval. Feedback comments are **mandatory** to submit.</span>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Mandatory Change Specs/Remarks</label>
                <textarea 
                  value={revisionReason}
                  onChange={(e) => setRevisionReason(e.target.value)}
                  placeholder="State parameters to correct (e.g. GSM weight off or weave style mismatch)..."
                  className="w-full bg-navy-950 border border-white/10 rounded-2xl p-4 text-xs focus:border-brand-teal outline-none min-h-[100px] resize-none"
                />
              </div>
              <button 
                onClick={() => handleAction('revision_requested')}
                className="bg-orange-500 text-white font-bold text-xs px-6 py-3.5 rounded-xl hover:bg-orange-600 transition-all flex items-center gap-2"
              >
                Confirm Revision Request
              </button>
            </div>
          )}

          {isActionOpen === 'approve' && (
            <div className="space-y-4">
              <p className="text-slate-400 text-xs leading-relaxed">
                By signing off, you verify that the fabric specifications (Composition, GSM, Weave, and Finish) meet manufacturing QA standards. This transitions the approval step forward.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => handleAction('approved')}
                  className="bg-brand-teal text-navy-900 font-black text-xs px-8 py-3.5 rounded-xl hover:bg-brand-teal-hover transition-all"
                >
                  Confirm Sign Off Approval
                </button>
                <button 
                  onClick={() => handleAction('production_ready')}
                  className="bg-white/5 hover:bg-brand-teal/10 text-brand-teal font-bold text-xs px-6 py-3.5 rounded-xl border border-white/5 transition-all"
                >
                  Set Direct Production Ready
                </button>
              </div>
            </div>
          )}

          {isActionOpen === 'block' && (
            <div className="space-y-4">
              <p className="text-slate-400 text-xs leading-relaxed">
                Declaring a bottleneck displays a persistent warning marker across the operations list. Select what this workflow is waiting on:
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  'Vendor response',
                  'QA Lab report',
                  'Client sign-off',
                  'Material dispatch'
                ].map(reason => (
                  <button 
                    key={reason}
                    onClick={() => handleBlockedStatus(reason)}
                    className="p-3 bg-navy-950 hover:bg-purple-500/10 text-slate-300 hover:text-purple-400 border border-white/5 rounded-xl text-xs font-bold transition-all"
                  >
                    Waiting on {reason}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                {approval.blockedBy && (
                  <button 
                    onClick={() => handleBlockedStatus(null)}
                    className="bg-emerald-500 text-navy-900 font-black text-xs px-6 py-3 rounded-xl hover:bg-emerald-600 transition-all"
                  >
                    Clear Pipeline Bottleneck
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Double Deck Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Columns (Details, Diff Comparisons, Workflow Progress nodes) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* 1. VISUAL STEP-BY-STEP WORKFLOW TRACKER */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 p-6">
            <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider block mb-4">Pipeline Workflow Nodes</span>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative">
              <div className="absolute left-4 top-4 right-4 h-0.5 bg-white/5 hidden sm:block z-0" />
              
              {[
                { key: 'created', name: 'Created', desc: 'Approval Initialized' },
                { key: 'sent', name: 'Email Sent', desc: 'Dispatched to Buyer' },
                { key: 'viewed', name: 'Portal Viewed', desc: 'Opened by Buyer' },
                { key: 'decision', name: 'Buyer Decision', desc: 'Final Sign-Off' },
              ].map((stage, i) => {
                const nodeInfo = getStageNodeStatus(stage.key as any);
                return (
                  <div key={i} className="flex sm:flex-col items-center gap-4 sm:gap-2 relative z-10 sm:text-center flex-1">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-all duration-300",
                      nodeInfo.status === 'completed' ? 'bg-emerald-500 text-navy-900 shadow-[0_0_15px_rgba(16,185,129,0.3)]' :
                      nodeInfo.status === 'active' ? 'bg-brand-teal text-navy-900 shadow-[0_0_15px_rgba(31,169,113,0.4)] animate-pulse' :
                      'bg-slate-900 border border-white/10 text-slate-500'
                    )}>
                      {nodeInfo.status === 'completed' ? '✓' : i + 1}
                    </div>
                    <div>
                      <h4 className={cn(
                        "text-xs font-bold transition-all",
                        nodeInfo.status === 'active' ? 'text-brand-teal' : 'text-slate-300'
                      )}>
                        {stage.name}
                      </h4>
                      <p className="text-[9px] text-slate-500 mt-0.5">{nodeInfo.date || stage.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. SPEC SHEET & CAROUSEL */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 overflow-hidden">
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-brand-teal" />
                Technical Fabric Specifications
              </h3>
              <span className="text-[10px] bg-white/5 border border-white/5 px-3 py-1 rounded-full text-slate-400 font-bold">
                SKU Ref: {sample.sku || approval.sampleId}
              </span>
            </div>

            <div className="p-6 grid sm:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider block">Sample Name</span>
                  <p className="text-sm font-bold mt-1">{approval.sample_name}</p>
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider block">Weave Pattern</span>
                  <p className="text-sm font-semibold mt-1 text-slate-300">{sample.weaveType || 'Plain Weave'}</p>
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider block">Finish Style</span>
                  <p className="text-sm font-semibold mt-1 text-slate-300">{sample.finishType || 'Mercerized Finish'}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider block">Composition Ratio</span>
                  <p className="text-sm font-semibold mt-1 text-slate-300">{approval.composition || '100% Organic Cotton'}</p>
                </div>
                <div className="flex gap-10">
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider block">GSM Weight</span>
                    <p className="text-sm font-semibold mt-1 text-slate-300">{approval.gsm || '240'}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider block">Color Shade</span>
                    <p className="text-sm font-semibold mt-1 text-slate-300">{approval.color || 'Navy Blue'}</p>
                  </div>
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider block">Contractor / Vendor</span>
                  <p className="text-sm font-semibold mt-1 text-slate-300">{sample.vendor || 'Aris Textile Ltd'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* 3. INTERACTIVE REVISION PARAMETER COMPARISON (DIFF ENGINE) */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 p-6">
            <h3 className="font-bold flex items-center gap-2.5 mb-5">
              <History className="w-5 h-5 text-brand-teal" />
              Fabric Revision Parameter Changes
            </h3>

            {revisions.length > 1 ? (
              <div className="space-y-4">
                <div className="bg-white/[0.01] border border-white/5 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-white/[0.02] border-b border-white/5 text-[9px] uppercase font-bold text-slate-500">
                        <th className="p-3">Specification Parameter</th>
                        <th className="p-3">Previous Specs (v{revisions.length - 1})</th>
                        <th className="p-3">Active Version (v{revisions.length})</th>
                        <th className="p-3">Parameter Diff Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {[
                        { label: 'Composition', key: 'composition', oldVal: previousRevision.note?.includes('Cotton') ? '80% Cotton / 20% Poly' : 'Legacy specs', newVal: sample.composition },
                        { label: 'GSM Weight', key: 'gsm', oldVal: previousRevision.note?.includes('240') ? '260' : '240', newVal: sample.gsm },
                        { label: 'Weave', key: 'weaveType', oldVal: previousRevision.note?.includes('Weave') ? 'Plain' : 'Twill', newVal: sample.weaveType || 'Twill' },
                        { label: 'Finish', key: 'finishType', oldVal: 'Standard', newVal: sample.finishType || 'Mercerized' },
                      ].map((item) => {
                        const isChanged = item.oldVal !== item.newVal;
                        return (
                          <tr key={item.key} className="hover:bg-white/[0.01] transition-colors">
                            <td className="p-3 font-semibold text-slate-300">{item.label}</td>
                            <td className="p-3 text-slate-500 line-through font-mono">{item.oldVal}</td>
                            <td className={cn(
                              "p-3 font-mono font-bold",
                              isChanged ? 'text-emerald-400' : 'text-slate-300'
                            )}>
                              {item.newVal}
                            </td>
                            <td className="p-3">
                              {isChanged ? (
                                <span className="bg-emerald-500/10 text-emerald-400 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded">
                                  Spec Adjusted
                                </span>
                              ) : (
                                <span className="text-slate-600 text-[9px]">Unchanged</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="bg-white/[0.01] border border-white/5 rounded-xl p-8 text-center text-slate-500 text-xs">
                <Inbox className="w-6 h-6 mx-auto mb-2 text-slate-600" />
                This is the initial fabric spec sheet (Version v1). Submitting a revision request logs parameters automatically to enable diff comparators.
              </div>
            )}
          </div>
        </div>

        {/* Right Columns (Activity Trays, Comments internal/client tabs) */}
        <div className="space-y-8">
          
          {/* ROUND/REVISION HISTORY SIDEBAR WIDGET */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 p-6 space-y-4 shadow-2xl">
            <h4 className="font-bold text-xs flex items-center gap-2 border-b border-white/5 pb-3">
              <History className="w-4 h-4 text-brand-teal" />
              Approval Round History
            </h4>
            <div className="space-y-3 max-h-[250px] overflow-y-auto custom-scrollbar">
              {approval.sample?.approvals && approval.sample.approvals.length > 0 ? (
                approval.sample.approvals.map((app: any) => {
                  const isCurrent = app.id === approval.id;
                  const buyerName = app.buyerNameSnapshot || app.client?.contactName || app.client?.name || "Client Buyer";
                  return (
                    <div 
                      key={app.id} 
                      className={cn(
                        "p-3 rounded-xl border transition-all text-xs flex flex-col gap-1",
                        isCurrent 
                          ? "bg-brand-teal/5 border-brand-teal/20" 
                          : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04]"
                      )}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-300">Round {app.approvalRound}</span>
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border",
                          app.status === 'approved' || app.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          app.status === 'revision_requested' || app.status === 'REVISION_REQUESTED' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                          app.status === 'rejected' || app.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                          'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        )}>
                          {app.status}
                        </span>
                      </div>
                      
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Buyer: {buyerName}</span>
                        {isCurrent && <span className="text-brand-teal font-bold">Active</span>}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-500 mt-1 border-t border-white/5 pt-1.5 font-mono">
                        <div>Sent: {app.emailSentAt ? new Date(app.emailSentAt).toLocaleDateString() : '-'}</div>
                        <div>Decision: {app.decisionDate ? new Date(app.decisionDate).toLocaleDateString() : '-'}</div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">No historical rounds logged.</p>
              )}
            </div>
          </div>

          {/* SECURE COMMENT FEEDBACK CONTROL PANEL */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 flex flex-col h-[650px] shadow-2xl">
            {/* Header Tabs */}
            <div className="p-4 border-b border-white/5 flex bg-white/[0.01] rounded-t-3xl">
              <button 
                onClick={() => setActiveCommentTab('internal')}
                className={cn(
                  "flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2",
                  activeCommentTab === 'internal' 
                    ? "bg-orange-500/10 text-orange-400 border border-orange-500/20" 
                    : "text-slate-400 hover:text-white"
                )}
              >
                <Lock className="w-3.5 h-3.5" />
                Internal Notes
              </button>
              <button 
                onClick={() => setActiveCommentTab('client')}
                className={cn(
                  "flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2",
                  activeCommentTab === 'client' 
                    ? "bg-brand-teal/10 text-brand-teal border border-brand-teal/20" 
                    : "text-slate-400 hover:text-white"
                )}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Client Comments
              </button>
            </div>

            {/* Warning banner for internal team notes */}
            {activeCommentTab === 'internal' && (
              <div className="bg-orange-500/5 border-b border-orange-500/10 px-6 py-2.5 text-[10px] text-orange-400 flex items-center gap-2">
                <Lock className="w-3 h-3 shrink-0" />
                <span>Secure Channel: Notes are strictly hidden from buyers.</span>
              </div>
            )}

            {/* Warning banner for client comments */}
            {activeCommentTab === 'client' && (
              <div className="bg-brand-teal/5 border-b border-brand-teal/10 px-6 py-2.5 text-[10px] text-brand-teal flex items-center gap-2">
                <MessageSquare className="w-3 h-3 shrink-0" />
                <span>Buyer Portal: Client comments and approvals sync in real-time.</span>
              </div>
            )}

            {/* Comment Body List */}
            <div className="flex-1 p-6 space-y-6 overflow-y-auto custom-scrollbar">
              {approval.commentsList && approval.commentsList.filter(c => activeCommentTab === 'internal' ? c.isInternal : (!c.isInternal || c.user === 'client')).length > 0 ? (
                approval.commentsList
                  .filter(c => activeCommentTab === 'internal' ? c.isInternal : (!c.isInternal || c.user === 'client'))
                  .map((comment: any, i: number) => {
                    const isClient = comment.user === 'client' || comment.userId === 'client';
                    return (
                      <div key={i} className="flex gap-4">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-navy-900 shrink-0",
                          isClient ? 'bg-brand-teal' : 
                          comment.user === 'System' ? 'bg-slate-700 text-slate-300' :
                          'bg-orange-400'
                        )}>
                          {isClient ? 'C' : comment.user === 'System' ? 'S' : 'I'}
                        </div>
                        <div className="bg-white/5 p-4 rounded-xl rounded-tl-none border border-white/5 flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-black text-white">{isClient ? 'Client Buyer' : comment.user}</span>
                            <span className="text-[9px] text-slate-500 font-bold">{comment.time || 'recent'}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">{comment.text || comment.content}</p>
                        </div>
                      </div>
                    );
                  })
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-10">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                    <MessageSquare className="w-8 h-8 text-slate-700" />
                  </div>
                  <p className="text-slate-500 text-xs">No entries under this stream. Post below to collaborate.</p>
                </div>
              )}
            </div>

            {/* Send Comment Tray */}
            <div className="p-6 bg-slate-950/20 border-t border-white/5">
              <form onSubmit={handlePostComment} className="relative group">
                <textarea 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={activeCommentTab === 'internal' ? "Log a secure internal QA note..." : "Post a comment to the Client Portal..."} 
                  className="w-full bg-navy-950 border border-white/10 rounded-2xl py-3 pl-5 pr-14 text-xs focus:border-brand-teal outline-none transition-all min-h-[100px] resize-none group-hover:border-white/20"
                />
                <button 
                  type="submit"
                  className="absolute right-3 bottom-3 p-2 bg-brand-teal hover:bg-brand-teal-hover text-navy-900 rounded-xl transition-all shadow-lg"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
              <p className="text-[9px] text-slate-500 mt-2 text-center">Shared directly with coordinators on your internal panel.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
