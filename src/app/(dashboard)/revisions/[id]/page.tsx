"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  GitBranch, 
  ArrowLeftRight, 
  CheckCircle2, 
  Clock, 
  Layers, 
  User as UserIcon, 
  Calendar, 
  RotateCcw, 
  Lock, 
  Check, 
  FileText, 
  AlertTriangle,
  ChevronLeft,
  MessageSquare,
  Sparkles,
  Download,
  Send,
  Eye,
  Trash
} from 'lucide-react';
import { revisionsService } from '@/services/revisions';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { DetailSkeleton } from '@/components/ui/skeleton';

export default function RevisionDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');
  const [isInternalComment, setIsInternalComment] = useState(true);

  // Keyboard shortcut handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      if (e.shiftKey && e.key === 'A') {
        e.preventDefault();
        approveMutation.mutate();
      }
      if (e.shiftKey && e.key === 'L') {
        e.preventDefault();
        lockMutation.mutate();
      }
      if (e.shiftKey && e.key === 'R') {
        e.preventDefault();
        restoreMutation.mutate();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [id]);

  // 1. Fetch current revision details
  const { data: revision, isLoading } = useQuery({
    queryKey: ['revision', id],
    queryFn: () => revisionsService.getById(id as string),
    enabled: !!id,
  });

  // 2. Fetch all other revisions for the parent sample (to render timeline & extract previous diff specs)
  const sampleId = revision?.sampleId;
  const { data: siblingRevisions = [] } = useQuery({
    queryKey: ['revisions', 'sample', sampleId],
    queryFn: () => revisionsService.getAll({ sampleId }),
    enabled: !!sampleId,
  });

  // Extract the immediately preceding revision (to generate precise diff comparison values)
  const sortedSiblings = [...siblingRevisions].sort((a, b) => a.versionNumber - b.versionNumber);
  const currentIdx = sortedSiblings.findIndex(r => r.id === id);
  const prevRevision = currentIdx > 0 ? sortedSiblings[currentIdx - 1] : null;

  // 3. Mutations
  const approveMutation = useMutation({
    mutationFn: () => revisionsService.approve(id as string),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revision', id] });
      queryClient.invalidateQueries({ queryKey: ['revisions'] });
    },
  });

  const lockMutation = useMutation({
    mutationFn: () => revisionsService.lock(id as string),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revision', id] });
      queryClient.invalidateQueries({ queryKey: ['revisions'] });
    },
  });

  const restoreMutation = useMutation({
    mutationFn: () => revisionsService.restore(id as string),
    onSuccess: (newRev: any) => {
      queryClient.invalidateQueries({ queryKey: ['revisions'] });
      router.push(`/revisions/${newRev.id}`);
    },
  });

  const commentMutation = useMutation({
    mutationFn: (text: string) => revisionsService.addComment(id as string, text, isInternalComment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revision', id] });
      setCommentText('');
    },
  });

  if (isLoading || !revision) {
    return <DetailSkeleton />;
  }

  // Diff analyzer logic
  const renderDiffRow = (field: string, label: string) => {
    const prevVal = prevRevision ? (prevRevision as any)[field] : null;
    const currVal = (revision as any)[field];
    
    const isAdded = !prevVal && currVal;
    const isRemoved = prevVal && !currVal;
    const isModified = prevVal && currVal && prevVal !== currVal;
    const isUnchanged = prevVal === currVal;

    let cellColor = 'text-text-muted';
    let prevText = prevVal || '—';
    let currText = currVal || '—';

    if (isAdded) cellColor = 'text-emerald-400 font-bold bg-emerald-500/5';
    if (isRemoved) cellColor = 'text-rose-400 line-through bg-rose-500/5';
    if (isModified) cellColor = 'text-amber-400 font-bold bg-amber-500/5';

    return (
      <tr key={field} className={cn("border-b border-white/5", cellColor)}>
        <title>Specification Comparison Diff | TextileOps</title>
        <meta name="description" content="Investigate spec sheet modifications, compare version differences side-by-side, and lock revisions." />
        <td className="py-4 px-6 font-semibold text-white">{label}</td>
        <td className="py-4 px-6 text-text-muted">{prevText}</td>
        <td className="py-4 px-6">{currText}</td>
        <td className="py-4 px-6 text-xs">
          {isAdded && <span className="bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Added</span>}
          {isRemoved && <span className="bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">Removed</span>}
          {isModified && <span className="bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Modified</span>}
          {isUnchanged && <span className="text-[10px] text-text-muted uppercase tracking-wider">Unchanged</span>}
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      
      {/* TOP NAVIGATION HEADER */}
      <div className="flex items-center gap-4">
        <Link
          href="/revisions"
          className="p-2 bg-navy-900 border border-white/5 hover:bg-white/5 rounded-xl text-text-muted hover:text-white transition-all shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black text-white">v{revision.versionNumber} Spec Revision</span>
            <span className={cn(
              "text-[10px] font-black tracking-widest uppercase px-3 py-1 rounded-full border",
              revision.revisionType === 'CLIENT' && 'bg-blue-400/10 text-blue-400 border-blue-400/20',
              revision.revisionType === 'QA' && 'bg-amber-400/10 text-amber-400 border-amber-400/20',
              revision.revisionType === 'PRODUCTION' && 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
              revision.revisionType === 'INTERNAL' && 'bg-zinc-400/10 text-zinc-400 border-zinc-400/20'
            )}>
              {revision.revisionType}
            </span>
          </div>
          <span className="text-xs text-text-muted mt-0.5 block">
            Parent Spec: <span className="text-white font-semibold">{revision.sample?.name} ({revision.sample?.sku})</span> • Captured by {revision.user?.name} on {revision.createdAt}
          </span>
        </div>
      </div>

      {/* DOUBLE DECK SPLIT WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: SPEC DIFF & IMAGE COMPARISON */}
        <div className="lg:col-span-2 space-y-6">

          {/* LINEAGE TIMELINE TRACKER */}
          <div className="bg-navy-900 border border-white/5 p-5 rounded-2xl">
            <span className="text-xs font-black uppercase text-brand-teal tracking-widest block mb-4">Revision Lineage Trace</span>
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {sortedSiblings.map((sibling, i) => (
                <React.Fragment key={sibling.id}>
                  {i > 0 && <span className="text-text-muted text-xs font-bold">→</span>}
                  <Link
                    href={`/revisions/${sibling.id}`}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 flex items-center gap-1.5",
                      sibling.id === id 
                        ? 'bg-brand-teal/10 border-brand-teal text-brand-teal' 
                        : 'bg-navy-950 border-white/5 text-text-muted hover:text-white'
                    )}
                  >
                    <span>v{sibling.versionNumber}</span>
                    {sibling.isLocked && <Lock className="w-3 h-3 shrink-0" />}
                  </Link>
                </React.Fragment>
              ))}
            </div>
            {revision.basedOnRevision && (
              <span className="text-[10px] text-text-muted block mt-3">
                * Derived branch dynamically restored from <span className="text-white font-semibold">Version {revision.basedOnRevision.versionNumber}</span> snapshot.
              </span>
            )}
          </div>

          {/* TABULAR SPEC DIFF COMPLEMENT */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-5 bg-navy-950 border-b border-white/5 flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-white flex items-center gap-2">
                  <ArrowLeftRight className="w-4 h-4 text-brand-teal" />
                  Visual Diff Specifications
                </h4>
                <p className="text-xs text-text-muted mt-0.5">Parameters compared against preceding version spec values.</p>
              </div>
              {prevRevision ? (
                <span className="text-xs bg-white/5 text-text-muted px-2.5 py-1 rounded border border-white/5">
                  Compared: v{prevRevision.versionNumber} → v{revision.versionNumber}
                </span>
              ) : (
                <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded border border-emerald-500/20 font-bold">
                  Initial v1 Baseline
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-navy-950/50 text-xs font-bold text-text-muted uppercase border-b border-white/5">
                    <th className="py-3 px-6">Fabric Parameter</th>
                    <th className="py-3 px-6">Previous Value</th>
                    <th className="py-3 px-6">Current Value</th>
                    <th className="py-3 px-6">Delta</th>
                  </tr>
                </thead>
                <tbody>
                  {renderDiffRow('composition', 'Fiber Composition')}
                  {renderDiffRow('gsm', 'GSM Weight (g/m²)')}
                  {renderDiffRow('color', 'Color / Shade')}
                  {renderDiffRow('weaveType', 'Weave Pattern')}
                  {renderDiffRow('finishType', 'Finish Treatment')}
                  {renderDiffRow('vendor', 'Supplier Ref')}
                </tbody>
              </table>
            </div>
          </div>

          {/* BEFORE & AFTER IMAGE COMPARISON */}
          <div className="bg-navy-900 border border-white/5 p-5 rounded-2xl space-y-4">
            <div>
              <h4 className="font-extrabold text-white flex items-center gap-2">
                <Eye className="w-4 h-4 text-brand-teal" />
                Fabric Closeup Zoom COMPARISON
              </h4>
              <p className="text-xs text-text-muted mt-0.5">Side-by-side high-resolution macro closeup for woven alignment analysis.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Before snapshot */}
              <div className="bg-navy-950 rounded-2xl overflow-hidden border border-white/5 relative group">
                <div className="h-64 flex items-center justify-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-navy-900 to-navy-950">
                  <div className="text-center p-6 space-y-3">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto text-text-muted border border-white/10 group-hover:scale-110 transition-transform">
                      🔬
                    </div>
                    <div>
                      <span className="text-xs font-black text-rose-400 uppercase tracking-widest">PREVIOUS ITERATION</span>
                      <span className="text-lg font-black text-white block mt-1">v{prevRevision?.versionNumber || '—'} Texture Close</span>
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-3 left-3 bg-navy-950/80 backdrop-blur px-2.5 py-1 rounded text-[10px] text-text-muted font-bold border border-white/5">
                  Macro Closeup: Left-Grid
                </div>
              </div>

              {/* After snapshot */}
              <div className="bg-navy-950 rounded-2xl overflow-hidden border border-brand-teal/20 relative group">
                <div className="h-64 flex items-center justify-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-navy-900 to-navy-950">
                  <div className="text-center p-6 space-y-3">
                    <div className="w-12 h-12 rounded-full bg-brand-teal/10 flex items-center justify-center mx-auto text-brand-teal border border-brand-teal/20 group-hover:scale-110 transition-transform">
                      ⚡
                    </div>
                    <div>
                      <span className="text-xs font-black text-emerald-400 uppercase tracking-widest">CURRENT SPEC SHAPE</span>
                      <span className="text-lg font-black text-white block mt-1">v{revision.versionNumber} Texture Close</span>
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-3 left-3 bg-brand-teal/20 backdrop-blur px-2.5 py-1 rounded text-[10px] text-brand-teal font-black border border-brand-teal/30 tracking-wide">
                  Active Spec Snapshot
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SIDEBAR ACTIONS & COMMENTS */}
        <div className="space-y-6">

          {/* STICKY ACTIONS COMMAND PANEL */}
          <div className="bg-navy-900 border border-white/5 p-6 rounded-2xl space-y-5">
            <div>
              <span className="text-xs font-black uppercase text-brand-teal tracking-widest block">Operations Hub</span>
              <span className="text-xs text-text-muted mt-1 block">Key actions to locking and branching manufacturing specs.</span>
            </div>

            {/* Change Reason Indicator Panel */}
            {revision.reason && (
              <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  Reason for iteration
                </span>
                <p className="text-xs text-white font-medium italic">"{revision.reason}"</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Approve Spec */}
              {revision.status === 'PENDING' && (
                <button
                  onClick={() => approveMutation.mutate()}
                  disabled={approveMutation.isPending}
                  className="w-full bg-brand-teal hover:bg-brand-teal/90 text-navy-950 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-brand-teal/20"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  Approve Revision <span className="text-[9px] font-bold opacity-75">(Shift+A)</span>
                </button>
              )}

              {/* Lock Production Specs */}
              {!revision.isLocked && revision.status === 'APPROVED' && (
                <button
                  onClick={() => lockMutation.mutate()}
                  disabled={lockMutation.isPending}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-emerald-500/20"
                >
                  <Lock className="w-4 h-4" />
                  Lock Production Version <span className="text-[9px] font-bold opacity-75">(Shift+L)</span>
                </button>
              )}

              {/* Restore Version (Linage branches) */}
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to restore Version ${revision.versionNumber} as a new active spec revision?`)) {
                    restoreMutation.mutate();
                  }
                }}
                disabled={restoreMutation.isPending}
                className="w-full bg-navy-950 hover:bg-white/5 text-white border border-white/5 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4 text-brand-teal" />
                Restore This Version <span className="text-[9px] font-bold opacity-75 text-text-muted">(Shift+R)</span>
              </button>

              {/* Generate Immutable PDF */}
              <button
                onClick={() => alert('PDF Engine processing...')}
                className="w-full bg-navy-950 hover:bg-white/5 text-white border border-white/5 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-blue-400" />
                Generate Spec PDF
              </button>

              {/* Send to Client Portal */}
              <button
                onClick={() => alert('Client link copied to clipboard.')}
                className="w-full bg-navy-950 hover:bg-white/5 text-white border border-white/5 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4 text-indigo-400" />
                Send to Client
              </button>

              {/* Locked Immutability badge */}
              {revision.isLocked && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl text-center flex flex-col items-center gap-1.5">
                  <Lock className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs font-black uppercase text-emerald-400 tracking-wider">IMMUTABLE VERSION LOCK</span>
                  <span className="text-[10px] text-text-muted leading-relaxed">
                    This specification revision has been frozen as Production Ready and cannot be modified.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* DISCUSSION COMMENT TRAY (Tied specifically to THIS revision) */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl flex flex-col h-[400px]">
            
            {/* Header Tabs (Confidential notes toggle) */}
            <div className="p-4 border-b border-white/5 bg-navy-950 flex items-center justify-between">
              <span className="text-xs font-black text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-brand-teal" />
                Revision Comments
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsInternalComment(true)}
                  className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded",
                    isInternalComment ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 'text-text-muted hover:text-white'
                  )}
                >
                  Internal Team
                </button>
                <button
                  onClick={() => setIsInternalComment(false)}
                  className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded",
                    !isInternalComment ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'text-text-muted hover:text-white'
                  )}
                >
                  Public Client
                </button>
              </div>
            </div>

            {/* Comments List */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-navy-900/50">
              {revision.comments?.length === 0 ? (
                <div className="text-center py-12 text-text-muted text-xs">
                  No comments logged on this version snapshot yet.
                </div>
              ) : (
                revision.comments?.map((comment: any) => (
                  <div 
                    key={comment.id} 
                    className={cn(
                      "p-3 rounded-xl border space-y-1 text-xs",
                      comment.isInternal 
                        ? 'bg-orange-500/[0.03] border-orange-500/10' 
                        : 'bg-navy-950 border-white/5'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        {comment.user?.name || 'Coordinator'}
                        {comment.isInternal && <Lock className="w-2.5 h-2.5 text-orange-400" />}
                      </span>
                      <span className="text-[9px] text-text-muted">
                        {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-text-muted font-medium leading-relaxed">{comment.content}</p>
                  </div>
                ))
              )}
            </div>

            {/* Comment Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (commentText.trim()) commentMutation.mutate(commentText);
              }}
              className="p-3 border-t border-white/5 bg-navy-950 flex gap-2"
            >
              <input
                type="text"
                placeholder={isInternalComment ? "Enter confidential team log..." : "Enter client comments..."}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 px-3 py-2 bg-navy-900 border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:border-brand-teal/50"
              />
              <button
                type="submit"
                disabled={commentMutation.isPending}
                className="p-2 bg-brand-teal hover:bg-brand-teal/90 text-navy-950 rounded-lg transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </div>

        </div>

      </div>

    </div>
  );
}
