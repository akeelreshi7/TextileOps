"use client";

import React, { useState } from 'react';
import { submitQA, startProduction } from '@/app/actions/production-orders';
import { Loader2, UploadCloud, PlayCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Modal } from '@/components/ui/modal';

export function VendorPoActions({ orderId, currentStatus }: { orderId: string, currentStatus: string }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isQaModalOpen, setIsQaModalOpen] = useState(false);
  const [qaComments, setQaComments] = useState('');

  const handleStartProduction = async () => {
    setIsSubmitting(true);
    try {
        await startProduction(orderId);
        router.refresh();
    } catch (e) {
        console.error(e);
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleQaSubmit = async () => {
    setIsSubmitting(true);
    try {
      await submitQA(orderId, qaComments);
      setIsQaModalOpen(false);
      setQaComments('');
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (currentStatus === 'RELEASED') {
    return (
      <button 
        onClick={handleStartProduction}
        disabled={isSubmitting}
        className="px-6 py-2.5 bg-brand-teal hover:bg-brand-teal/90 text-navy-900 rounded-xl font-bold transition-all flex items-center gap-2 text-sm disabled:opacity-50"
      >
        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlayCircle className="w-4 h-4" />}
        Start Production
      </button>
    );
  }

  if (currentStatus === 'IN_PRODUCTION' || currentStatus === 'REWORK') {
    return (
      <>
        <button 
          onClick={() => setIsQaModalOpen(true)}
          className="px-6 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl font-bold transition-all flex items-center gap-2 text-sm"
        >
          <UploadCloud className="w-4 h-4" />
          Submit for QA Review
        </button>

        <Modal isOpen={isQaModalOpen} onClose={() => setIsQaModalOpen(false)} title="Submit QA Inspection">
          <div className="p-6">
            <p className="text-sm text-slate-400 mb-6">Provide any relevant testing details or comments for the internal QA team.</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Comments (Optional)</label>
                <textarea
                  value={qaComments}
                  onChange={(e) => setQaComments(e.target.value)}
                  className="w-full h-24 bg-navy-900 border border-white/10 rounded-xl p-3 text-sm focus:border-brand-teal outline-none transition-colors text-white resize-none"
                  placeholder="E.g., Shade matches standard, shrinkage within 3%..."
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
                  onClick={handleQaSubmit}
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-xl font-bold transition-all flex items-center gap-2 text-sm disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Submit QA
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
