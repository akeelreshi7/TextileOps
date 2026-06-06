"use client";

import { useState } from 'react';
import { Plus, FileText } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { LockedButton } from '@/components/ui/locked-button';

export function NewRequestButton() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsModalOpen(false);
    }, 1500);
  };

  return (
    <>
      <LockedButton 
        onClick={() => setIsModalOpen(true)}
        className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all"
      >
        <Plus className="w-5 h-5" />
        New Sample Request
      </LockedButton>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create New Sample Request"
      >
        <form onSubmit={handleCreateRequest} className="space-y-5">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Select Client</label>
              <select className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none text-white">
                <option>Zara Home</option>
                <option>H&M Group</option>
                <option>West Elm</option>
                <option>Pottery Barn</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Request Subject</label>
              <div className="relative">
                <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input required placeholder="" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Deadline</label>
              <input type="date" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none text-white" />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full bg-brand-teal text-navy-900 py-4 rounded-xl font-bold hover:bg-brand-teal-hover transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'Creating Request...' : 'Send Request'}
          </button>
        </form>
      </Modal>
    </>
  );
}
