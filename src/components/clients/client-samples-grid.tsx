"use client";

import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  FileText, 
  Layers, 
  Download, 
  ExternalLink,
  Loader2,
  Calendar,
  Sparkles,
  Info
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Modal } from '@/components/ui/modal';
import { approvalsService } from '@/services/approvals';
import { cn } from '@/lib/utils';

interface ClientSamplesGridProps {
  initialSamples: any[];
}

export function ClientSamplesGrid({ initialSamples }: ClientSamplesGridProps) {
  const [samples, setSamples] = useState(initialSamples);
  const [selectedApproval, setSelectedApproval] = useState<any>(null);
  const [actionType, setActionType] = useState<'approve' | 'revision' | null>(null);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { addToast } = useToast();
  const queryClient = useQueryClient();

  const handleOpenAction = (approval: any, type: 'approve' | 'revision') => {
    setSelectedApproval(approval);
    setActionType(type);
    setFeedback('');
    setErrorMsg('');
  };

  const handleCloseAction = () => {
    setSelectedApproval(null);
    setActionType(null);
    setFeedback('');
    setErrorMsg('');
  };

  const handleConfirmDecision = async () => {
    if (!selectedApproval) return;
    if (actionType === 'revision' && !feedback.trim()) {
      setErrorMsg('Please specify what changes or revisions are needed.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const decisionStatus = actionType === 'approve' ? 'APPROVED' : 'REVISION_REQUESTED';
      
      // 1. Submit decision
      await approvalsService.updateStatus(selectedApproval.id, decisionStatus);

      // 2. Submit comment
      const commentText = actionType === 'approve' 
        ? '[CLIENT DIRECT DECISION: APPROVED] Fabric specifications verified and signed off.'
        : `[CLIENT DIRECT DECISION: REVISION REQUESTED] Feedback: ${feedback}`;
      
      await approvalsService.addComment(selectedApproval.id, {
        text: commentText,
        user: 'client'
      });

      addToast(
        actionType === 'approve' 
          ? 'Fabric specifications successfully approved & signed off.' 
          : 'Revision request successfully submitted to coordinator.',
        'success'
      );

      // Update local state to reflect change
      setSamples(prev => prev.map(s => {
        if (s.id === selectedApproval.sampleId) {
          return {
            ...s,
            approvals: s.approvals.map((a: any) => {
              if (a.id === selectedApproval.id) {
                return { ...a, status: decisionStatus };
              }
              return a;
            })
          };
        }
        return s;
      }));

      queryClient.invalidateQueries({ queryKey: ['client-approval', selectedApproval.id] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      handleCloseAction();
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while submitting your decision.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {samples.length === 0 ? (
        <div className="bg-navy-800 rounded-2xl border border-white/5 p-12 text-center">
          <Layers className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500 text-sm">No fabric samples shared with your workspace yet.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {samples.map((sample) => {
            const activeApproval = (sample.approvals || []).find((a: any) => 
              a.status !== 'APPROVED' && a.status !== 'REJECTED' && a.status !== 'REVISION_REQUESTED'
            );
            const isApproved = (sample.approvals || []).some((a: any) => a.status === 'APPROVED');
            const hasRequestedRevision = (sample.approvals || []).some((a: any) => a.status === 'REVISION_REQUESTED');
            
            const mainImage = sample.images && sample.images.length > 0 
              ? sample.images[0]
              : null;

            return (
              <div 
                key={sample.id} 
                className={cn(
                  "bg-navy-800 border rounded-3xl overflow-hidden hover:border-brand-teal/40 transition-all flex flex-col justify-between group",
                  activeApproval ? "border-brand-teal/20 shadow-lg shadow-brand-teal/5" : "border-white/5"
                )}
              >
                {/* Visual Cover / Details */}
                <div>
                  {/* Image Header */}
                  <div className="relative aspect-video bg-navy-950 flex items-center justify-center overflow-hidden border-b border-white/5">
                    {mainImage ? (
                      <img 
                        src={mainImage.startsWith('data:image') ? mainImage : `/api/images?key=${mainImage}`} 
                        alt={sample.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-brand-teal/10 via-[#2563EB]/5 to-transparent flex flex-col items-center justify-center text-center p-4">
                        <Layers className="w-8 h-8 text-brand-teal/40 mb-2" />
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">No Physical Image Uploaded</span>
                      </div>
                    )}
                    
                    {/* Floating Status Badge */}
                    <div className="absolute top-3 right-3 flex gap-1">
                      {isApproved && (
                        <span className="px-2.5 py-1 bg-emerald-500/90 backdrop-blur-md text-navy-950 text-[9px] font-black uppercase tracking-wider rounded-lg shadow-md flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Signed Off
                        </span>
                      )}
                      {hasRequestedRevision && !isApproved && (
                        <span className="px-2.5 py-1 bg-rose-500/90 backdrop-blur-md text-white text-[9px] font-black uppercase tracking-wider rounded-lg shadow-md flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Revision Requested
                        </span>
                      )}
                      {activeApproval && (
                        <span className="px-2.5 py-1 bg-amber-500/95 backdrop-blur-md text-navy-950 text-[9px] font-black uppercase tracking-wider rounded-lg shadow-md animate-pulse flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Sign-Off Required
                        </span>
                      )}
                      {!activeApproval && !isApproved && !hasRequestedRevision && (
                        <span className="px-2.5 py-1 bg-white/10 backdrop-blur-md text-slate-300 text-[9px] font-bold uppercase tracking-wider rounded-lg">
                          {sample.status}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-3">
                      <span className="px-2 py-0.5 bg-navy-900/80 backdrop-blur-md border border-white/10 text-[9px] text-brand-teal font-black uppercase tracking-widest rounded">
                        {sample.sku || 'SKU REF'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div>
                      <h3 className="text-base font-black text-white group-hover:text-brand-teal transition-colors truncate">{sample.name}</h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{sample.internalNotes || 'Technical fabric sample visible under your partner account.'}</p>
                    </div>

                    {/* Specs Matrix */}
                    <div className="grid grid-cols-2 gap-3 bg-navy-950/50 p-4 rounded-2xl border border-white/5 text-xs">
                      <div>
                        <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider">Composition</span>
                        <p className="font-bold text-slate-300 truncate mt-0.5">{sample.composition}</p>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider">GSM</span>
                        <p className="font-bold text-slate-300 mt-0.5">{sample.gsm} gsm</p>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider">Color Reference</span>
                        <p className="font-bold text-slate-300 truncate mt-0.5">{sample.color || 'Standard / Greige'}</p>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider">Pantone / Shade</span>
                        <p className="font-bold text-slate-300 truncate mt-0.5">{sample.pantoneRef || 'N/A'}</p>
                      </div>
                      {sample.weaveType && (
                        <div>
                          <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider">Weave</span>
                          <p className="font-bold text-slate-300 truncate mt-0.5">{sample.weaveType}</p>
                        </div>
                      )}
                      {sample.finishType && (
                        <div>
                          <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider">Finish</span>
                          <p className="font-bold text-slate-300 truncate mt-0.5">{sample.finishType}</p>
                        </div>
                      )}
                    </div>

                    {/* Linked Documents */}
                    {sample.documents && sample.documents.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider flex items-center gap-1">
                          <FileText className="w-3 h-3 text-brand-teal" /> Shared Tech Packs & Drawings
                        </span>
                        <div className="space-y-1 bg-navy-950/20 p-2.5 rounded-xl border border-white/5">
                          {sample.documents.map((doc: any) => (
                            <div key={doc.id} className="flex justify-between items-center text-xs py-1">
                              <span className="text-slate-300 truncate max-w-[180px]" title={doc.name}>
                                {doc.name}
                              </span>
                              <a 
                                href={`/api/upload/confirm?key=${doc.s3Key}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-brand-teal hover:text-white transition-colors cursor-pointer"
                                title="Download attachment"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Approve/Reject CTA panel if pending */}
                <div className="p-4 border-t border-white/5 bg-navy-950/20 flex flex-col justify-end min-h-[64px]">
                  {activeApproval ? (
                    <div className="space-y-2">
                      <div className="bg-amber-400/5 border border-amber-400/10 rounded-xl p-2.5 flex items-start gap-2 mb-2">
                        <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span className="text-[10px] text-amber-300 leading-normal font-medium">
                          A coordinator requested your official sign-off on these specifications.
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => handleOpenAction(activeApproval, 'revision')}
                          className="flex-1 py-2.5 bg-white/5 border border-white/5 hover:bg-rose-500/10 hover:border-rose-500/20 text-xs font-bold text-slate-300 hover:text-rose-400 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Request Changes
                        </button>
                        <button
                          onClick={() => handleOpenAction(activeApproval, 'approve')}
                          className="flex-1 py-2.5 bg-brand-teal text-navy-950 hover:bg-brand-teal-hover text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve Spec
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center text-xs text-slate-500 px-1 py-1">
                      <span>Project: {sample.project?.name || 'General'}</span>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(sample.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Action Decision Modal */}
      <Modal 
        isOpen={!!selectedApproval} 
        onClose={handleCloseAction} 
        title={actionType === 'approve' ? 'Sign Off Specifications' : 'Request Revision Specs'}
      >
        <div className="space-y-4 p-2">
          {errorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/20 p-3.5 rounded-xl text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          {actionType === 'approve' ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-300 leading-relaxed">
                By approving this fabric sample, you verify that the composition, weight (GSM), colors, weave, and finish match your criteria. This will update the status to <strong className="text-white">Approved</strong> and notify the coordinator to release this spec sheet to vendor production.
              </p>
              <div className="bg-navy-950 p-4 rounded-xl border border-white/5 text-xs text-slate-400 space-y-1">
                <p>• <strong className="text-slate-300">Sample:</strong> {selectedApproval?.sample?.name}</p>
                <p>• <strong className="text-slate-300">Current SKU:</strong> {selectedApproval?.sample?.sku || 'Ref'}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-300 leading-relaxed">
                Please provide detailed feedback on what adjustments are required (e.g. shade variation, GSM tolerance, composition deviation).
              </p>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Required Changes</label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Specify weave density, color adjustments, shrinkage tolerances..."
                  className="w-full bg-navy-955 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-brand-teal/50 min-h-[120px] resize-none"
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-white/5">
            <button
              onClick={handleCloseAction}
              disabled={isSubmitting}
              className="flex-1 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-xs text-slate-300 hover:text-white rounded-xl font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDecision}
              disabled={isSubmitting}
              className={cn(
                "flex-1 py-3 text-xs rounded-xl font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",
                actionType === 'approve' 
                  ? "bg-brand-teal text-navy-955 hover:bg-brand-teal-hover" 
                  : "bg-rose-500 text-white hover:bg-rose-600"
              )}
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {actionType === 'approve' ? 'Sign Off & Approve' : 'Submit Change Request'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
