"use client";

import React, { useEffect, useState } from 'react';
import {
  Shield,
  Search,
  Filter,
  User,
  Layers,
  GitPullRequest,
  Upload,
  Trash2,
  Edit3,
  Lock,
  Eye,
  RefreshCw,
  AlertTriangle,
  Download,
  Terminal,
  Clock,
  Compass,
  ArrowRight,
  ExternalLink,
  Cpu,
  FileText
} from 'lucide-react';

import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/utils';
import { getAuditLogs, getCompanyTeam } from '@/app/actions/settings';
import { useToast } from '@/hooks/use-toast';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';

const actionIcons: Record<string, React.ElementType> = {
  SAMPLE_CREATED: Upload,
  SAMPLE_UPDATED: Edit3,
  SAMPLE_DELETED: Trash2,
  APPROVAL_CREATED: GitPullRequest,
  APPROVAL_STATUS_CHANGED: GitPullRequest,
  APPROVAL_APPROVED: GitPullRequest,
  APPROVAL_REJECTED: AlertTriangle,
  REVISION_CREATED: Layers,
  REVISION_REQUESTED: Layers,
  PERMISSION_CHANGED: Lock,
  USER_LOGIN: User,
  DOCUMENT_UPLOADED: Upload,
  DOCUMENT_DELETED: Trash2,
  SETTINGS_UPDATED: Lock,
  TEAM_MEMBER_INVITED: User,
  TEAM_MEMBER_DEACTIVATED: User,
  TEAM_MEMBER_ACTIVATED: User,
  API_KEY_CREATED: Lock,
  API_KEY_DELETED: Trash2,
  WEBHOOK_CREATED: Upload,
  WEBHOOK_DELETED: Trash2,
  WEBHOOK_ACTIVATED: Upload,
  WEBHOOK_DEACTIVATED: Trash2,
  BILLING_PLAN_CHANGED: Shield,
  BILLING_SEATS_EXPANDED: Shield,
  PAYMENT_METHOD_UPDATED: Shield
};

const severityColors: Record<string, { bg: string; border: string; text: string; icon: string }> = {
  INFO: {
    bg: 'bg-slate-400/5',
    border: 'border-slate-400/10',
    text: 'text-slate-400',
    icon: 'text-slate-400'
  },
  WARNING: {
    bg: 'bg-yellow-400/5',
    border: 'border-yellow-400/10',
    text: 'text-yellow-400',
    icon: 'text-yellow-400'
  },
  HIGH_RISK: {
    bg: 'bg-amber-400/5',
    border: 'border-amber-400/15',
    text: 'text-amber-400',
    icon: 'text-amber-400'
  },
  CRITICAL: {
    bg: 'bg-red-400/5',
    border: 'border-red-400/20',
    text: 'text-red-400',
    icon: 'text-red-400'
  }
};

