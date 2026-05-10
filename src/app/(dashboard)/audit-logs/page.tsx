"use client";

import { useState } from 'react';
import {
  Shield,
  Search,
  Filter,
  Calendar,
  User,
  ChevronDown,
  Layers,
  GitPullRequest,
  Upload,
  Trash2,
  Edit3,
  Lock,
  Eye
} from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/utils';

const actionIcons: Record<string, React.ElementType> = {
  SAMPLE_CREATED: Upload,
  SAMPLE_UPDATED: Edit3,
  SAMPLE_DELETED: Trash2,
  APPROVAL_CREATED: GitPullRequest,
  APPROVAL_STATUS_CHANGED: GitPullRequest,
  APPROVAL_APPROVED: GitPullRequest,
  REVISION_CREATED: Layers,
  PERMISSION_CHANGED: Lock,
  USER_LOGIN: User,
  DOCUMENT_UPLOADED: Upload,
};

const actionColors: Record<string, string> = {
  SAMPLE_CREATED: 'text-brand-teal',
  SAMPLE_UPDATED: 'text-blue-400',
  SAMPLE_DELETED: 'text-red-400',
  APPROVAL_CREATED: 'text-purple-400',
  APPROVAL_STATUS_CHANGED: 'text-amber-400',
  APPROVAL_APPROVED: 'text-emerald-400',
  REVISION_CREATED: 'text-cyan-400',
  PERMISSION_CHANGED: 'text-rose-400',
  USER_LOGIN: 'text-slate-400',
  DOCUMENT_UPLOADED: 'text-blue-400',
};

const mockLogs = [
  { id: '1', action: 'APPROVAL_APPROVED', entity: 'Approval', entityId: 'APR-042', actor: 'Sarah Jenkins', timestamp: '2026-05-09T10:30:00Z', details: 'Approval status changed from "In Review" to "Approved"', oldValue: 'In Review', newValue: 'Approved' },
  { id: '2', action: 'SAMPLE_UPDATED', entity: 'Sample', entityId: 'SAM-001', actor: 'Marcus Chen', timestamp: '2026-05-09T09:15:00Z', details: 'GSM updated from 230 to 240', oldValue: '230', newValue: '240' },
  { id: '3', action: 'REVISION_CREATED', entity: 'Revision', entityId: 'REV-015', actor: 'Anders Holm', timestamp: '2026-05-09T08:45:00Z', details: 'Created revision v3.0 for sample SAM-002' },
  { id: '4', action: 'DOCUMENT_UPLOADED', entity: 'Document', entityId: 'DOC-028', actor: 'Elena Rodriguez', timestamp: '2026-05-08T17:30:00Z', details: 'Uploaded spec sheet for Organic Cotton Twill' },
  { id: '5', action: 'SAMPLE_CREATED', entity: 'Sample', entityId: 'SAM-007', actor: 'Sarah Jenkins', timestamp: '2026-05-08T14:20:00Z', details: 'Created new sample "Bamboo Blend BB-180"' },
  { id: '6', action: 'PERMISSION_CHANGED', entity: 'User', entityId: 'USR-004', actor: 'Akeel Ashraf', timestamp: '2026-05-08T11:00:00Z', details: 'Role changed for Anders Holm', oldValue: 'coordinator', newValue: 'admin' },
  { id: '7', action: 'APPROVAL_STATUS_CHANGED', entity: 'Approval', entityId: 'APR-039', actor: 'System', timestamp: '2026-05-08T09:00:00Z', details: 'Status auto-changed to "Overdue"', oldValue: 'In Review', newValue: 'Overdue' },
  { id: '8', action: 'SAMPLE_DELETED', entity: 'Sample', entityId: 'SAM-003', actor: 'Marcus Chen', timestamp: '2026-05-07T16:45:00Z', details: 'Archived sample "Recycled Poly Mesh"' },
];

export default function AuditLogsPage() {
  const [search, setSearch] = useState('');
  const [filterEntity, setFilterEntity] = useState('all');

  const filtered = mockLogs.filter((log) => {
    if (search && !log.details.toLowerCase().includes(search.toLowerCase()) && !log.actor.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterEntity !== 'all' && log.entity.toLowerCase() !== filterEntity) return false;
    return true;
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Audit Logs"
        icon={Shield}
        description="Complete audit trail of all platform actions for accountability and compliance."
        badge={mockLogs.length}
      />

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search logs..."
            className="w-full bg-navy-800 border border-white/5 rounded-lg py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-brand-teal/50 transition-all"
          />
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-navy-800 border border-white/5 rounded-lg">
          <Filter className="w-3.5 h-3.5 text-text-muted" />
          <select
            value={filterEntity}
            onChange={(e) => setFilterEntity(e.target.value)}
            className="bg-transparent text-xs font-medium text-white outline-none cursor-pointer"
          >
            <option value="all">All entities</option>
            <option value="sample">Samples</option>
            <option value="approval">Approvals</option>
            <option value="revision">Revisions</option>
            <option value="document">Documents</option>
            <option value="user">Users</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-navy-800 rounded-xl border border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.02] border-b border-white/5">
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted w-10"></th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Action</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Actor</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Entity</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Details</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Changes</th>
              <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map((log) => {
              const Icon = actionIcons[log.action] || Eye;
              const color = actionColors[log.action] || 'text-text-muted';
              return (
                <tr key={log.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <div className={cn("w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center", color)}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("text-[11px] font-bold font-mono", color)}>
                      {log.action.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-text-secondary">{log.actor}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-text-muted">{log.entity}</span>
                      <span className="text-[10px] font-mono text-brand-teal">{log.entityId}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[11px] text-text-muted max-w-[280px] truncate">{log.details}</td>
                  <td className="px-4 py-3">
                    {log.oldValue && log.newValue ? (
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="px-1.5 py-0.5 bg-red-400/10 text-red-400 rounded font-mono line-through">{log.oldValue}</span>
                        <span className="text-text-muted">→</span>
                        <span className="px-1.5 py-0.5 bg-emerald-400/10 text-emerald-400 rounded font-mono">{log.newValue}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[10px] text-text-muted font-mono tabular-nums whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
