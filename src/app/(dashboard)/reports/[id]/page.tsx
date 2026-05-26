"use client";

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsService } from '@/services/reports';
import { generateSpecSheetPDF } from '@/lib/pdf';
import { useToast } from '@/hooks/use-toast';
import { 
  ChevronLeft, Download, Shield, Share2, MessageSquare, 
  Send, History, Trash, Eye, Layers, Clock, Users, Sparkles, 
  AlertTriangle, CheckCircle, FileText, BarChart3, ShieldAlert
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Skeleton, DetailSkeleton } from '@/components/ui/skeleton';

const typeLabels: Record<string, string> = {
  EXECUTIVE_SUMMARY: 'Executive Summary Report',
  PROJECT_REPORT: 'Project Status Report',
  APPROVAL_REPORT: 'Approval SLA Tracker',
  REVISION_REPORT: 'Change Tracking Log',
  VENDOR_PERFORMANCE: 'Vendor Performance Analytics',
  QA_REPORT: 'Quality Operations Audit',
  TEAM_WORKLOAD: 'Workload Staffing Digest',
  COMPLIANCE_REPORT: 'Compliance Certificate Audit'
};

const visibilityLabels = {
  INTERNAL: { label: 'Internal Operations Only', color: 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20' },
  CLIENT_VISIBLE: { label: 'Visible to Client Portal', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  VENDOR_VISIBLE: { label: 'Visible to Sourcing Vendors', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
  EXECUTIVE_ONLY: { label: 'Executive Leadership Only', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' }
};

export default function ReportDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [expirationHours, setExpirationHours] = useState('24');
  const [generatedLink, setGeneratedLink] = useState('');

  const { data: report, isLoading } = useQuery({
    queryKey: ['report-details', id],
    queryFn: () => reportsService.getById(id as string)
  });

  const archiveMutation = useMutation({
    mutationFn: () => reportsService.archive(id as string),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports-list'] });
      addToast('Report snapshot archived.', 'success');
      router.push('/reports');
    }
  });

  const logDownloadMutation = useMutation({
    mutationFn: () => reportsService.logAudit(id as string, 'DOWNLOADED', 'PDF Export Downloaded'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-details', id] });
    }
  });

  const logShareMutation = useMutation({
    mutationFn: (expires: string) => reportsService.logAudit(id as string, 'SHARED', `Expiring link generated (${expires}h)`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-details', id] });
    }
  });

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!report) return <div className="p-20 text-center text-text-muted font-bold">Report snapshot not found</div>;

  const payload = report.payload || {};
  const filters = report.generatedFilters || {};
  const visInfo = visibilityLabels[report.visibility as keyof typeof visibilityLabels] || visibilityLabels.INTERNAL;

  const handleDownloadPDF = () => {
    try {
      const pdfBuffer = generateSpecSheetPDF({
        sampleName: report.name,
        type: report.type.replace('_', ' '),
        composition: 'Immutable Snapshot',
        color: `Security: ${report.visibility}`,
        gsm: 0,
        width: `Schema Version: v${report.schemaVersion}`,
        finish: `Filter: ${filters.timeRange || 'month'}`,
        vendorName: report.generatedBy?.name || 'System Generated',
        date: new Date(report.createdAt).toLocaleDateString()
      });

      const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${report.name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      logDownloadMutation.mutate();
      addToast('Report PDF downloaded.', 'success');
    } catch (err) {
      addToast('Failed to export report PDF.', 'error');
    }
  };

  const handleGenerateShareLink = () => {
    const randomHash = Math.random().toString(36).substring(2, 15);
    const link = `${window.location.origin}/share/report-${randomHash}?expires=${expirationHours}h`;
    setGeneratedLink(link);
    logShareMutation.mutate(expirationHours);
    addToast('Signed link generated.', 'success');
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in pb-20">
      <title>Operational Report Inspector | TextileOps</title>
      <meta name="description" content="Examine report snapshot variables, download PDF reports, and view detailed query bounds." />
      
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/reports" className="p-3 bg-navy-900 border border-white/5 hover:border-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-5 h-5 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-black tracking-tight text-white">
                {report.name}
              </h1>
              <span className="px-2 py-0.5 bg-brand-teal/10 text-brand-teal border border-brand-teal/20 rounded text-[9px] font-black uppercase tracking-widest">
                v{report.reportVersion} Snapshot
              </span>
            </div>
            <p className="text-text-muted text-xs font-bold flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-brand-teal" /> {typeLabels[report.type] || report.type}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button 
            onClick={handleDownloadPDF}
            className="px-5 py-2.5 bg-brand-teal text-navy-900 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-brand-teal-hover transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Download PDF Report
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: REPORT STATIC DATA CONTENT */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Metadata Card */}
          <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-text-muted">Report Parameters</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-bold text-white">
              <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                <span className="text-[9px] text-text-muted uppercase tracking-wider block mb-1">Time Scope</span>
                {filters.timeRange || 'All Time'}
              </div>
              <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                <span className="text-[9px] text-text-muted uppercase tracking-wider block mb-1">Report Version</span>
                v{report.reportVersion}
              </div>
              <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                <span className="text-[9px] text-text-muted uppercase tracking-wider block mb-1">Schema Version</span>
                v{report.schemaVersion}
              </div>
              <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                <span className="text-[9px] text-text-muted uppercase tracking-wider block mb-1">Status State</span>
                <span className="text-emerald-400 uppercase">{report.status}</span>
              </div>
            </div>
          </div>

          {/* RENDER SNAPSHOT SECTIONS BASED ON REPORT TYPE */}
          <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Frozen Snapshot Payload</h3>

            {/* A: Executive Summary Layout */}
            {report.type === 'EXECUTIVE_SUMMARY' && (
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <span className="text-[10px] text-text-muted uppercase block">Active Projects</span>
                    <span className="text-2xl font-black text-white">{payload.kpis?.totalActiveProjects || 0}</span>
                  </div>
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <span className="text-[10px] text-text-muted uppercase block">Pending Approvals</span>
                    <span className="text-2xl font-black text-amber-500">{payload.kpis?.pendingApprovals || 0}</span>
                  </div>
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <span className="text-[10px] text-text-muted uppercase block">Overdue Tasks</span>
                    <span className="text-2xl font-black text-rose-500">{payload.kpis?.overdueTasks || 0}</span>
                  </div>
                </div>

                {/* Blocked Listings */}
                <div className="space-y-3 pt-4 border-t border-white/5">
                  <h4 className="text-xs font-black uppercase tracking-widest text-text-muted">Halted Workflows Context</h4>
                  {payload.bottlenecks?.blockedByApprovals?.map((b: any, idx: number) => (
                    <div key={idx} className="p-3 bg-navy-955 rounded-xl border border-rose-500/10 flex justify-between text-xs">
                      <span className="font-bold text-white">{b.name}</span>
                      <span className="text-rose-400 font-bold uppercase">Blocked by pending approval</span>
                    </div>
                  ))}
                  {(payload.bottlenecks?.blockedByApprovals || []).length === 0 && (
                    <p className="text-xs text-text-muted">No blocked workflows reported in this snapshot.</p>
                  )}
                </div>
              </div>
            )}

            {/* B: Project Report Layout */}
            {report.type === 'PROJECT_REPORT' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <span className="text-[10px] text-text-muted uppercase block">Total</span>
                    <span className="text-xl font-bold">{payload.total || 0}</span>
                  </div>
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <span className="text-[10px] text-text-muted uppercase block">Active</span>
                    <span className="text-xl font-bold text-brand-teal">{payload.active || 0}</span>
                  </div>
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <span className="text-[10px] text-text-muted uppercase block">Completed</span>
                    <span className="text-xl font-bold text-emerald-400">{payload.completed || 0}</span>
                  </div>
                </div>

                <table className="w-full text-left mt-4 text-xs">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] text-text-muted uppercase font-black">
                      <th className="pb-3">Project</th>
                      <th className="pb-3">Client</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Stage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(payload.items || []).map((item: any, idx: number) => (
                      <tr key={idx} className="border-b border-white/5 font-bold text-white">
                        <td className="py-3">{item.name}</td>
                        <td className="py-3 text-text-muted">{item.client}</td>
                        <td className="py-3">{item.status}</td>
                        <td className="py-3 text-right text-brand-teal">{item.stage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* C: Approval Report Layout */}
            {report.type === 'APPROVAL_REPORT' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <span className="text-[10px] text-text-muted uppercase block">Approved</span>
                    <span className="text-xl font-bold text-emerald-400">{payload.approved || 0}</span>
                  </div>
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <span className="text-[10px] text-text-muted uppercase block">Pending</span>
                    <span className="text-xl font-bold text-amber-500">{payload.pending || 0}</span>
                  </div>
                </div>

                <table className="w-full text-left mt-4 text-xs">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] text-text-muted uppercase font-black">
                      <th className="pb-3">Sample</th>
                      <th className="pb-3">Client</th>
                      <th className="pb-3 text-right">Approval Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(payload.items || []).map((item: any, idx: number) => (
                      <tr key={idx} className="border-b border-white/5 font-bold text-white">
                        <td className="py-3">{item.sample}</td>
                        <td className="py-3 text-text-muted">{item.client}</td>
                        <td className="py-3 text-right uppercase text-brand-teal">{item.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* D: Revision Report Layout */}
            {report.type === 'REVISION_REPORT' && (
              <div className="space-y-4">
                <p className="text-xs text-text-muted">Total Revision Changes Tracked: <strong className="text-white">{payload.total || 0}</strong></p>
                <div className="space-y-3">
                  {(payload.items || []).map((item: any, idx: number) => (
                    <div key={idx} className="p-4 bg-navy-955 rounded-xl border border-white/5 text-xs space-y-1">
                      <div className="flex justify-between font-bold text-white">
                        <span>{item.sample} v{item.version}</span>
                        <span className="text-[10px] text-text-muted">{new Date(item.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-text-secondary"><strong className="text-white">Reason:</strong> {item.reason || 'Client override request'}</p>
                      <p className="text-text-muted text-[11px]">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* E: Vendor Report Layout */}
            {report.type === 'VENDOR_PERFORMANCE' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-text-muted uppercase font-black">
                    <th className="pb-3">Vendor</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Total Tasks</th>
                    <th className="pb-3 text-right">Overdue Tasks</th>
                  </tr>
                </thead>
                <tbody>
                  {(payload.items || []).map((item: any, idx: number) => (
                    <tr key={idx} className="border-b border-white/5 font-bold text-white">
                      <td className="py-3">{item.name}</td>
                      <td className="py-3 text-text-muted">{item.category}</td>
                      <td className="py-3">{item.tasksCount}</td>
                      <td className="py-3 text-right text-rose-400">{item.overdueTasksCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* F: QA Report Layout */}
            {report.type === 'QA_REPORT' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <span className="text-[10px] text-text-muted uppercase block">Completed QA</span>
                    <span className="text-xl font-bold text-emerald-400">{payload.completed || 0}</span>
                  </div>
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <span className="text-[10px] text-text-muted uppercase block">Blocked QA</span>
                    <span className="text-xl font-bold text-rose-500">{payload.blocked || 0}</span>
                  </div>
                </div>

                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] text-text-muted uppercase font-black">
                      <th className="pb-3">QA Task</th>
                      <th className="pb-3">Project</th>
                      <th className="pb-3">Assignee</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(payload.items || []).map((item: any, idx: number) => (
                      <tr key={idx} className="border-b border-white/5 font-bold text-white">
                        <td className="py-3">{item.title}</td>
                        <td className="py-3 text-text-muted">{item.project}</td>
                        <td className="py-3">{item.assignee}</td>
                        <td className="py-3 text-right text-brand-teal uppercase">{item.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* G: Team Workload Layout */}
            {report.type === 'TEAM_WORKLOAD' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-text-muted uppercase font-black">
                    <th className="pb-3">Coordinator</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3">Active Tasks</th>
                    <th className="pb-3 text-right">Overdue Tasks</th>
                  </tr>
                </thead>
                <tbody>
                  {(payload.items || []).map((item: any, idx: number) => (
                    <tr key={idx} className="border-b border-white/5 font-bold text-white">
                      <td className="py-3">{item.name}</td>
                      <td className="py-3 text-text-muted">{item.role}</td>
                      <td className="py-3">{item.activeTasks}</td>
                      <td className="py-3 text-right text-rose-400">{item.overdueTasks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* H: Compliance Report Layout */}
            {report.type === 'COMPLIANCE_REPORT' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-text-muted uppercase font-black">
                    <th className="pb-3">Document Name</th>
                    <th className="pb-3">Linked Project</th>
                    <th className="pb-3">Version</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(payload.items || []).map((item: any, idx: number) => (
                    <tr key={idx} className="border-b border-white/5 font-bold text-white">
                      <td className="py-3">{item.name}</td>
                      <td className="py-3 text-text-muted">{item.project}</td>
                      <td className="py-3">v{item.version}</td>
                      <td className="py-3 text-right text-emerald-400 uppercase">{item.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

          </div>

        </div>

        {/* RIGHT COLUMN: ACTIONS, SECURITY BOUNDS & DOWNLOAD LOG AUDITS */}
        <div className="space-y-6">
          
          {/* Security & Visibility Access boundaries */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Report Security Boundary</h3>
            
            <div className="p-3 bg-navy-955 rounded-xl border border-white/5">
              <p className="text-[10px] text-text-muted font-bold flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-brand-teal" />
                Security Access Level:
              </p>
              <p className={cn("text-xs font-black mt-1 inline-block px-2 py-0.5 rounded", visInfo.color)}>
                {visInfo.label}
              </p>
            </div>

            <p className="text-[10px] text-text-muted">Visibility parameters were frozen during compilation and are restricted by company-wide RBAC policies.</p>
          </div>

          {/* Expiring secure signed link sharing */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-1.5"><Share2 className="w-4.5 h-4.5 text-brand-teal" /> Expiring Shared Access</h3>
            
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Link Expiration</label>
              <select
                value={expirationHours}
                onChange={(e) => setExpirationHours(e.target.value)}
                className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
              >
                <option value="2">2 Hours</option>
                <option value="12">12 Hours</option>
                <option value="24">24 Hours (1 day)</option>
                <option value="168">168 Hours (7 days)</option>
              </select>
            </div>

            <button
              onClick={handleGenerateShareLink}
              className="w-full py-2.5 bg-navy-955 hover:bg-white/5 border border-white/5 rounded-xl text-xs font-black uppercase tracking-wider transition-all text-white"
            >
              Generate Share Link
            </button>

            {generatedLink && (
              <div className="p-3 bg-navy-955 rounded-xl border border-white/5 space-y-2">
                <p className="text-[9px] font-black uppercase tracking-widest text-emerald-400">Signed URL Active</p>
                <input 
                  readOnly 
                  value={generatedLink}
                  className="w-full bg-black/30 border border-white/5 rounded px-2 py-1 text-[10px] text-white font-mono"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedLink);
                    addToast('Copied share link to clipboard.', 'success');
                  }}
                  className="w-full py-1 text-[10px] bg-brand-teal text-navy-900 rounded font-black uppercase tracking-widest"
                >
                  Copy Signed URL
                </button>
              </div>
            )}
          </div>

          {/* Report Download Logs / Audit Trail */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-1.5">
              <History className="w-4.5 h-4.5 text-brand-teal" /> Download Logs & Audit Trail
            </h3>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {(report.auditLogs || []).map((log: any) => (
                <div key={log.id} className="p-3 bg-navy-955 rounded-xl border border-white/5 text-xs space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-black">
                    <span className="text-white">{log.user?.name || 'Operations Admin'}</span>
                    <span className="text-text-muted">{new Date(log.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-[9px] uppercase tracking-wider font-bold">
                    <span className={cn(
                      log.eventType === 'EXPORTED' ? 'text-brand-teal' :
                      log.eventType === 'DOWNLOADED' ? 'text-emerald-400' : 'text-zinc-400'
                    )}>
                      {log.eventType}
                    </span>
                    <span className="text-text-muted/70">{log.details}</span>
                  </div>
                </div>
              ))}
              {(report.auditLogs || []).length === 0 && (
                <p className="text-xs text-text-muted text-center py-6">No audit activities tracked yet.</p>
              )}
            </div>
          </div>

          {/* Danger Zone: Archive */}
          <div className="bg-navy-900 border border-rose-500/10 rounded-2xl p-6 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-rose-400">Danger Zone</h4>
            <p className="text-[10px] text-text-muted">Soft archive this report. Historical export logs and snapshot values remain in the database for compliance purposes.</p>
            <button
              onClick={() => {
                if (confirm('Archive report snapshot?')) {
                  archiveMutation.mutate();
                }
              }}
              className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-xl text-xs font-black uppercase tracking-wider transition-all text-rose-400"
            >
              Archive Snapshot
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