export default function AuditLogsPage() {
  const { addToast } = useToast();
  
  // Data loading
  const [logs, setLogs] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [filterEntity, setFilterEntity] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterAction, setFilterAction] = useState('all');
  const [filterUser, setFilterUser] = useState('all');

  // Selected forensic log drawer
  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  const loadFilterData = async () => {
    try {
      const users = await getCompanyTeam();
      setTeam(users);
    } catch {}
  };

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await getAuditLogs(
        search, 
        filterEntity, 
        filterSeverity, 
        filterAction, 
        filterUser
      );
      setLogs(data);
    } catch (error: any) {
      addToast(error.message || "Failed to load audit logs", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFilterData();
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchLogs();
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [search, filterEntity, filterSeverity, filterAction, filterUser]);

  // Export dynamically to CSV
  const handleExportCSV = () => {
    try {
      if (logs.length === 0) {
        addToast("No records available to export", "warning");
        return;
      }

      const headers = ["Log ID", "Timestamp", "Severity", "Actor", "Action", "Entity Type", "Entity ID", "Client IP", "Browser/User Agent", "Session ID", "Details"];
      const rows = logs.map(log => {
        let detailsText = "";
        try {
          detailsText = log.details ? JSON.stringify(JSON.parse(log.details)) : "";
        } catch {
          detailsText = log.details || "";
        }
        
        return [
          log.id,
          new Date(log.createdAt).toISOString(),
          log.severity || "INFO",
          log.user?.name || "System",
          log.action,
          log.entityType,
          log.entityId,
          log.ipAddress || "127.0.0.1",
          `"${(log.userAgent || "unknown").replace(/"/g, '""')}"`,
          log.sessionToken || "—",
          `"${detailsText.replace(/"/g, '""')}"`
        ];
      });

      const csvContent = "data:text/csv;charset=utf-8," 
        + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `textileops_audit_log_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      addToast("Compliance CSV snapshot exported.", "success");
    } catch (err: any) {
      addToast("Failed to compile CSV", "error");
    }
  };

  // Compile unique actions present to populate action filter dropdown
  const uniqueActions = [
    "SAMPLE_CREATED",
    "SAMPLE_UPDATED",
    "SAMPLE_DELETED",
    "APPROVAL_CREATED",
    "APPROVAL_STATUS_CHANGED",
    "APPROVAL_APPROVED",
    "APPROVAL_REJECTED",
    "REVISION_CREATED",
    "REVISION_REQUESTED",
    "PERMISSION_CHANGED",
    "USER_LOGIN",
    "SETTINGS_UPDATED",
    "TEAM_MEMBER_INVITED",
    "TEAM_MEMBER_DEACTIVATED",
    "TEAM_MEMBER_ACTIVATED",
    "API_KEY_CREATED",
    "API_KEY_DELETED",
    "WEBHOOK_CREATED",
    "WEBHOOK_DELETED",
    "WEBHOOK_ACTIVATED",
    "WEBHOOK_DEACTIVATED",
    "BILLING_PLAN_CHANGED",
    "BILLING_SEATS_EXPANDED",
    "PAYMENT_METHOD_UPDATED"
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <title>Forensic Compliance Audit Logs | TextileOps</title>
      <meta name="description" content="Immutable ledger tracking configuration, workspace, security, and administrative actions." />
      <PageHeader
        title="Forensic Compliance Audit"
        icon={Shield}
        description="Immutable operational accountability ledger tracking configuration, workspace, security, and administrative actions."
        badge={logs.length}
      />

      {/* Toolbar / Filters Panel */}
      <div className="bg-navy-800 p-4 rounded-xl border border-white/5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          
          {/* Search Logs */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by action, details, IP..."
              className="w-full bg-navy-900 border border-white/5 rounded-lg py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-brand-teal/50 text-white font-medium placeholder-text-muted"
            />
          </div>

          {/* Entity Filter */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-navy-900 border border-white/5 rounded-lg">
            <Layers className="w-3.5 h-3.5 text-text-muted" />
            <select
              value={filterEntity}
              onChange={(e) => setFilterEntity(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-white outline-none cursor-pointer"
            >
              <option value="all">All Modules</option>
              <option value="Sample">Samples</option>
              <option value="Approval">Approvals</option>
              <option value="SampleRevision">Revisions</option>
              <option value="Document">Documents</option>
              <option value="User">Team Members</option>
              <option value="Company">Settings</option>
              <option value="ApiKey">API Keys</option>
              <option value="WebhookSubscription">Webhooks</option>
            </select>
          </div>

          {/* Severity Filter */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-navy-900 border border-white/5 rounded-lg">
            <AlertTriangle className="w-3.5 h-3.5 text-text-muted" />
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-white outline-none cursor-pointer"
            >
              <option value="all">All Severities</option>
              <option value="INFO">INFO</option>
              <option value="WARNING">WARNING</option>
              <option value="HIGH_RISK">HIGH RISK</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>

          {/* Action Filter */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-navy-900 border border-white/5 rounded-lg">
            <Terminal className="w-3.5 h-3.5 text-text-muted" />
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-white outline-none cursor-pointer"
            >
              <option value="all">All Actions</option>
              {uniqueActions.map(act => (
                <option key={act} value={act}>{act.replace(/_/g, " ")}</option>
              ))}
            </select>
          </div>

          {/* User Filter */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-navy-900 border border-white/5 rounded-lg">
            <User className="w-3.5 h-3.5 text-text-muted" />
            <select
              value={filterUser}
              onChange={(e) => setFilterUser(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-white outline-none cursor-pointer"
            >
              <option value="all">All Actors</option>
              {team.map(member => (
                <option key={member.id} value={member.id}>{member.name || member.email}</option>
              ))}
            </select>
          </div>

        </div>

        <div className="flex justify-between items-center pt-2 border-t border-white/5">
          <div className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
            Ledger status: <span className="text-emerald-400">IMMUTABLE SNAPSHOT</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="bg-navy-900 hover:bg-white/5 border border-white/5 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-brand-teal" /> Export CSV
            </button>
            
            <button 
              onClick={fetchLogs}
              disabled={loading}
              className="bg-navy-900 hover:bg-white/5 border border-white/5 text-text-muted hover:text-white p-2 rounded-xl transition-all disabled:opacity-50"
              title="Refresh Ledger"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
            </button>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-navy-800 rounded-2xl border border-white/5 overflow-hidden">
        {loading && logs.length === 0 ? (
          <div className="divide-y divide-white/5 animate-pulse">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <Skeleton className="w-8 h-8 rounded bg-white/[0.05]" />
                  <Skeleton className="h-5 w-24 rounded bg-white/[0.04]" />
                  <Skeleton className="h-4.5 w-64 rounded bg-white/[0.03]" />
                </div>
                <div className="flex items-center gap-6 shrink-0">
                  <Skeleton className="h-4 w-32 bg-white/[0.03]" />
                  <Skeleton className="h-4 w-24 bg-white/[0.03]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5 text-[9px] font-black uppercase tracking-wider text-text-muted">
                <th className="px-5 py-4 w-10"></th>
                <th className="px-4 py-4 w-28">Severity</th>
                <th className="px-4 py-4">Action</th>
                <th className="px-4 py-4">Responsible Actor</th>
                <th className="px-4 py-4">Workflow Target</th>
                <th className="px-4 py-4 max-w-[200px]">Diff snapshot</th>
                <th className="px-4 py-4">Client IP</th>
                <th className="px-5 py-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-semibold text-text-secondary">
              {logs.map((log) => {
                const Icon = actionIcons[log.action] || Eye;
                const severity = log.severity || "INFO";
                const sevStyle = severityColors[severity] || severityColors.INFO;

                // Parse before/after values
                let oldValue = '';
                let newValue = '';
                let detailsText = '';
                try {
                  if (log.details) {
                    const parsed = JSON.parse(log.details);
                    oldValue = parsed.oldValue || parsed.oldRole || parsed.oldPlan || '';
                    newValue = parsed.newValue || parsed.newRole || parsed.newPlan || '';
                    detailsText = parsed.details || JSON.stringify(parsed);
                  }
                } catch {
                  detailsText = log.details || '';
                }

                const isCriticalAction = ["CRITICAL", "HIGH_RISK"].includes(severity);

                return (
                  <tr 
                    key={log.id} 
                    onClick={() => setSelectedLog(log)}
                    className={cn(
                      "hover:bg-white/[0.01] transition-all cursor-pointer group",
                      isCriticalAction && "hover:bg-red-400/[0.01]"
                    )}
                  >
                    <td className="px-5 py-3.5">
                      <div className={cn("w-7 h-7 rounded-lg bg-navy-900 flex items-center justify-center border", sevStyle.border, sevStyle.icon)}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={cn(
                        "px-2 py-0.5 border text-[8px] font-black uppercase tracking-wider rounded font-mono",
                        sevStyle.bg, sevStyle.border, sevStyle.text
                      )}>
                        {severity}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-mono text-white text-[11px] block group-hover:text-brand-teal transition-colors">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-white">
                      {log.user?.name || "System"}
                      <span className="block text-[9px] text-text-muted mt-0.5 font-normal">{log.user?.email || "system@textileops.com"}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-text-muted">{log.entityType}</span>
                        <span className="px-1.5 py-0.5 bg-navy-900 border border-white/5 rounded font-mono text-[9px] text-brand-teal font-bold uppercase">
                          {log.entityId.slice(-6)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 max-w-[200px] truncate font-normal">
                      {oldValue || newValue ? (
                        <div className="flex items-center gap-1 text-[9px] font-mono">
                          <span className="px-1 py-0.5 bg-red-400/5 border border-red-400/10 text-red-400 rounded max-w-[70px] truncate line-through">{oldValue}</span>
                          <span className="text-text-muted">&rarr;</span>
                          <span className="px-1 py-0.5 bg-emerald-400/5 border border-emerald-400/10 text-emerald-400 rounded max-w-[70px] truncate">{newValue}</span>
                        </div>
                      ) : (
                        <span className="text-text-muted italic">{detailsText || "No changes"}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[10px] text-text-muted">
                      {log.ipAddress || "127.0.0.1"}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-[10px] text-text-muted whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('en-US', {
                        month: 'short',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: false
                      })}
                    </td>
                  </tr>
                );
              })}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-text-muted font-bold">
                    No compliance audit entries match the current filter selection.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Forensic Drawer Modal */}
      <Modal 
        isOpen={selectedLog !== null} 
        onClose={() => setSelectedLog(null)} 
        title="Forensic Log Investigator"
        size="4xl"
      >
        {selectedLog && (() => {
          const Icon = actionIcons[selectedLog.action] || Eye;
          const severity = selectedLog.severity || "INFO";
          const style = severityColors[severity] || severityColors.INFO;

          let parsedDetails: Record<string, any> = {};
          try {
            parsedDetails = selectedLog.details ? JSON.parse(selectedLog.details) : {};
          } catch {}

          const beforeItems = [];
          const afterItems = [];
          for (const [key, val] of Object.entries(parsedDetails)) {
            if (key.startsWith("old") || key === "oldValue") {
              beforeItems.push({ label: key.replace(/^old/, ""), val: String(val) });
            } else if (key.startsWith("new") || key === "newValue") {
              afterItems.push({ label: key.replace(/^new/, ""), val: String(val) });
            }
          }

          // Build workspace redirects dynamically
          let redirectPath = "";
          if (selectedLog.entityType === "Sample") redirectPath = `/samples/${selectedLog.entityId}`;
          if (selectedLog.entityType === "Approval") redirectPath = `/approvals/${selectedLog.entityId}`;
          if (selectedLog.entityType === "SampleRevision") redirectPath = `/revisions/${selectedLog.entityId}`;

          return (
            <div className="grid lg:grid-cols-3 gap-6 text-xs text-text-secondary font-medium">
              
              {/* Left Column - Details Drawer */}
              <div className="lg:col-span-2 space-y-5">
                
                {/* Event header info */}
                <div className="bg-navy-900 p-4 border border-white/5 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className={cn("px-2 py-0.5 border text-[9px] font-black uppercase tracking-wider rounded font-mono", style.bg, style.border, style.text)}>
                      {severity} Severity
                    </span>
                    <div className="flex items-center gap-1 text-[10px] text-text-muted font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(selectedLog.createdAt).toISOString()}
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-white font-mono">{selectedLog.action}</h4>
                    <p className="text-[10px] text-text-muted">Forensic identifier: <span className="font-mono text-white select-all">{selectedLog.id}</span></p>
                  </div>
                </div>

                {/* Diff Comparison boxes */}
                {(beforeItems.length > 0 || afterItems.length > 0) && (
                  <div className="space-y-2">
                    <h5 className="text-[10px] font-black uppercase text-text-muted tracking-wider">Before & After State Diff</h5>
                    <div className="grid sm:grid-cols-2 gap-3">
                      
                      {/* Before Box */}
                      <div className="bg-red-400/[0.02] border border-red-400/10 p-4 rounded-xl space-y-2">
                        <div className="text-[9px] font-black uppercase tracking-wider text-red-400">Previous State (Before)</div>
                        {beforeItems.map((item, idx) => (
                          <div key={idx} className="space-y-0.5 font-mono">
                            <span className="text-[9px] text-text-muted">{item.label}:</span>
                            <p className="font-bold text-red-400 text-[11px] truncate" title={item.val}>{item.val}</p>
                          </div>
                        ))}
                        {beforeItems.length === 0 && <p className="text-[10px] text-text-muted italic">No values present</p>}
                      </div>

                      {/* After Box */}
                      <div className="bg-emerald-400/[0.02] border border-emerald-400/10 p-4 rounded-xl space-y-2">
                        <div className="text-[9px] font-black uppercase tracking-wider text-emerald-400">Resulting State (After)</div>
                        {afterItems.map((item, idx) => (
                          <div key={idx} className="space-y-0.5 font-mono">
                            <span className="text-[9px] text-text-muted">{item.label}:</span>
                            <p className="font-bold text-emerald-400 text-[11px] truncate" title={item.val}>{item.val}</p>
                          </div>
                        ))}
                        {afterItems.length === 0 && <p className="text-[10px] text-text-muted italic">No values present</p>}
                      </div>

                    </div>
                  </div>
                )}

                {/* Entity Target */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-black uppercase text-text-muted tracking-wider">Affected Workflow Target</h5>
                  <div className="bg-navy-900 p-4 border border-white/5 rounded-xl flex justify-between items-center gap-4">
                    <div>
                      <p className="font-bold text-white">{selectedLog.entityType}</p>
                      <p className="text-[10px] text-text-muted font-mono mt-0.5">{selectedLog.entityId}</p>
                    </div>

                    {redirectPath && (
                      <a 
                        href={redirectPath}
                        className="bg-brand-teal text-navy-900 px-3.5 py-1.5 rounded-lg text-[10px] font-black hover:bg-brand-teal-hover transition-colors flex items-center gap-1 shrink-0"
                      >
                        Inspect Target <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Full payload terminal */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-black uppercase text-text-muted tracking-wider">Complete Cryptographic Payload</h5>
                  <div className="bg-navy-900 p-3 rounded-xl border border-white/5 font-mono text-[10px] text-brand-teal max-h-48 overflow-y-auto whitespace-pre-wrap select-all">
                    {JSON.stringify({
                      action: selectedLog.action,
                      entityType: selectedLog.entityType,
                      entityId: selectedLog.entityId,
                      timestamp: selectedLog.createdAt,
                      details: parsedDetails
                    }, null, 2)}
                  </div>
                </div>

              </div>

              {/* Right Column - Security & Context */}
              <div className="bg-navy-900 border border-white/5 p-4 rounded-2xl space-y-5">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-text-muted">Security context</h4>
                
                {/* IP Address */}
                <div className="space-y-1">
                  <span className="block text-[9px] uppercase tracking-wider text-text-muted font-bold">Client IP Address</span>
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-brand-teal" />
                    <span className="font-mono text-white text-[11px] font-bold">{selectedLog.ipAddress || "127.0.0.1"}</span>
                  </div>
                  <span className="block text-[9px] text-text-muted font-normal mt-0.5">Location: San Francisco, US (demo)</span>
                </div>

                {/* Browser context */}
                <div className="space-y-1">
                  <span className="block text-[9px] uppercase tracking-wider text-text-muted font-bold">Browser / User Agent</span>
                  <div className="flex items-start gap-2">
                    <Cpu className="w-4 h-4 text-brand-teal mt-0.5" />
                    <span className="font-mono text-[10px] text-text-secondary leading-normal break-all">{selectedLog.userAgent || "unknown"}</span>
                  </div>
                </div>

                {/* Session ID */}
                <div className="space-y-1">
                  <span className="block text-[9px] uppercase tracking-wider text-text-muted font-bold">Authentication Session</span>
                  <div className="px-3 py-1.5 bg-navy-950 border border-white/5 rounded-lg font-mono text-[10px] text-white">
                    {selectedLog.sessionToken || "—"}
                  </div>
                </div>

                {/* Escalation details */}
                <div className="space-y-1 border-t border-white/5 pt-4">
                  <span className="block text-[9px] uppercase tracking-wider text-text-muted font-bold">Risk Assessment</span>
                  <p className="text-[10px] text-text-muted leading-relaxed">
                    {severity === "CRITICAL" && "🔴 Critical Action. Bypasses normal operational constraints or modifies administrative boundaries. Requires security auditing."}
                    {severity === "HIGH_RISK" && "🟠 High Risk. Modifies workflows, integrations settings, or team member status. Monitor for unauthorized changes."}
                    {severity === "WARNING" && "🟡 Warning level action. Workspace rejection or webhook setting toggles."}
                    {severity === "INFO" && "🟢 Standard log. Regular operator activity inside project workflows."}
                  </p>
                </div>

                {/* Investigation escalation buttons */}
                <button
                  onClick={() => {
                    addToast("Audit log snapshot flagged for escalation.", "success");
                    setSelectedLog(null);
                  }}
                  className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white py-2.5 rounded-xl font-bold text-[10px] transition-colors"
                >
                  Escalate Event
                </button>
              </div>

            </div>
          );
        })()}
      </Modal>

    </div>
  );
}
