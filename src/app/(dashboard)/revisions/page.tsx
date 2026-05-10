"use client";

import React from 'react';
import {
  GitBranch,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Layers,
  User,
  Calendar,
  RotateCcw,
  Eye
} from 'lucide-react';
import type { SampleRevision } from '@/types';

const allRevisions: (SampleRevision & { sample_name: string })[] = [
  { id: 'REV-006', sample_id: 'SAM-002', sample_name: 'Organic Cotton Twill', version: 'v3.0', date: 'Oct 27, 2024', user: 'Anders Holm', note: 'Final color adjustment per client request.', status: 'current' },
  { id: 'REV-003', sample_id: 'SAM-001', sample_name: 'Linen Blend SL-240', version: 'v2.0', date: 'Oct 28, 2024', user: 'Marcus Chen', note: 'Adjusted GSM to 240 as per initial feedback.', status: 'current' },
  { id: 'REV-005', sample_id: 'SAM-002', sample_name: 'Organic Cotton Twill', version: 'v2.0', date: 'Oct 25, 2024', user: 'Elena Rodriguez', note: 'Updated composition certification docs.', status: 'archived' },
  { id: 'REV-002', sample_id: 'SAM-001', sample_name: 'Linen Blend SL-240', version: 'v1.1', date: 'Oct 25, 2024', user: 'Sarah Jenkins', note: 'Color correction for Natural Beige sample.', status: 'archived' },
  { id: 'REV-004', sample_id: 'SAM-002', sample_name: 'Organic Cotton Twill', version: 'v1.0', date: 'Oct 23, 2024', user: 'Anders Holm', note: 'Initial specification for organic cotton twill.', status: 'archived' },
  { id: 'REV-001', sample_id: 'SAM-001', sample_name: 'Linen Blend SL-240', version: 'v1.0', date: 'Oct 24, 2024', user: 'Sarah Jenkins', note: 'Initial upload and specification creation.', status: 'archived' },
];

export default function RevisionsPage() {
  const [filter, setFilter] = React.useState<'all' | 'current' | 'archived'>('all');

  const filtered = filter === 'all'
    ? allRevisions
    : allRevisions.filter(r => r.status === filter);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Revisions</h1>
          <p className="text-text-muted">Track version history and changes across all samples.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-8 border-b border-white/5 pb-px">
        {([
          { key: 'all', label: 'All Revisions' },
          { key: 'current', label: 'Current Versions' },
          { key: 'archived', label: 'Archived' },
        ] as const).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`pb-4 text-sm font-bold transition-all relative ${filter === tab.key ? 'text-brand-teal' : 'text-text-muted hover:text-white'}`}
          >
            {tab.label}
            {filter === tab.key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-teal shadow-[0_0_10px_rgba(0,209,193,0.5)]" />}
          </button>
        ))}
      </div>

      {/* Revision Timeline */}
      <div className="space-y-6 relative">
        <div className="absolute left-[23px] top-4 bottom-4 w-px bg-white/5" />
        {filtered.map((rev) => (
          <div key={rev.id} className={`flex gap-6 relative z-10 p-6 rounded-2xl border transition-all group ${
            rev.status === 'current'
              ? 'bg-brand-teal/5 border-brand-teal/20 hover:border-brand-teal/40'
              : 'bg-navy-800 border-white/5 hover:border-white/10'
          }`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
              rev.status === 'current' ? 'bg-brand-teal text-navy-900' : 'bg-navy-900 text-text-muted border border-white/10'
            }`}>
              {rev.version}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h4 className="font-bold text-white">{rev.note}</h4>
                {rev.status === 'current' && (
                  <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest">Active</span>
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-text-muted mb-1">
                <div className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  {rev.sample_name}
                </div>
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  {rev.user}
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {rev.date}
                </div>
              </div>
            </div>

            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity self-center">
              <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5">
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Compare
              </button>
              {rev.status !== 'current' && (
                <button className="px-4 py-2 bg-brand-teal/10 hover:bg-brand-teal/20 text-brand-teal rounded-lg text-xs font-bold transition-all flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
