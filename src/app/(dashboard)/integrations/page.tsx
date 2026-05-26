"use client";

import React, { useEffect, useState } from 'react';
import { 
  Plug, 
  Search, 
  Filter, 
  Plus, 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Play,
  RotateCw,
  Copy,
  ChevronRight,
  Eye,
  EyeOff,
  Zap,
  Mail,
  Cloud,
  Database,
  Webhook,
  KeyRound,
  Lock,
  Settings,
  Send,
  HelpCircle,
  Trash2
} from 'lucide-react';

import { useToast } from '@/hooks/use-toast';
import { Modal } from '@/components/ui/modal';
import { PageHeader } from '@/components/ui/page-header';
import { TableSkeleton } from '@/components/ui/skeleton';
import { 
  getIntegrationsList, 
  getIntegrationLogs, 
  getWebhookSubscriptions, 
  createWebhookSubscription, 
  toggleWebhookSubscription, 
  deleteWebhookSubscription, 
  triggerIntegrationTest, 
  triggerWebhookTest, 
  retryWebhookDelivery 
} from '@/app/actions/integrations';
import { getCompanySettings, patchCompanySettings } from '@/app/actions/settings';
import { cn } from '@/lib/utils';
import { useSession } from 'next-auth/react';

// Icon map for integration categories
const integrationIcons: Record<string, any> = {
  resend: Mail,
  slack: Zap,
  s3: Cloud,
  supabase: Database,
  webhook: Webhook,
  api_keys: KeyRound,
  sso: Lock,
  erp: Settings
};

