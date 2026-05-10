"use client";

import { useState } from 'react';
import {
  FileBarChart,
  Download,
  Calendar,
  FileText,
  BarChart3,
  Users,
  Layers,
  GitPullRequest,
  Clock,
  Plus,
  ChevronDown
} from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/utils';

const reportTemplates = [
  {
    id: 'approval-summary',
    title: 'Approval Summary',
    description: 'Overview of all approval statuses, turnaround times, and bottlenecks.',
    icon: GitPullRequest,
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
    lastGenerated: 'May 7, 2026',
  },
  {
    id: 'sample-catalog',
    title: 'Sample Catalog',
    description: 'Complete listing of all samples with specs, statuses, and versions.',
    icon: Layers,
    color: 'text-brand-teal',
    bg: 'bg-brand-teal/10',
    lastGenerated: 'May 5, 2026',
  },
  {
    id: 'client-activity',
    title: 'Client Activity Report',
    description: 'Client-by-client breakdown of projects, approvals, and communication.',
    icon: Users,
    color: 'text-purple-400',
    bg: 'bg-purple-400/10',
    lastGenerated: 'May 3, 2026',
  },
  {
    id: 'revision-history',
    title: 'Revision History',
    description: 'All sample revisions with change logs, timestamps, and responsible parties.',
    icon: Clock,
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
    lastGenerated: 'May 1, 2026',
  },
  {
    id: 'team-productivity',
    title: 'Team Productivity',
    description: 'Individual and team performance metrics, task completion rates.',
    icon: BarChart3,
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/10',
    lastGenerated: 'Apr 28, 2026',
  },
  {
    id: 'vendor-performance',
    title: 'Vendor Performance',
    description: 'Vendor lead times, sample quality scores, and delivery reliability.',
    icon: FileText,
    color: 'text-rose-400',
    bg: 'bg-rose-400/10',
    lastGenerated: 'Apr 25, 2026',
  },
];

const recentExports = [
  { name: 'Approval Summary — May 2026', format: 'PDF', size: '2.4 MB', date: 'May 7, 2026' },
  { name: 'Sample Catalog — Q1 2026', format: 'Excel', size: '1.8 MB', date: 'May 5, 2026' },
  { name: 'Client Activity — April', format: 'CSV', size: '340 KB', date: 'May 3, 2026' },
  { name: 'Team Productivity — Q1', format: 'PDF', size: '1.2 MB', date: 'Apr 28, 2026' },
];

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState('last-30');

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Reports & Exports"
        icon={FileBarChart}
        description="Generate and download operational reports."
        actions={
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-navy-800 border border-white/5 rounded-lg">
              <Calendar className="w-3.5 h-3.5 text-text-muted" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="bg-transparent text-xs font-medium text-white outline-none cursor-pointer"
              >
                <option value="last-7">Last 7 days</option>
                <option value="last-30">Last 30 days</option>
                <option value="last-90">Last 90 days</option>
                <option value="ytd">Year to date</option>
              </select>
            </div>
          </div>
        }
      />

      {/* Report Templates */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3">Report Templates</h2>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 stagger-children">
          {reportTemplates.map((report) => (
            <div key={report.id} className="bg-navy-800 p-4 rounded-xl border border-white/5 hover:border-white/10 transition-all group">
              <div className="flex items-start gap-3 mb-3">
                <div className={cn("p-2 rounded-lg", report.bg)}>
                  <report.icon className={cn("w-4 h-4", report.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold group-hover:text-brand-teal transition-colors">{report.title}</h3>
                  <p className="text-[11px] text-text-muted leading-relaxed mt-0.5">{report.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <span className="text-[10px] text-text-muted">Last: {report.lastGenerated}</span>
                <div className="flex gap-1">
                  {['PDF', 'CSV', 'Excel'].map((format) => (
                    <button
                      key={format}
                      className="px-2 py-1 text-[9px] font-bold uppercase tracking-widest bg-white/5 hover:bg-brand-teal/10 hover:text-brand-teal text-text-muted rounded transition-all"
                    >
                      {format}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Exports */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3">Recent Exports</h2>
        <div className="bg-navy-800 rounded-xl border border-white/5 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5">
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Report</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Format</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Size</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Generated</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentExports.map((exp, i) => (
                <tr key={i} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-4 py-3 text-xs font-bold">{exp.name}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 bg-white/5 rounded text-[10px] font-bold text-text-muted">{exp.format}</span>
                  </td>
                  <td className="px-4 py-3 text-[11px] text-text-muted tabular-nums">{exp.size}</td>
                  <td className="px-4 py-3 text-[11px] text-text-muted">{exp.date}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="text-brand-teal hover:text-brand-teal-hover text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-all flex items-center gap-1 ml-auto">
                      <Download className="w-3 h-3" />
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
