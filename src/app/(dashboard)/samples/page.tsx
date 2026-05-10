"use client";

import { useState } from 'react';
import {
  Search,
  Plus,
  Grid2X2,
  List,
  MoreHorizontal,
  Download,
  Eye,
  Upload,
  Star,
  Archive,
  AlignJustify,
  ArrowUpRight,
  Copy
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/ui/page-header';
import { FilterBar, FilterConfig } from '@/components/ui/filter-bar';
import { SingleAvatar } from '@/components/ui/avatar-group';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { Sample } from '@/types';

const statusColors: Record<string, string> = {
  approved: 'bg-emerald-400/10 text-emerald-400',
  in_review: 'bg-blue-400/10 text-blue-400',
  draft: 'bg-slate-400/10 text-slate-400',
  rejected: 'bg-red-400/10 text-red-400',
  archived: 'bg-gray-400/10 text-gray-400',
  in_production: 'bg-purple-400/10 text-purple-400',
};

const statusLabels: Record<string, string> = {
  approved: 'Approved',
  in_review: 'In Review',
  draft: 'Draft',
  rejected: 'Rejected',
  archived: 'Archived',
  in_production: 'Production',
};

const filterConfigs: FilterConfig[] = [
  {
    key: 'status',
    label: 'Status',
    multi: true,
    options: [
      { label: 'Draft', value: 'draft' },
      { label: 'In Review', value: 'in_review' },
      { label: 'Approved', value: 'approved' },
      { label: 'Rejected', value: 'rejected' },
      { label: 'In Production', value: 'in_production' },
    ],
  },
  {
    key: 'type',
    label: 'Type',
    multi: true,
    options: [
      { label: 'Woven', value: 'Woven' },
      { label: 'Knit', value: 'Knit' },
      { label: 'Twill', value: 'Twill' },
      { label: 'Velvet', value: 'Velvet' },
      { label: 'Satin', value: 'Satin' },
      { label: 'Canvas', value: 'Canvas' },
    ],
  },
  {
    key: 'gsm',
    label: 'GSM Range',
    options: [
      { label: 'Light (< 150)', value: 'light' },
      { label: 'Medium (150-300)', value: 'medium' },
      { label: 'Heavy (300+)', value: 'heavy' },
    ],
  },
];

type ViewMode = 'grid' | 'table' | 'dense';

export default function SamplesPage() {
  const [view, setView] = useState<ViewMode>('table');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set(['SAM-001', 'SAM-004']));
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({});
  const [sortKey, setSortKey] = useState('updated_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const { data: samples, isLoading } = useQuery({
    queryKey: ['samples'],
    queryFn: async () => {
      const res = await fetch('/api/samples');
      if (!res.ok) throw new Error('Failed to fetch samples');
      return res.json();
    },
  });

  const handleAddSample = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsModalOpen(false);
    }, 1500);
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  // Apply filters and search
  const filtered = (samples || []).filter((s: Sample) => {
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.type.toLowerCase().includes(search.toLowerCase())) return false;
    if (activeFilters.status?.length && !activeFilters.status.includes(s.status)) return false;
    if (activeFilters.type?.length && !activeFilters.type.includes(s.type)) return false;
    if (activeFilters.gsm?.length) {
      const gsmFilter = activeFilters.gsm[0];
      if (gsmFilter === 'light' && s.gsm >= 150) return false;
      if (gsmFilter === 'medium' && (s.gsm < 150 || s.gsm > 300)) return false;
      if (gsmFilter === 'heavy' && s.gsm <= 300) return false;
    }
    return true;
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[500px] w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Sample Library"
        description="Central source of truth for all textile samples."
        badge={filtered.length}
        actions={
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-brand-teal text-navy-900 px-5 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-brand-teal-hover transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Sample
          </button>
        }
      />

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Fabric Sample"
      >
        <form onSubmit={handleAddSample} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Fabric Name</label>
              <input required placeholder="e.g. Linen Blend SL-240" className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Category</label>
              <select className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white">
                <option>Woven</option><option>Knit</option><option>Twill</option><option>Velvet</option><option>Satin</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">GSM</label>
              <input type="number" placeholder="e.g. 240" className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Composition</label>
              <input placeholder="e.g. 60% Linen, 40% Cotton" className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Color</label>
              <input placeholder="e.g. Natural Beige" className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Upload Photos</label>
            <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-brand-teal/50 transition-colors cursor-pointer group">
              <Upload className="w-6 h-6 text-text-muted group-hover:text-brand-teal mx-auto mb-1.5" />
              <p className="text-xs text-text-muted">Click or drag images to upload</p>
            </div>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-brand-teal text-navy-900 py-3 rounded-lg font-bold hover:bg-brand-teal-hover transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'Uploading Sample...' : 'Save Sample'}
          </button>
        </form>
      </Modal>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
        <div className="flex items-center gap-3 flex-1 w-full sm:w-auto">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search samples..."
              className="w-full bg-navy-800 border border-white/5 rounded-lg py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-brand-teal/50 transition-all"
            />
          </div>
          <FilterBar
            filters={filterConfigs}
            activeFilters={activeFilters}
            onFilterChange={(key, values) => setActiveFilters(prev => ({ ...prev, [key]: values }))}
            onClearAll={() => setActiveFilters({})}
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-navy-800 border border-white/5 rounded-lg p-0.5">
            {[
              { key: 'grid' as const, icon: Grid2X2 },
              { key: 'table' as const, icon: List },
              { key: 'dense' as const, icon: AlignJustify },
            ].map((v) => (
              <button
                key={v.key}
                onClick={() => setView(v.key)}
                className={cn(
                  "p-1.5 rounded-md transition-all",
                  view === v.key ? "bg-brand-teal text-navy-900" : "text-text-muted hover:text-white"
                )}
              >
                <v.icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table View */}
      {view === 'table' && (
        <div className="bg-navy-800 rounded-lg border border-white/5 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-white/[0.03] border-b border-white/5">
                  <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted w-8"></th>
                  <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted cursor-pointer hover:text-white" onClick={() => handleSort('name')}>
                    Sample {sortKey === 'name' && (sortDir === 'asc' ? '↑' : '↓')}
                  </th>
                  <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted">Type</th>
                  <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted">GSM</th>
                  <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted">Status</th>
                  <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted">Rev</th>
                  <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted">Urgency</th>
                  <th className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((sample: Sample) => (
                  <tr key={sample.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-3 py-1.5">
                      <button onClick={() => toggleFavorite(sample.id)} className="text-text-muted hover:text-amber-400 transition-colors">
                        <Star className={cn("w-3 h-3", favorites.has(sample.id) && "fill-amber-400 text-amber-400")} />
                      </button>
                    </td>
                    <td className="px-3 py-1.5">
                      <Link href={`/samples/${sample.id}`} className="flex items-center gap-2 group/link">
                        <div className="w-7 h-7 rounded bg-navy-700 flex-shrink-0 overflow-hidden">
                          {sample.images[0] ? (
                            <img src={sample.images[0]} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-white/5" />
                          )}
                        </div>
                        <div>
                          <p className="text-[11px] font-bold group-hover/link:text-brand-teal transition-colors leading-none">{sample.name}</p>
                          <p className="text-[9px] text-text-muted font-mono leading-none mt-0.5">{sample.id}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-3 py-1.5 text-[10px] text-text-secondary">{sample.type}</td>
                    <td className="px-3 py-1.5 text-[10px] font-mono text-text-secondary tabular-nums">{sample.gsm}</td>
                    <td className="px-3 py-1.5">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-tight ${statusColors[sample.status]}`}>
                        {statusLabels[sample.status] || sample.status}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-[10px] text-text-muted font-mono text-center">
                      <span className="bg-navy-900 px-1 rounded border border-white/5">v{sample.current_version}</span>
                    </td>
                    <td className="px-3 py-1.5">
                      {sample.status === 'in_review' && (
                        <span className="flex items-center gap-1 text-[9px] text-brand-orange font-bold animate-pulse">
                          <span className="w-1 h-1 rounded-full bg-brand-orange" />
                          URGENT
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-1.5 text-right">
                      <div className="flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/samples/${sample.id}`} className="p-1 hover:bg-white/5 rounded text-text-muted hover:text-brand-teal">
                          <Eye className="w-3 h-3" />
                        </Link>
                        <button className="p-1 hover:bg-white/5 rounded text-text-muted hover:text-white">
                          <MoreHorizontal className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Grid View */}
      {view === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3">
          {filtered.map((sample: Sample) => (
            <div key={sample.id} className="bg-navy-800 rounded-lg border border-white/5 overflow-hidden group hover:border-brand-teal/20 transition-all flex flex-col shadow-lg">
              <div className="relative h-32 overflow-hidden">
                {sample.images[0] ? (
                  <img src={sample.images[0]} alt={sample.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full bg-navy-700" />
                )}
                <div className="absolute top-2 right-2 flex gap-1">
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${statusColors[sample.status]}`}>
                    {statusLabels[sample.status]}
                  </span>
                </div>
                <div className="absolute inset-0 bg-navy-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                  <Link href={`/samples/${sample.id}`} className="p-1.5 bg-white text-navy-900 rounded hover:bg-brand-teal transition-colors">
                    <Eye className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
              <div className="p-3 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-0.5">
                  <h3 className="font-bold text-[11px] truncate pr-2">{sample.name}</h3>
                  <span className="text-[9px] font-mono text-text-muted">v{sample.current_version}</span>
                </div>
                <div className="flex items-center gap-1.5 mb-2">
                  <span className="text-[9px] text-brand-teal font-bold">{sample.type}</span>
                  <span className="text-[9px] text-text-muted">·</span>
                  <span className="text-[9px] text-text-muted">{sample.gsm} gsm</span>
                </div>
                <div className="mt-auto pt-2 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[9px] text-text-muted uppercase tracking-tighter">Updated 2d ago</span>
                  {sample.status === 'in_review' && (
                    <span className="text-[8px] text-brand-orange font-bold uppercase tracking-wider">Urgent Review</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dense View */}
      {view === 'dense' && (
        <div className="bg-navy-800 rounded-lg border border-white/5 divide-y divide-white/5 shadow-xl">
          {filtered.map((sample: Sample) => (
            <Link
              key={sample.id}
              href={`/samples/${sample.id}`}
              className="flex items-center gap-3 px-3 py-1.5 hover:bg-white/[0.02] transition-colors group"
            >
              <div className="w-5 h-5 rounded overflow-hidden bg-navy-700 flex-shrink-0">
                {sample.images[0] ? (
                  <img src={sample.images[0]} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-white/5" />
                )}
              </div>
              <span className="text-[10px] font-bold min-w-[140px] truncate group-hover:text-brand-teal transition-colors">{sample.name}</span>
              <span className="text-[9px] text-text-muted font-mono min-w-[50px]">{sample.id}</span>
              <span className="text-[9px] text-text-muted min-w-[50px]">{sample.type}</span>
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold min-w-[56px] text-center ${statusColors[sample.status]}`}>
                {statusLabels[sample.status]}
              </span>
              <span className="text-[9px] text-text-muted font-mono flex-1 text-right">v{sample.current_version}</span>
              <ArrowUpRight className="w-2.5 h-2.5 text-text-muted/40 group-hover:text-brand-teal transition-colors flex-shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