export default function IntegrationsPage() {
  const { data: session } = useSession();
  const { addToast } = useToast();

  // Navigation Drilldown State
  const [selectedIntId, setSelectedIntId] = useState<string | null>(null);
  
  // Data lists states
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [selectedInt, setSelectedInt] = useState<any | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [webhooks, setWebhooks] = useState<any[]>([]);
  
  // Configuration settings copy
  const [settings, setSettings] = useState<any | null>(null);

  // Filters & Queries
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [connectedByFilter, setConnectedByFilter] = useState("all");

  // Loaders & Actions
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  
  // Modals & Forms
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [webhookForm, setWebhookForm] = useState({
    url: "",
    events: ["approval.created"]
  });

  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Connection testing states
  const [testResult, setTestResult] = useState<any | null>(null);

  const loadList = async () => {
    try {
      setLoading(true);
      const list = await getIntegrationsList();
      setIntegrations(list);
      const settingsData = await getCompanySettings();
      setSettings(settingsData);
    } catch (err: any) {
      addToast(err.message || "Failed to load integrations", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  // Drilldown log loading
  const handleDrilldown = async (id: string) => {
    setSelectedIntId(id);
    setLogsLoading(true);
    setTestResult(null);
    try {
      const list = await getIntegrationsList();
      const current = list.find(item => item.id === id);
      setSelectedInt(current || null);
      
      const intLogs = await getIntegrationLogs(id);
      setLogs(intLogs);

      if (id === "webhook") {
        const subs = await getWebhookSubscriptions();
        setWebhooks(subs);
      }
    } catch (err: any) {
      addToast(err.message || "Failed to load details", "error");
    } finally {
      setLogsLoading(false);
    }
  };

  const refreshLogs = async () => {
    if (!selectedIntId) return;
    setLogsLoading(true);
    try {
      const intLogs = await getIntegrationLogs(selectedIntId);
      setLogs(intLogs);
    } catch (err: any) {
      addToast("Failed to reload logs", "error");
    } finally {
      setLogsLoading(false);
    }
  };

  // Create Webhook subscription
  const handleCreateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webhookForm.url) {
      addToast("Webhook URL cannot be empty", "error");
      return;
    }
    setActionLoading("create_webhook");
    try {
      await createWebhookSubscription(webhookForm.url, webhookForm.events);
      const subs = await getWebhookSubscriptions();
      setWebhooks(subs);
      setWebhookForm({ url: "", events: ["approval.created"] });
      setShowWebhookModal(false);
      addToast("Webhook subscription registered.", "success");
      handleDrilldown("webhook"); // reload logs & metrics
    } catch (err: any) {
      addToast(err.message || "Failed to register webhook", "error");
    } finally {
      setActionLoading(null);
    }
  };

  // Toggle webhook status
  const handleToggleWebhook = async (id: string, active: boolean) => {
    try {
      await toggleWebhookSubscription(id, active);
      setWebhooks(prev => prev.map(w => w.id === id ? { ...w, isActive: active } : w));
      addToast(active ? "Webhook subscription enabled" : "Webhook subscription paused", "info");
    } catch (err: any) {
      addToast(err.message || "Failed to toggle webhook", "error");
    }
  };

  // Delete Webhook subscription
  const handleDeleteWebhook = async (id: string) => {
    if (!confirm("Are you sure you want to delete this webhook subscription?")) return;
    try {
      await deleteWebhookSubscription(id);
      setWebhooks(prev => prev.filter(w => w.id !== id));
      addToast("Webhook subscription deleted.", "warning");
    } catch (err: any) {
      addToast(err.message || "Failed to delete webhook", "error");
    }
  };

  // Test Outbound webhook target
  const handleTestWebhookUrl = async (id: string) => {
    setActionLoading(`test_web_${id}`);
    try {
      const log = await triggerWebhookTest(id);
      await refreshLogs();
      if (log.status === "healthy") {
        addToast("Webhook target responded with HTTP Status 200 (Success)!", "success");
      } else {
        addToast(`Webhook failed: ${log.errorMessage}`, "error");
      }
    } catch (err: any) {
      addToast(err.message || "Ping request failed", "error");
    } finally {
      setActionLoading(null);
    }
  };

  // Save Settings Config (Left form updates credentials)
  const handleUpdateCredentials = async (section: "slack" | "resend" | "s3") => {
    if (!settings) return;
    setActionLoading(`save_${section}`);
    try {
      const masterSection = settings.integrations[section];
      await patchCompanySettings("integrations", {
        ...settings.integrations,
        [section]: { ...masterSection, enabled: true }
      });
      addToast("Credentials updated successfully", "success");
      await handleDrilldown(selectedIntId!);
    } catch (err: any) {
      addToast(err.message || "Save failed", "error");
    } finally {
      setActionLoading(null);
    }
  };

  // Test active integration configurations
  const handleTestIntegrationConfig = async (integrationId: string) => {
    if (!settings) return;
    setActionLoading(`test_${integrationId}`);
    try {
      let params = {};
      if (integrationId === "slack") params = { webhookUrl: settings.integrations.slack.webhookUrl };
      if (integrationId === "resend") params = { apiKey: settings.integrations.resend.apiKey };
      if (integrationId === "s3") params = { bucket: settings.integrations.s3.bucket, region: settings.integrations.s3.region };

      const log = await triggerIntegrationTest(integrationId, params);
      setTestResult(log);
      await refreshLogs();
      
      if (log.status === "healthy") {
        addToast(`Ping succeeded! Latency: ${log.latency}ms`, "success");
      } else {
        addToast(`Ping failed: ${log.errorMessage}`, "error");
      }
    } catch (err: any) {
      addToast(err.message || "Connection check failed", "error");
    } finally {
      setActionLoading(null);
    }
  };

  // Manual execution retry
  const handleRetryLog = async (logId: string) => {
    setActionLoading(`retry_${logId}`);
    try {
      const res = await retryWebhookDelivery(logId);
      await refreshLogs();
      if (res.status === "healthy") {
        addToast("Re-delivery complete! Consumer returned status 200.", "success");
      } else {
        addToast(`Re-delivery failed: ${res.errorMessage}`, "error");
      }
    } catch (err: any) {
      addToast(err.message || "Retry failed", "error");
    } finally {
      setActionLoading(null);
    }
  };

  // Copy helper
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Event selection checkbox toggle helper
  const handleToggleEvent = (event: string) => {
    const list = webhookForm.events.includes(event)
      ? webhookForm.events.filter(e => e !== event)
      : [...webhookForm.events, event];
    setWebhookForm({ ...webhookForm, events: list });
  };

  // Filters application
  const filteredIntegrations = integrations.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                          item.category.toLowerCase().includes(search.toLowerCase()) ||
                          item.provider.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || 
                          (statusFilter === "connected" && item.enabled) ||
                          (statusFilter === "available" && !item.enabled && item.health === "Pending Setup") ||
                          (statusFilter === "failed" && item.health === "Disconnected" || item.health === "Degraded");
    
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    const matchesConnectedBy = connectedByFilter === "all" || item.connectedBy === connectedByFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesConnectedBy;
  });

  if (loading) {
    return <TableSkeleton />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <title>Integrations Control Hub | TextileOps</title>
      <meta name="description" content="Connect Slack notifications, Resend SMTP gateways, S3 object servers, and webhook subscriptions." />
      {/* ----------------- 1. INTEGRATION LIST VIEW ----------------- */}
      {!selectedIntId ? (
        <>
          <PageHeader 
            title="Integrations Control Hub" 
            icon={Plug} 
            description="Manage external interfaces, webhook event rules, storage bindings, and audit system API gateways." 
          />

          {/* Filtering Bar */}
          <div className="flex items-center justify-between gap-4 flex-wrap pb-2">
            <div className="flex items-center gap-3 flex-wrap flex-1 max-w-4xl">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input 
                  type="text"
                  placeholder="Search interfaces..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-navy-800 border border-white/5 rounded-xl py-2.5 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-brand-teal/50 transition-all font-medium"
                />
              </div>

              <div className="flex items-center gap-2 px-3 py-2 bg-navy-800 border border-white/5 rounded-xl">
                <Filter className="w-3.5 h-3.5 text-text-muted" />
                <select 
                  value={statusFilter} 
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
                >
                  <option value="all">All statuses</option>
                  <option value="connected">Connected</option>
                  <option value="available">Available</option>
                  <option value="failed">Failing/Degraded</option>
                </select>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 bg-navy-800 border border-white/5 rounded-xl">
                <Filter className="w-3.5 h-3.5 text-text-muted" />
                <select 
                  value={categoryFilter} 
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
                >
                  <option value="all">All categories</option>
                  <option value="Notifications">Notifications</option>
                  <option value="Storage">Storage</option>
                  <option value="Communication">Communication</option>
                  <option value="APIs">APIs</option>
                  <option value="Authentication">Authentication</option>
                  <option value="ERP & Manufacturing">ERP Sync</option>
                </select>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 bg-navy-800 border border-white/5 rounded-xl">
                <Filter className="w-3.5 h-3.5 text-text-muted" />
                <select 
                  value={connectedByFilter} 
                  onChange={(e) => setConnectedByFilter(e.target.value)}
                  className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
                >
                  <option value="all">All actors</option>
                  <option value="System">System default</option>
                  <option value="—">Not setup</option>
                </select>
              </div>
            </div>
            
            <button 
              onClick={() => {
                setWebhookForm({ url: "", events: ["approval.created"] });
                setShowWebhookModal(true);
              }}
              className="bg-brand-teal text-navy-900 px-4 py-2.5 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Webhook
            </button>
          </div>

          {/* High-density operational table */}
          <div className="bg-navy-800 rounded-2xl border border-white/5 overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-white/[0.02] border-b border-white/5 text-[9px] font-black uppercase tracking-wider text-text-muted">
                  <th className="px-6 py-4">Integration service</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Connected status</th>
                  <th className="px-4 py-4">Integration health</th>
                  <th className="px-4 py-4">Activity (Calls)</th>
                  <th className="px-4 py-4">Connected by</th>
                  <th className="px-6 py-4 text-right">Last sync run</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium text-text-secondary">
                {filteredIntegrations.map((item) => {
                  const Icon = integrationIcons[item.id] || Plug;
                  
                  // Health classes
                  const healthColors: Record<string, string> = {
                    "Healthy": "text-emerald-400 bg-emerald-400/10 border-emerald-400/25",
                    "Degraded": "text-amber-400 bg-amber-400/10 border-amber-400/25",
                    "Disconnected": "text-red-400 bg-red-400/10 border-red-400/25",
                    "Pending Setup": "text-text-muted bg-white/5 border-white/5",
                  };

                  return (
                    <tr 
                      key={item.id}
                      onClick={() => handleDrilldown(item.id)}
                      className="hover:bg-white/[0.01] transition-colors cursor-pointer group"
                    >
                      <td className="px-6 py-4.5 flex items-center gap-3">
                        <div className={cn(
                          "w-9 h-9 rounded-xl flex items-center justify-center border transition-all",
                          item.enabled 
                            ? "bg-brand-teal/5 border-brand-teal/15 text-brand-teal group-hover:scale-105" 
                            : "bg-white/5 border-white/5 text-text-muted"
                        )}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-black text-xs text-white group-hover:text-brand-teal transition-colors">{item.name}</p>
                          <p className="text-[10px] text-text-muted mt-0.5">{item.provider}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4.5 font-bold text-[10px] uppercase tracking-wider text-text-muted">{item.category}</td>
                      <td className="px-4 py-4.5">
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border",
                          item.enabled ? "bg-emerald-400/5 border-emerald-400/10 text-emerald-400" : "bg-white/5 border-white/5 text-text-muted"
                        )}>
                          {item.enabled ? "Active" : "Available"}
                        </span>
                      </td>
                      <td className="px-4 py-4.5">
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border font-mono",
                          healthColors[item.health] || healthColors["Healthy"]
                        )}>
                          {item.health}
                        </span>
                      </td>
                      <td className="px-4 py-4.5 font-mono font-bold text-white">{item.usageCount} executions</td>
                      <td className="px-4 py-4.5 text-[10px] font-bold text-text-muted">{item.connectedBy}</td>
                      <td className="px-6 py-4.5 text-right font-mono text-[10px] text-text-muted">
                        {item.lastSync ? new Date(item.lastSync).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : "Never triggered"}
                      </td>
                    </tr>
                  );
                })}
                {filteredIntegrations.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-text-muted font-bold text-xs">
                      No interfaces found matching your query filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        /* ----------------- 2. INTEGRATION DETAIL WORKSPACE ----------------- */
        <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
          {/* Details header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSelectedIntId(null)}
                className="p-2.5 bg-navy-800 border border-white/5 rounded-xl hover:bg-white/5 text-text-muted hover:text-white transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-black text-white">{selectedInt?.name}</h1>
                  <span className={cn(
                    "px-2 py-0.5 text-[8px] font-black uppercase tracking-wider rounded border",
                    selectedInt?.enabled ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" : "bg-white/5 border-white/5 text-text-muted"
                  )}>
                    {selectedInt?.enabled ? "Connected" : "Inactive"}
                  </span>
                  <span className="text-[10px] text-text-muted font-mono">• Provider: {selectedInt?.provider}</span>
                </div>
                <p className="text-text-muted text-[11px] mt-1">Operational configuration environment & real-time webhook payload streams.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-right">
              <div>
                <p className="text-[9px] font-black text-text-muted uppercase">Usage Volume</p>
                <p className="text-sm font-black text-white font-mono">{selectedInt?.usageCount} runs</p>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div>
                <p className="text-[9px] font-black text-text-muted uppercase">Health Status</p>
                <p className={cn(
                  "text-xs font-black uppercase tracking-widest",
                  selectedInt?.health === "Healthy" ? "text-emerald-400" : selectedInt?.health === "Degraded" ? "text-amber-400" : "text-red-400"
                )}>{selectedInt?.health}</p>
              </div>
            </div>
          </div>

          {/* Drilldown Workspace Layout */}
          <div className="grid lg:grid-cols-5 gap-6 items-start">
            {/* Left Side: Operations & configurations */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* SLACK CONFIGURATION FORM */}
              {selectedIntId === "slack" && settings && (
                <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-5">
                  <h3 className="text-sm font-bold text-white">Slack channel bindings</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-text-secondary tracking-wider mb-1.5">Webhook URL</label>
                      <input 
                        type="password"
                        value={settings.integrations.slack.webhookUrl}
                        onChange={(e) => setSettings({
                          ...settings,
                          integrations: {
                            ...settings.integrations,
                            slack: { ...settings.integrations.slack, webhookUrl: e.target.value }
                          }
                        })}
                        placeholder="https://hooks.slack.com/services/..."
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-xs font-mono text-white focus:outline-none focus:border-brand-teal"
                      />
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <button
                        onClick={() => handleTestIntegrationConfig("slack")}
                        disabled={actionLoading === "test_slack" || !settings.integrations.slack.webhookUrl}
                        className="bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-white/10 text-white transition-colors flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {actionLoading === "test_slack" ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                        Ping Webhook
                      </button>

                      <button
                        onClick={() => handleUpdateCredentials("slack")}
                        disabled={actionLoading === "save_slack"}
                        className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl text-xs font-black hover:bg-brand-teal-hover transition-colors"
                      >
                        {actionLoading === "save_slack" ? "Saving..." : "Save Config"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* RESEND CONFIGURATION FORM */}
              {selectedIntId === "resend" && settings && (
                <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-5">
                  <h3 className="text-sm font-bold text-white">Resend SMTP gateway</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-text-secondary tracking-wider mb-1.5">Resend API Key</label>
                      <input 
                        type="password"
                        value={settings.integrations.resend.apiKey}
                        onChange={(e) => setSettings({
                          ...settings,
                          integrations: {
                            ...settings.integrations,
                            resend: { ...settings.integrations.resend, apiKey: e.target.value }
                          }
                        })}
                        placeholder="re_..."
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-xs font-mono text-white focus:outline-none focus:border-brand-teal"
                      />
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <button
                        onClick={() => handleTestIntegrationConfig("resend")}
                        disabled={actionLoading === "test_resend" || !settings.integrations.resend.apiKey}
                        className="bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-white/10 text-white transition-colors flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {actionLoading === "test_resend" ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                        Send Test Ping
                      </button>

                      <button
                        onClick={() => handleUpdateCredentials("resend")}
                        disabled={actionLoading === "save_resend"}
                        className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl text-xs font-black hover:bg-brand-teal-hover transition-colors"
                      >
                        {actionLoading === "save_resend" ? "Saving..." : "Save Config"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* AWS S3 CONFIGURATION FORM */}
              {selectedIntId === "s3" && settings && (
                <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-5">
                  <h3 className="text-sm font-bold text-white">S3 Object server bucket</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-text-secondary tracking-wider mb-1.5">AWS S3 Bucket</label>
                      <input 
                        type="text"
                        value={settings.integrations.s3.bucket}
                        onChange={(e) => setSettings({
                          ...settings,
                          integrations: {
                            ...settings.integrations,
                            s3: { ...settings.integrations.s3, bucket: e.target.value }
                          }
                        })}
                        placeholder="my-techpack-store"
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-brand-teal"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-text-secondary tracking-wider mb-1.5">S3 Region</label>
                      <select 
                        value={settings.integrations.s3.region}
                        onChange={(e) => setSettings({
                          ...settings,
                          integrations: {
                            ...settings.integrations,
                            s3: { ...settings.integrations.s3, region: e.target.value }
                          }
                        })}
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-brand-teal"
                      >
                        <option value="us-east-1">us-east-1 (N. Virginia)</option>
                        <option value="us-west-2">us-west-2 (Oregon)</option>
                        <option value="eu-west-1">eu-west-1 (Ireland)</option>
                        <option value="ap-south-1">ap-south-1 (Mumbai)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <button
                      onClick={() => handleTestIntegrationConfig("s3")}
                      disabled={actionLoading === "test_s3" || !settings.integrations.s3.bucket}
                      className="bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-white/10 text-white transition-colors flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {actionLoading === "test_s3" ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                      Verify Bucket
                    </button>

                    <button
                      onClick={() => handleUpdateCredentials("s3")}
                      disabled={actionLoading === "save_s3"}
                      className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl text-xs font-black hover:bg-brand-teal-hover transition-colors"
                    >
                      {actionLoading === "save_s3" ? "Saving..." : "Save Config"}
                    </button>
                  </div>
                </div>
              )}

              {/* OUTBOUND WEBHOOK SUBSCRIPTIONS LIST */}
              {selectedIntId === "webhook" && (
                <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white">Webhook subscriptions</h3>
                    <button 
                      onClick={() => {
                        setWebhookForm({ url: "", events: ["approval.created"] });
                        setShowWebhookModal(true);
                      }}
                      className="bg-brand-teal/10 hover:bg-brand-teal/20 text-brand-teal px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Register subscription
                    </button>
                  </div>

                  <div className="divide-y divide-white/5">
                    {webhooks.map((sub) => (
                      <div key={sub.id} className="py-4 flex justify-between items-center gap-4 flex-wrap">
                        <div className="space-y-1.5 flex-1 min-w-[200px]">
                          <div className="flex items-center gap-2">
                            <code className="text-xs font-mono font-bold text-text-secondary select-all">{sub.url}</code>
                            <span className={cn(
                              "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border",
                              sub.isActive ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" : "bg-white/5 border-white/5 text-text-muted"
                            )}>
                              {sub.isActive ? "Active" : "Paused"}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {sub.events.map((e: string) => (
                              <span key={e} className="px-2 py-0.5 bg-navy-900 border border-white/5 rounded-full text-[9px] font-mono text-text-muted">
                                {e}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() => handleTestWebhookUrl(sub.id)}
                            disabled={actionLoading === `test_web_${sub.id}`}
                            className="px-2.5 py-1.5 bg-white/5 border border-white/10 rounded-lg text-text-muted hover:text-white text-[10px] font-bold transition-all flex items-center gap-1"
                          >
                            {actionLoading === `test_web_${sub.id}` ? <RotateCw className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                            Send test
                          </button>
                          
                          <div 
                            onClick={() => handleToggleWebhook(sub.id, !sub.isActive)}
                            className={cn(
                              "w-10 h-5 rounded-full p-0.5 cursor-pointer transition-all flex items-center",
                              sub.isActive ? 'bg-brand-teal justify-end' : 'bg-navy-900 border border-white/10 justify-start'
                            )}
                          >
                            <div className="w-3.5 h-3.5 bg-white rounded-full shadow" />
                          </div>

                          <button
                            onClick={() => handleDeleteWebhook(sub.id)}
                            className="p-1.5 bg-red-400/5 border border-red-400/10 text-red-400 hover:bg-red-400/15 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {webhooks.length === 0 && (
                      <div className="text-center py-6 text-text-muted font-bold text-xs">
                        No active outgoing webhook subscriptions.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* INBOUND API KEYS WORKSPACE */}
              {selectedIntId === "api_keys" && (
                <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-brand-teal" /> Inbound API boundaries
                  </h3>
                  <p className="text-[11px] text-text-muted leading-relaxed">
                    To generate, rotate, or modify scopes of API keys used by external ERP systems or automated web pipelines, go to the Access tab in company settings.
                  </p>
                  
                  <div className="border border-white/5 rounded-xl p-4 bg-navy-900/50 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-bold text-white">Manage Inbound Keys</p>
                      <p className="text-[10px] text-text-muted">Navigate to Workspace Settings to manage keys and scopes.</p>
                    </div>
                    <a 
                      href="/settings"
                      className="bg-brand-teal text-navy-900 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider hover:bg-brand-teal-hover transition-colors"
                    >
                      Settings access
                    </a>
                  </div>
                </div>
              )}

              {/* SSO / SAML PLACEHOLDER WORKSPACE */}
              {selectedIntId === "sso" && (
                <div className="bg-navy-800 rounded-2xl border border-white/5 p-8 text-center space-y-4">
                  <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto text-brand-teal">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h3 className="text-sm font-bold text-white">Single Sign-On (SAML / OIDC)</h3>
                    <p className="text-xs text-text-muted leading-relaxed">
                      Enforce Google Workspace, Okta, Microsoft Azure AD, or custom SAML 2.0 authorization rules on your company domain.
                    </p>
                    <div className="pt-2">
                      <span className="px-3 py-1 bg-brand-teal/10 border border-brand-teal/20 text-brand-teal text-[9px] font-black uppercase tracking-wider rounded-full">
                        Enterprise exclusive addon
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ERP SYNC PLACEHOLDER WORKSPACE */}
              {selectedIntId === "erp" && (
                <div className="bg-navy-800 rounded-2xl border border-white/5 p-8 text-center space-y-4">
                  <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto text-brand-teal">
                    <Settings className="w-6 h-6" />
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h3 className="text-sm font-bold text-white">ERP Synchronizer (SAP / NetSuite)</h3>
                    <p className="text-xs text-text-muted leading-relaxed">
                      Synchronize production lines, vendor bills, client approvals, and item catalogs directly with enterprise accounting.
                    </p>
                    <div className="pt-2">
                      <span className="px-3 py-1 bg-brand-teal/10 border border-brand-teal/20 text-brand-teal text-[9px] font-black uppercase tracking-wider rounded-full">
                        Developer preview coming soon
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* SUPABASE PLACEHOLDER WORKSPACE */}
              {selectedIntId === "supabase" && (
                <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-4 text-center">
                  <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                    <Database className="w-6 h-6" />
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h3 className="text-sm font-bold text-white">Supabase Cloud Database</h3>
                    <p className="text-xs text-text-muted leading-relaxed">
                      Core datastore and system storage bucket integration. Database connection parameters are managed directly by TextileOps global environment configuration.
                    </p>
                    <div className="pt-1.5">
                      <span className="px-2 py-0.5 bg-emerald-400/10 border border-emerald-400/25 text-emerald-400 text-[9px] font-black uppercase tracking-widest rounded">
                        Healthy & Active
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Connection Check Output logs */}
              {testResult && (
                <div className={cn(
                  "p-5 rounded-2xl border flex gap-4 items-start animate-in zoom-in-95 duration-200",
                  testResult.status === "healthy" 
                    ? "bg-emerald-400/5 border-emerald-400/15 text-emerald-400" 
                    : "bg-red-400/5 border-red-400/15 text-red-400"
                )}>
                  {testResult.status === "healthy" ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  )}
                  <div className="text-xs space-y-2">
                    <p className="font-black uppercase tracking-wider">
                      Connection ping test {testResult.status === "healthy" ? "passed" : "failed"}
                    </p>
                    <div className="grid grid-cols-2 gap-4 font-mono text-[10px] text-text-muted">
                      <div>Latency: <span className="text-white font-bold">{testResult.latency}ms</span></div>
                      <div>Status: <span className="text-white font-bold">{testResult.status.toUpperCase()}</span></div>
                    </div>
                    {testResult.errorMessage && (
                      <p className="font-mono text-[10px] bg-red-950/20 p-2.5 rounded border border-red-400/10 mt-1 max-w-xl break-all">
                        Error: {testResult.errorMessage}
                      </p>
                    )}
                    {testResult.response && (
                      <div className="space-y-1">
                        <p className="text-[9px] uppercase tracking-wider text-text-muted font-bold">Response Payload</p>
                        <pre className="font-mono text-[10px] bg-navy-950/30 p-2.5 rounded border border-white/5 overflow-x-auto text-text-secondary max-w-xl">
                          {JSON.stringify(JSON.parse(testResult.response), null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* Right Side: Log terminal & event history */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-text-muted">Operational execution logs</h3>
                    <p className="text-[9px] text-text-muted">Recent TCP handshakes & sync results</p>
                  </div>
                  <button 
                    onClick={refreshLogs}
                    disabled={logsLoading}
                    className="p-1.5 bg-white/5 border border-white/10 rounded-lg text-text-muted hover:text-white transition-all disabled:opacity-50"
                  >
                    <RotateCw className={cn("w-3.5 h-3.5", logsLoading && "animate-spin")} />
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[550px] overflow-y-auto pr-1">
                  {logs.map((log) => {
                    const expanded = expandedLogId === log.id;
                    return (
                      <div 
                        key={log.id}
                        className={cn(
                          "border rounded-xl p-3.5 transition-all text-xs",
                          expanded ? "bg-navy-900 border-white/10" : "bg-navy-900/40 border-white/5 hover:border-white/10"
                        )}
                      >
                        {/* Summary line */}
                        <div 
                          onClick={() => setExpandedLogId(expanded ? null : log.id)}
                          className="flex justify-between items-center gap-3 cursor-pointer select-none"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className={cn(
                                "w-2 h-2 rounded-full",
                                log.status === "healthy" ? "bg-emerald-400" : log.status === "degraded" ? "bg-amber-400" : "bg-red-400"
                              )} />
                              <span className="font-bold text-white font-mono text-[11px]">{log.action}</span>
                            </div>
                            <p className="text-[10px] text-text-muted font-mono">{new Date(log.createdAt).toLocaleTimeString()}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-text-muted">{log.latency}ms</span>
                            <span className={cn(
                              "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider font-mono",
                              log.status === "healthy" ? "text-emerald-400" : log.status === "degraded" ? "text-amber-400" : "text-red-400"
                            )}>
                              {log.status}
                            </span>
                          </div>
                        </div>

                        {/* Expanded details */}
                        {expanded && (
                          <div className="mt-4 pt-4 border-t border-white/5 space-y-4 animate-in fade-in duration-200">
                            {log.errorMessage && (
                              <div className="p-2.5 bg-red-400/5 border border-red-400/10 text-red-400 font-mono text-[10px] rounded leading-relaxed break-all">
                                <strong>Error:</strong> {log.errorMessage}
                              </div>
                            )}

                            {log.payload && (
                              <div className="space-y-1">
                                <div className="flex justify-between items-center">
                                  <span className="text-[9px] uppercase tracking-wider text-text-muted font-bold">Request Payload</span>
                                  <button 
                                    onClick={() => handleCopy(log.payload)}
                                    className="text-[10px] text-brand-teal hover:underline flex items-center gap-1 font-bold"
                                  >
                                    {copiedText === log.payload ? "Copied!" : "Copy payload"}
                                  </button>
                                </div>
                                <pre className="p-2.5 bg-navy-950 border border-white/5 rounded text-[10px] font-mono overflow-x-auto text-text-secondary max-w-full">
                                  {JSON.stringify(JSON.parse(log.payload), null, 2)}
                                </pre>
                              </div>
                            )}

                            {log.response && (
                              <div className="space-y-1">
                                <span className="text-[9px] uppercase tracking-wider text-text-muted font-bold block">Response</span>
                                <pre className="p-2.5 bg-navy-950 border border-white/5 rounded text-[10px] font-mono overflow-x-auto text-text-secondary max-w-full">
                                  {log.response.startsWith("{") || log.response.startsWith("[") 
                                    ? JSON.stringify(JSON.parse(log.response), null, 2)
                                    : log.response}
                                </pre>
                              </div>
                            )}

                            {/* Manual Retry Action (For Failed Webhooks/Emails) */}
                            {log.status === "failed" && (
                              <div className="flex justify-end pt-1">
                                <button
                                  onClick={() => handleRetryLog(log.id)}
                                  disabled={actionLoading === `retry_${log.id}`}
                                  className="bg-brand-teal text-navy-900 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider hover:bg-brand-teal-hover transition-colors flex items-center gap-1 disabled:opacity-50"
                                >
                                  {actionLoading === `retry_${log.id}` ? (
                                    <RotateCw className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <RotateCw className="w-3 h-3" />
                                  )}
                                  Retry delivery
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {logs.length === 0 && (
                    <div className="text-center py-8 text-text-muted font-bold text-xs">
                      No operational logs recorded for this service.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Outbound Webhook Setup Modal */}
      <Modal isOpen={showWebhookModal} onClose={() => setShowWebhookModal(false)} title="Register outgoing webhook subscription">
        <form onSubmit={handleCreateWebhook} className="space-y-6">
          <div>
            <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Target Endpoint URL</label>
            <input 
              type="url"
              required
              placeholder="https://my-endpoint.com/webhooks"
              value={webhookForm.url}
              onChange={(e) => setWebhookForm({ ...webhookForm, url: e.target.value })}
              className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-xs font-mono text-white focus:outline-none focus:border-brand-teal"
            />
            <p className="text-[10px] text-text-muted mt-1.5">TextileOps will fire POST requests with JSON payloads to this address.</p>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Subscribe to events</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-text-secondary">
              {[
                { id: "approval.created", name: "Approval Created" },
                { id: "revision.requested", name: "Revision Requested" },
                { id: "task.overdue", name: "Task Overdue Alert" },
                { id: "project.blocked", name: "Project Blocked Trigger" },
                { id: "document.uploaded", name: "Document Uploaded" }
              ].map(event => {
                const active = webhookForm.events.includes(event.id);
                return (
                  <div 
                    key={event.id}
                    onClick={() => handleToggleEvent(event.id)}
                    className={cn(
                      "flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer select-none transition-all",
                      active ? "bg-brand-teal/5 border-brand-teal/20 text-white font-bold" : "bg-navy-900 border-white/5 hover:border-white/10"
                    )}
                  >
                    <input 
                      type="checkbox"
                      checked={active}
                      readOnly
                      className="w-4 h-4 rounded border-white/10 text-brand-teal bg-navy-900 outline-none focus:ring-transparent accent-brand-teal"
                    />
                    <span>{event.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button"
              onClick={() => setShowWebhookModal(false)}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-text-muted hover:text-white"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={actionLoading === "create_webhook"}
              className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-colors"
            >
              {actionLoading === "create_webhook" ? "Registering..." : "Add Subscription"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
