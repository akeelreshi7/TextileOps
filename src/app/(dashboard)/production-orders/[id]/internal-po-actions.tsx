"use client";

import React, { useState } from 'react';
import { releaseToVendor, reviewQA } from '@/app/actions/production-orders';
import { Loader2, PlayCircle, Check, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Modal } from '@/components/ui/modal';

interface InternalPoActionsProps {
  orderId: string;
  actionType: 'release' | 'review_qa' | 'plan';
  qaSubmissionId?: string;
  vendors?: { id: string; name: string }[];
}

export function InternalPoActions({ orderId, actionType, qaSubmissionId, vendors }: InternalPoActionsProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isQaModalOpen, setIsQaModalOpen] = useState(false);
  const [qaDecision, setQaDecision] = useState<'APPROVED' | 'REJECTED' | null>(null);
  const [qaNotes, setQaNotes] = useState('');
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const { assignVendorToProductionOrder } = require('@/app/actions/production-orders');

  const handleRelease = async () => {
    setIsSubmitting(true);
    try {
      await releaseToVendor(orderId);
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQaReviewSubmit = async () => {
    if (!qaDecision || !qaSubmissionId) return;
    setIsSubmitting(true);
    try {
      await reviewQA(qaSubmissionId, qaDecision, qaNotes);
      setIsQaModalOpen(false);
      setQaDecision(null);
      setQaNotes('');
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAssignVendor = async () => {
    if (!selectedVendorId) return;
    setIsSubmitting(true);
    try {
      await assignVendorToProductionOrder(orderId, selectedVendorId);
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (actionType === 'plan') {
    return (
      <div className="space-y-4">
        <div>
          <label htmlFor="vendor" className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Assign Vendor</label>
          <select 
            id="vendor"
            value={selectedVendorId}
            onChange={(e) => setSelectedVendorId(e.target.value)}
            className="w-full bg-navy-900 border border-white/10 rounded-xl p-3 text-sm outline-none transition-colors text-white focus:border-brand-teal/50"
          >
            <option value="">Select a vendor...</option>
            {vendors?.map(v => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
        </div>
        <button 
          onClick={handleAssignVendor}
          disabled={isSubmitting || !selectedVendorId}
          className="w-full py-2.5 bg-brand-teal hover:bg-brand-teal/90 text-navy-900 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          Assign Vendor
        </button>
      </div>
    );
  }

  if (actionType === 'release') {
    return (
      <button 
        onClick={handleRelease}
        disabled={isSubmitting}
        className="w-full py-2.5 bg-brand-teal hover:bg-brand-teal/90 text-navy-900 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
      >
        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlayCircle className="w-4 h-4" />}
        Release to Vendor
      </button>
    );
  }

  if (actionType === 'review_qa') {
    return (
      <>
        <div className="flex gap-3">
          <button 
            onClick={() => { setQaDecision('APPROVED'); setIsQaModalOpen(true); }}
            className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm"
          >
            <Check className="w-4 h-4" />
            Approve QA
          </button>
          <button 
            onClick={() => { setQaDecision('REJECTED'); setIsQaModalOpen(true); }}
            className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm"
          >
            <X className="w-4 h-4" />
            Reject QA (Rework)
          </button>
        </div>

        <Modal isOpen={isQaModalOpen} onClose={() => setIsQaModalOpen(false)} title={qaDecision === 'APPROVED' ? 'Approve QA Submission' : 'Reject QA Submission'}>
          <div className="p-6">
            <p className="text-sm text-slate-400 mb-6">
              {qaDecision === 'APPROVED' 
                ? 'Approving this QA submission will mark the production order as COMPLETE.' 
                : 'Rejecting this QA submission will request rework from the vendor and set the order to REWORK state.'}
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Internal Review Notes</label>
                <textarea
                  value={qaNotes}
                  onChange={(e) => setQaNotes(e.target.value)}
                  className={`w-full h-24 bg-navy-900 border rounded-xl p-3 text-sm outline-none transition-colors text-white resize-none ${
                    qaDecision === 'APPROVED' ? 'border-emerald-500/20 focus:border-emerald-500' : 'border-red-500/20 focus:border-red-500'
                  }`}
                  placeholder={qaDecision === 'APPROVED' ? "Looks good. Measurements within tolerance..." : "Failed shrinkage test. Please rework..."}
                  required={qaDecision === 'REJECTED'}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setIsQaModalOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white text-sm font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleQaReviewSubmit}
                  disabled={isSubmitting || (qaDecision === 'REJECTED' && !qaNotes.trim())}
                  className={`px-6 py-2 text-white rounded-xl font-bold transition-all flex items-center gap-2 text-sm disabled:opacity-50 ${
                    qaDecision === 'APPROVED' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'
                  }`}
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Confirm {qaDecision === 'APPROVED' ? 'Approval' : 'Rejection'}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      </>
    );
  }

  return null;
}
