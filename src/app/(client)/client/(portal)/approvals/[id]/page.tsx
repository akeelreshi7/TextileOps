"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { approvalsService } from '@/services/approvals';
import { 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  Download, 
  AlertTriangle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Send
} from 'lucide-react';
import Link from 'next/link';
import { DetailSkeleton } from '@/components/ui/skeleton';

export default function ClientApprovalPortal() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const queryClient = useQueryClient();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [isActionOpen, setIsActionOpen] = useState<'approve' | 'revision' | null>(null);
  const [revisionReason, setRevisionReason] = useState('');
  const [actionError, setActionError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const { data: approval, isLoading, error } = useQuery({
    queryKey: ['client-approval', id],
    queryFn: () => approvalsService.getById(id as string),
    enabled: !!id,
  });

  // Register page view on load (viewed detection)
  useEffect(() => {
    if (id && approval && !approval.viewedAt && (approval.rawStatus === 'client_reviewing' || approval.rawStatus === 'internal_review')) {
      const markViewed = async () => {
        try {
          await fetch(`/api/approvals/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'viewed' })
          });
          queryClient.invalidateQueries({ queryKey: ['client-approval', id] });
        } catch (err) {
          console.error("Failed to mark approval as viewed:", err);
        }
      };
      markViewed();
    }
  }, [id, approval, queryClient]);

  // Client has access if the API returned the approval successfully (role checks are enforced in the API)
  const hasAccess = !!approval;
  
  const isClosed = approval && (
    approval.rawStatus === 'approved' || 
    approval.rawStatus === 'revision_requested' || 
    approval.rawStatus === 'production_ready' || 
    approval.rawStatus === 'archived'
  );

  const handleDownloadSpec = async () => {
    setIsDownloading(true);
    try {
      const res = await fetch(`/api/export/approvals/${id}`);
      if (!res.ok) throw new Error("PDF generation failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Spec_Sheet_${approval?.sample_name || id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleAction = async (decision: 'Approved' | 'revision_requested') => {
    if (decision === 'revision_requested' && !revisionReason.trim()) {
      setActionError('Feedback comments are required when requesting revisions.');
      return;
    }

    setIsSubmitting(true);
    setActionError('');
    try {
      // 1. Submit decision status
      await approvalsService.updateStatus(id as string, decision);

      // 2. Submit mandatory decision comments if requesting revisions
      if (decision === 'revision_requested') {
        await approvalsService.addComment(id as string, {
          text: `[CLIENT DECISION: REVISION REQUESTED] Reason: ${revisionReason}`,
          user: 'client'
        });
      } else {
        await approvalsService.addComment(id as string, {
          text: `[CLIENT DECISION: APPROVED] Specifications signed off by buyer.`,
          user: 'client'
        });
      }

      setIsActionOpen(null);
      setRevisionReason('');
      queryClient.invalidateQueries({ queryKey: ['client-approval', id] });
    } catch (err) {
      setActionError('Failed to dispatch client decision. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      await approvalsService.addComment(id as string, {
        text: commentText,
        user: 'client'
      });
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['client-approval', id] });
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-navy-900">
        <title>Client Sign-Off Portal | TextileOps</title>
        <meta name="description" content="Secure external portal for client buyers to review specifications, submit change feedback, or sign off approvals." />
        <DetailSkeleton />
      </div>
    );
  }

  if (error || !approval || !hasAccess) {
    return (
      <div className="min-h-screen bg-navy-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mb-5 border border-rose-500/20">
          <ShieldAlert className="w-8 h-8 text-rose-400" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Access Denied or Not Found</h1>
        <p className="text-slate-400 text-sm max-w-sm leading-relaxed mb-6">
          {error ? `API Error: ${error.message}. You might need to sign in again.` : !approval ? "This approval was not found in the database. It may have been deleted or belongs to a different workspace." : "You do not have permission to view this approval."}
        </p>
        <div className="text-[10px] text-slate-600 font-mono">CODE: CLIENT_TOKEN_INVALID</div>
      </div>
    );
  }

  const sampleImages = approval.sample?.images || ['/placeholder.jpg'];
  const spec = approval.sample || {};

  return (
    <div className="min-h-screen bg-navy-900 text-white flex flex-col antialiased">
      {/* Top Banner Minimal Nav */}
      <header className="bg-navy-800 border-b border-white/5 py-4 px-6 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-teal flex items-center justify-center text-slate-900 font-black text-sm">
              TO
            </div>
            <div>
              <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider">Client Sign-Off Portal</span>
              <h2 className="text-xs font-bold -mt-0.5 text-slate-300">{approval.client_name}</h2>
            </div>
          </div>
          <button 
            onClick={handleDownloadSpec}
            disabled={isDownloading}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg text-xs font-bold transition-all border border-white/5 disabled:opacity-50"
          >
            {isDownloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5 text-brand-teal" />}
            Download PDF
          </button>
        </div>
      </header>

      {/* Main Responsive Grid */}
      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 flex-1 grid lg:grid-cols-2 gap-8 items-start">
        
        {/* Left Column: Visual Fabric Card */}
        <div className="space-y-6">
          <div className="bg-navy-800 rounded-2xl border border-white/5 overflow-hidden">
            {/* Spec Image Slider */}
            <div className="relative aspect-video sm:aspect-square bg-slate-950 flex items-center justify-center overflow-hidden">
              <img 
                src={sampleImages[activeImageIndex]} 
                alt={approval.sample_name} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600&auto=format&fit=crop';
                }}
              />
              {sampleImages.length > 1 && (
                <>
                  <button 
                    onClick={() => setActiveImageIndex(prev => prev === 0 ? sampleImages.length - 1 : prev - 1)}
                    className="absolute left-3 p-2 bg-black/40 hover:bg-black/60 rounded-full transition-all text-white"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setActiveImageIndex(prev => prev === sampleImages.length - 1 ? 0 : prev + 1)}
                    className="absolute right-3 p-2 bg-black/40 hover:bg-black/60 rounded-full transition-all text-white"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Spec Summary Details */}
            <div className="p-6 space-y-6">
              <div>
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Fabric Reference SKU</span>
                <h1 className="text-xl font-bold mt-0.5 text-white">{spec.sku || approval.id}</h1>
                <p className="text-sm font-medium text-brand-teal">{approval.sample_name}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-white/[0.01] p-4 rounded-xl border border-white/5">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500">Composition</span>
                  <p className="text-xs font-bold mt-0.5">{spec.composition || '100% Cotton'}</p>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500">Weight (GSM)</span>
                  <p className="text-xs font-bold mt-0.5">{spec.gsm || '220'} gsm</p>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500">Weave Style</span>
                  <p className="text-xs font-bold mt-0.5">{spec.weaveType || 'Twill'}</p>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500">Finish Treatment</span>
                  <p className="text-xs font-bold mt-0.5">{spec.finishType || 'Brushed'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Portal Feedback & CTAs */}
        <div className="space-y-6">
          {/* Action Card */}
          {isClosed ? (
            <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-4">
              <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider block mb-1">Workflow Status</span>
              <div className="flex items-center gap-3 bg-white/[0.01] p-4 rounded-xl border border-white/5">
                {approval.rawStatus === 'approved' || approval.rawStatus === 'production_ready' ? (
                  <>
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Approved & Signed Off</h4>
                      <p className="text-xs text-slate-400 mt-0.5">This fabric specification sheet is locked and approved for production.</p>
                    </div>
                  </>
                ) : approval.rawStatus === 'revision_requested' ? (
                  <>
                    <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400 border border-orange-500/20 shrink-0">
                      <XCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Revision Requested</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Feedback has been submitted. Awaiting updated specifications from coordinator.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 border border-white/5 shrink-0">
                      <XCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Archived / Cancelled</h4>
                      <p className="text-xs text-slate-400 mt-0.5">This approval request has been cancelled or archived.</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-5">
              <div>
                <span className="text-[10px] uppercase font-black text-brand-teal tracking-wider block mb-1">DECISION REQUIRED</span>
                <h3 className="text-sm font-bold">Please review and sign off the fabric specifications below.</h3>
              </div>

              {/* CTAs */}
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setIsActionOpen('revision')}
                  className="flex items-center justify-center gap-2 bg-white/5 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/25 px-4 py-3.5 rounded-xl text-xs font-bold transition-all border border-white/5"
                >
                  <XCircle className="w-4 h-4" />
                  Request Changes
                </button>
                <button 
                  onClick={() => setIsActionOpen('approve')}
                  className="flex items-center justify-center gap-2 bg-brand-teal hover:bg-brand-teal-hover text-navy-900 px-4 py-3.5 rounded-xl text-xs font-black transition-all shadow-[0_4px_15px_rgba(31,169,113,0.25)]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve Spec
                </button>
              </div>
            </div>
          )}

          {/* Decision Feedback Modal Drawer */}
          {isActionOpen && (
            <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-4 animate-fade-in">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <h4 className="font-bold flex items-center gap-2 text-sm">
                  {isActionOpen === 'approve' ? (
                    <><CheckCircle2 className="w-4 h-4 text-brand-teal" /> Sign Off Approval</>
                  ) : (
                    <><XCircle className="w-4 h-4 text-rose-400" /> Request Revision Specs</>
                  )}
                </h4>
                <button onClick={() => setIsActionOpen(null)} className="text-xs text-slate-500 hover:text-white">Cancel</button>
              </div>

              {actionError && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3 rounded-lg flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {actionError}
                </div>
              )}

              {isActionOpen === 'revision' ? (
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Mandatory Change Specifications</label>
                  <textarea 
                    value={revisionReason}
                    onChange={(e) => setRevisionReason(e.target.value)}
                    placeholder="State what needs to be changed (e.g. adjust weave density or color shade)..." 
                    className="w-full bg-navy-950 border border-white/10 rounded-xl py-3 px-4 text-xs focus:border-brand-teal outline-none min-h-[100px] resize-none"
                  />
                </div>
              ) : (
                <p className="text-slate-400 text-xs leading-relaxed">
                  By clicking approve, you verify that the fabric GSM, composition, and physical spec parameters meet your requirements for bulk manufacture.
                </p>
              )}

              <button 
                onClick={() => handleAction(isActionOpen === 'approve' ? 'Approved' : 'revision_requested')}
                disabled={isSubmitting}
                className="w-full bg-brand-teal text-navy-900 py-3 rounded-xl font-bold text-xs hover:bg-brand-teal-hover transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm Submission
              </button>
            </div>
          )}

          {/* Client Feedback Chat Deck */}
          <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-4">
            <h4 className="font-bold text-xs flex items-center gap-2 border-b border-white/5 pb-3">
              <MessageSquare className="w-4 h-4 text-brand-teal" />
              Portal Feedback & Chat
            </h4>

            {/* Chat List (Public Comments Only) */}
            <div className="space-y-4 max-h-[250px] overflow-y-auto custom-scrollbar">
              {approval.commentsList && approval.commentsList.filter(c => c.user === 'client' || !c.isInternal).length > 0 ? (
                approval.commentsList
                  .filter(c => c.user === 'client' || !c.isInternal)
                  .map((comment: any, i: number) => {
                    const isClient = comment.user === 'client' || comment.userId === 'client';
                    return (
                      <div key={i} className="flex gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-navy-900 shrink-0 ${
                          isClient ? 'bg-brand-teal' : 'bg-slate-500'
                        }`}>
                          {isClient ? 'C' : 'S'}
                        </div>
                        <div className="bg-white/5 p-3.5 rounded-xl rounded-tl-none border border-white/5 flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold">{isClient ? 'You (Client)' : 'Coordinator'}</span>
                            <span className="text-[9px] text-slate-500">{comment.time || 'recent'}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">{comment.text || comment.content}</p>
                        </div>
                      </div>
                    );
                  })
              ) : (
                <p className="text-xs text-slate-500 text-center py-6">No shared communication logs yet. Post a feedback comment below.</p>
              )}
            </div>

            {/* Post comment block */}
            <form onSubmit={handlePostComment} className="flex gap-2">
              <input 
                type="text" 
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Type dynamic change requests..." 
                className="flex-1 bg-navy-950 border border-white/10 rounded-xl px-4 py-3 text-xs focus:border-brand-teal outline-none"
              />
              <button type="submit" className="p-3 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-xl transition-all">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
