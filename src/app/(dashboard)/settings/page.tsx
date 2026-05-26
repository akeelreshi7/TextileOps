"use client";

import React, { useEffect, useState } from 'react';
import { 
  Building, 
  Users, 
  Shield, 
  CheckSquare, 
  GitBranch, 
  Bell, 
  HardDrive, 
  ExternalLink, 
  Truck, 
  Plug, 
  CreditCard, 
  Lock, 
  Activity, 
  KeyRound, 
  Paintbrush, 
  Sliders,
  Upload,
  CheckCircle2,
  Mail,
  Plus,
  Trash2,
  X,
  Search,
  Filter,
  Download,
  AlertTriangle,
  RefreshCw,
  Copy,
  Eye,
  EyeOff
} from 'lucide-react';

import { useToast } from '@/hooks/use-toast';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  getCompanySettings, 
  patchCompanySettings, 
  getCompanyTeam, 
  inviteUser, 
  toggleUserStatus, 
  updateUserRole,
  getCompanyApiKeys,
  generateApiKey,
  deleteApiKey,
  getAuditLogs,
  testSlackWebhook,
  testResendIntegration,
  testS3Integration
} from '@/app/actions/settings';
import { CompanySettings, CompanySettingsSectionKey } from '@/types/settings';
import { cn } from '@/lib/utils';
import { useSession } from 'next-auth/react';

// Setup categories to organize 16 tabs
const TAB_GROUPS = [
  {
    label: "ORGANIZATION",
    items: [
      { name: "Company", icon: Building, sectionKey: "company" },
      { name: "Branding", icon: Paintbrush, sectionKey: "branding" },
      { name: "System Preferences", icon: Sliders, sectionKey: "systemPreferences" },
    ]
  },
  {
    label: "ACCESS & SECURITY",
    items: [
      { name: "Users & Roles", icon: Users, sectionKey: null },
      { name: "Permissions", icon: Shield, sectionKey: "permissions" },
      { name: "API Keys", icon: KeyRound, sectionKey: null },
      { name: "Security", icon: Lock, sectionKey: "security" },
    ]
  },
  {
    label: "OPERATIONS",
    items: [
      { name: "Approval Rules", icon: CheckSquare, sectionKey: "approvalRules" },
      { name: "Workflow Settings", icon: GitBranch, sectionKey: "workflows" },
      { name: "Documents & Storage", icon: HardDrive, sectionKey: "documents" },
    ]
  },
  {
    label: "PORTALS",
    items: [
      { name: "Client Portal", icon: ExternalLink, sectionKey: "clientPortal" },
      { name: "Vendor Portal", icon: Truck, sectionKey: "vendorPortal" },
    ]
  },
  {
    label: "SYSTEM & METRICS",
    items: [
      { name: "Integrations", icon: Plug, sectionKey: "integrations" },
      { name: "Audit & Compliance", icon: Activity, sectionKey: null },
      { name: "Billing", icon: CreditCard, sectionKey: "billing" },
    ]
  }
];

export default function SettingsPage() {
  const { data: session } = useSession();
  const { addToast } = useToast();

  // Navigation state
  const [activeTab, setActiveTab] = useState("Company");

  // Core Data States
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [team, setTeam] = useState<any[]>([]);
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Loading States
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingConnection, setTestingConnection] = useState<string | null>(null);

  // Forms States
  const [inviteForm, setInviteForm] = useState({ name: "", email: "", role: "coordinator" });
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>(["READ_ONLY"]);
  const [generatedKeyData, setGeneratedKeyData] = useState<{ rawKey: string } | null>(null);

  // Search/Filters
  const [permissionSearch, setPermissionSearch] = useState("");
  const [auditSearch, setAuditSearch] = useState("");
  const [auditFilter, setAuditFilter] = useState("all");

  // Modals
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    action: () => Promise<void>;
    danger: boolean;
  }>({
    open: false,
    title: "",
    message: "",
    action: async () => {},
    danger: false
  });

  const [mfaModal, setMfaModal] = useState({
    open: false,
    step: "qr" as "qr" | "verify" | "recovery",
    code: "",
    recoveryCodes: ["ABCD-1234", "EFGH-5678", "IJKL-9012", "MNOP-3456"]
  });

  // Active Login Devices (Simulation)
  const [activeSessions, setActiveSessions] = useState([
    { id: "1", device: "Chrome / Windows 11 (This session)", location: "New York, USA", ip: "192.168.1.45", lastActive: "Just now" },
    { id: "2", device: "Safari / iPhone 15 Pro", location: "New York, USA", ip: "172.56.21.90", lastActive: "3 hours ago" },
    { id: "3", device: "Desktop App / macOS", location: "Montreal, Canada", ip: "204.93.15.22", lastActive: "2 days ago" }
  ]);

  // Load all initial page data
  const loadData = async () => {
    try {
      setLoading(true);
      const settingsData = await getCompanySettings();
      setSettings(settingsData);

      const teamData = await getCompanyTeam();
      setTeam(teamData);

      const keysData = await getCompanyApiKeys();
      setApiKeys(keysData);

      const logsData = await getAuditLogs();
      setAuditLogs(logsData);
    } catch (error: any) {
      addToast(error.message || "Failed to load settings data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sync data on tab change if needed
  useEffect(() => {
    if (activeTab === "Audit & Compliance") {
      getAuditLogs(auditSearch, auditFilter).then(setAuditLogs);
    } else if (activeTab === "Users & Roles") {
      getCompanyTeam().then(setTeam);
    } else if (activeTab === "API Keys") {
      getCompanyApiKeys().then(setApiKeys);
    }
  }, [activeTab]);

  // Handle setting saves (saves only the specific section being modified)
  const handleSaveSection = async (section: CompanySettingsSectionKey, updatedSectionData: any) => {
    if (!settings) return;
    setSaving(true);
    try {
      const newSettings = await patchCompanySettings(section, updatedSectionData);
      setSettings(newSettings);
      addToast(`${section.charAt(0).toUpperCase() + section.slice(1)} settings updated successfully`, "success");
    } catch (error: any) {
      console.error(error);
      addToast(error.message || "Failed to save settings", "error");
    } finally {
      setSaving(false);
    }
  };

  // Open confirmation modal for dangerous settings changes
  const triggerDangerousAction = (title: string, message: string, action: () => Promise<void>) => {
    setConfirmModal({
      open: true,
      title,
      message,
      action: async () => {
        try {
          await action();
          setConfirmModal(prev => ({ ...prev, open: false }));
        } catch (error: any) {
          addToast(error.message || "Action failed", "error");
        }
      },
      danger: true
    });
  };

  // API Key creation
  const handleGenerateKey = async () => {
    if (!newKeyName.trim()) {
      addToast("API Key name is required", "error");
      return;
    }
    try {
      const result = await generateApiKey(newKeyName, newKeyScopes);
      setApiKeys(prev => [result, ...prev]);
      setGeneratedKeyData(result);
      setNewKeyName("");
      addToast("API key generated successfully!", "success");
    } catch (error: any) {
      addToast(error.message || "Failed to generate key", "error");
    }
  };

  // API Key deletion
  const handleDeleteKey = async (id: string, name: string) => {
    triggerDangerousAction(
      "Delete API Key",
      `Are you sure you want to delete the API key "${name}"? Any systems currently using this key will immediately lose access.`,
      async () => {
        await deleteApiKey(id);
        setApiKeys(prev => prev.filter(k => k.id !== id));
        addToast("API key revoked", "info");
      }
    );
  };

  // User Invites
  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteForm.name || !inviteForm.email) {
      addToast("Name and email are required", "error");
      return;
    }
    try {
      await inviteUser(inviteForm.email, inviteForm.name, inviteForm.role);
      const teamData = await getCompanyTeam();
      setTeam(teamData);
      setInviteForm({ name: "", email: "", role: "coordinator" });
      addToast("User invitation sent successfully", "success");
    } catch (error: any) {
      addToast(error.message || "Failed to invite user", "error");
    }
  };

  // User Status Toggle (Deactivation is dangerous)
  const handleToggleUserActive = async (userId: string, currentActive: boolean, name: string) => {
    if (currentActive) {
      triggerDangerousAction(
        "Deactivate User Account",
        `Are you sure you want to deactivate "${name}"? They will be immediately signed out and locked out of TextileOps.`,
        async () => {
          await toggleUserStatus(userId, false);
          setTeam(prev => prev.map(u => u.id === userId ? { ...u, isActive: false } : u));
          addToast(`User ${name} has been deactivated.`, "warning");
        }
      );
    } else {
      await toggleUserStatus(userId, true);
      setTeam(prev => prev.map(u => u.id === userId ? { ...u, isActive: true } : u));
      addToast(`User ${name} has been activated.`, "success");
    }
  };

  // User Role Modification
  const handleRoleChange = async (userId: string, newRole: string, name: string) => {
    triggerDangerousAction(
      "Modify User Permissions",
      `Are you sure you want to change the role of "${name}" to "${newRole.toUpperCase()}"? This updates their operational security boundaries.`,
      async () => {
        await updateUserRole(userId, newRole);
        setTeam(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
        addToast(`Role updated for ${name}`, "success");
      }
    );
  };

  // Integration validation triggers
  const handleTestSlack = async (url: string) => {
    setTestingConnection("slack");
    const res = await testSlackWebhook(url);
    setTestingConnection(null);
    if (res.success) {
      addToast(res.message, "success");
    } else {
      addToast(res.message, "error");
    }
  };

  const handleTestResend = async (key: string) => {
    setTestingConnection("resend");
    const res = await testResendIntegration(key);
    setTestingConnection(null);
    if (res.success) {
      addToast(res.message, "success");
    } else {
      addToast(res.message, "error");
    }
  };

  const handleTestS3 = async (bucket: string, region: string) => {
    setTestingConnection("s3");
    const res = await testS3Integration(bucket, region);
    setTestingConnection(null);
    if (res.success) {
      addToast(res.message, "success");
    } else {
      addToast(res.message, "error");
    }
  };

  // Refresh logs
  const handleSearchLogs = async () => {
    const logs = await getAuditLogs(auditSearch, auditFilter);
    setAuditLogs(logs);
  };

  useEffect(() => {
    if (activeTab === "Audit & Compliance") {
      handleSearchLogs();
    }
  }, [auditSearch, auditFilter]);

  if (loading || !settings) {
    return (
      <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-pulse">
        <title>Workspace Control Settings | TextileOps</title>
        <meta name="description" content="Configure RBAC permissions, invite team members, adjust default project stages, and rotate API keys." />
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <Skeleton className="h-5 w-40 rounded-full bg-white/[0.05]" />
              <Skeleton className="h-4.5 w-64 bg-white/[0.03]" />
            </div>
            <Skeleton className="h-8 w-80 bg-white/[0.06]" />
            <Skeleton className="h-4 w-full max-w-2xl bg-white/[0.03]" />
          </div>
        </div>

        {/* Sidebar + Panel Split */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Skeletons */}
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, gIdx) => (
              <div key={gIdx} className="space-y-2">
                <Skeleton className="h-3 w-28 bg-white/[0.04] px-4" />
                <div className="space-y-1">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full rounded-xl bg-white/[0.03]" />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Content Form Skeletons */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
              <div className="space-y-2">
                <Skeleton className="h-6 w-48 bg-white/[0.05]" />
                <Skeleton className="h-4 w-96 bg-white/[0.03]" />
              </div>
              <div className="grid md:grid-cols-2 gap-6 pt-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-32 bg-white/[0.04]" />
                    <Skeleton className="h-11 w-full rounded-xl bg-white/[0.03]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-brand-teal/15 text-brand-teal text-[10px] font-black uppercase tracking-widest rounded-full border border-brand-teal/20">
              Operational Control Layer
            </span>
            <span className="text-xs text-text-muted">
              v{settings.settingsVersion} • Last updated by {settings.updatedBy} at {new Date(settings.updatedAt).toLocaleTimeString()}
            </span>
          </div>
          <h1 className="text-[28px] font-bold tracking-tight mb-2 mt-2">Workspace settings</h1>
          <p className="text-text-muted text-sm max-w-2xl">
            Configure system configurations, access matrices, approval workflows, portal branding, and security boundaries.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="space-y-6">
          {TAB_GROUPS.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1.5">
              <h3 className="text-[10px] font-black tracking-[0.2em] text-text-muted/65 px-4">
                {group.label}
              </h3>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActiveTab(item.name);
                      setGeneratedKeyData(null);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all border outline-none text-left",
                      activeTab === item.name
                        ? "bg-brand-teal/10 text-brand-teal border-brand-teal/15 font-black shadow-md shadow-brand-teal/5"
                        : "text-text-muted border-transparent hover:text-white hover:bg-white/5"
                    )}
                  >
                    <item.icon className={cn("w-4.5 h-4.5", activeTab === item.name ? "text-brand-teal animate-pulse" : "text-text-muted/70")} />
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Configurations Form Panel */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* 1. COMPANY SETTINGS */}
          {activeTab === "Company" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">Company profile</h2>
                  <p className="text-xs text-text-muted">Define company metadata and defaults for manufacturing stages.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Company Name</label>
                    <input 
                      type="text" 
                      value={settings.company.name} 
                      onChange={(e) => setSettings({
                        ...settings,
                        company: { ...settings.company, name: e.target.value }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Primary Website</label>
                    <input 
                      type="text" 
                      value={settings.company.logoUrl || ""} 
                      onChange={(e) => setSettings({
                        ...settings,
                        company: { ...settings.company, logoUrl: e.target.value }
                      })}
                      placeholder="https://example.com"
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Timezone</label>
                    <select 
                      value={settings.company.timezone}
                      onChange={(e) => setSettings({
                        ...settings,
                        company: { ...settings.company, timezone: e.target.value }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium"
                    >
                      <option value="UTC">UTC (GMT)</option>
                      <option value="America/New_York">EST (Eastern Standard Time)</option>
                      <option value="America/Los_Angeles">PST (Pacific Standard Time)</option>
                      <option value="Europe/London">GMT/BST (London)</option>
                      <option value="Asia/Kolkata">IST (Indian Standard Time)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Default Currency</label>
                    <select 
                      value={settings.company.currency}
                      onChange={(e) => setSettings({
                        ...settings,
                        company: { ...settings.company, currency: e.target.value }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="INR">INR (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Operational Region</label>
                    <input 
                      type="text" 
                      value={settings.company.operationalRegion} 
                      onChange={(e) => setSettings({
                        ...settings,
                        company: { ...settings.company, operationalRegion: e.target.value }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Sample Numbering Format</label>
                    <input 
                      type="text" 
                      value={settings.company.sampleNumberingRules} 
                      onChange={(e) => setSettings({
                        ...settings,
                        company: { ...settings.company, sampleNumberingRules: e.target.value }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm font-mono text-white focus:border-brand-teal outline-none transition-colors" 
                    />
                  </div>
                </div>
              </div>

              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Default project stages</h2>
                  <p className="text-xs text-text-muted">Edit defaults stages of standard production lines.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {settings.company.defaultProjectStages.map((stage, idx) => (
                    <span key={idx} className="bg-navy-900 px-3.5 py-1.5 border border-white/5 rounded-full text-xs font-mono text-text-secondary flex items-center gap-2">
                      {stage}
                      <button 
                        onClick={() => {
                          const stages = settings.company.defaultProjectStages.filter((_, i) => i !== idx);
                          setSettings({ ...settings, company: { ...settings.company, defaultProjectStages: stages } });
                        }}
                        className="hover:text-red-400 text-text-muted transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                  <button 
                    onClick={() => {
                      const newStage = prompt("Enter new project stage:");
                      if (newStage) {
                        const stages = [...settings.company.defaultProjectStages, newStage.toUpperCase().replace(/\s+/g, '_')];
                        setSettings({ ...settings, company: { ...settings.company, defaultProjectStages: stages } });
                      }
                    }}
                    className="bg-brand-teal/10 border border-dashed border-brand-teal/20 text-brand-teal px-3.5 py-1.5 rounded-full text-xs font-bold hover:bg-brand-teal/20 flex items-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Stage
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("company", settings.company)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 2. USERS & ROLES */}
          {activeTab === "Users & Roles" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              {/* Invite User Form */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">Invite new member</h2>
                  <p className="text-xs text-text-muted">Send authorization invites to add users to your company organization.</p>
                </div>
                
                <form onSubmit={handleInviteUser} className="grid md:grid-cols-4 gap-4 items-end">
                  <div className="md:col-span-1">
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Full Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. John Doe"
                      value={inviteForm.name}
                      onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Email Address</label>
                    <input 
                      type="email" 
                      placeholder="e.g. john@textileops.com"
                      value={inviteForm.email}
                      onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">System Role</label>
                    <div className="flex gap-2">
                      <select 
                        value={inviteForm.role}
                        onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium"
                      >
                        <option value="coordinator">Coordinator</option>
                        <option value="sales">Sales Representative</option>
                        <option value="production">Production Planner</option>
                        <option value="qa">QA Inspector</option>
                        <option value="admin">Administrator</option>
                      </select>
                      <button 
                        type="submit"
                        className="bg-brand-teal text-navy-900 px-4 py-2.5 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-1.5 shrink-0"
                      >
                        <Plus className="w-4 h-4" /> Send
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Team Members List */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">Active company directory</h2>
                  <p className="text-xs text-text-muted">Manage active user accounts, security roles, and system logins.</p>
                </div>

                <div className="divide-y divide-white/5">
                  {team.map((user) => (
                    <div key={user.id} className="py-4 flex justify-between items-center flex-wrap gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-xs text-brand-teal">
                          {user.name ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : "U"}
                        </div>
                        <div>
                          <p className="text-xs font-black flex items-center gap-2">
                            {user.name}
                            {!user.isActive && (
                              <span className="px-2 py-0.5 bg-red-400/10 border border-red-400/20 text-red-400 text-[8px] font-black rounded uppercase tracking-wider">
                                Deactivated
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-text-muted font-medium">{user.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {/* Change Role Selector */}
                        {session?.user?.id !== user.id && (
                          <select 
                            value={user.role}
                            onChange={(e) => handleRoleChange(user.id, e.target.value, user.name)}
                            disabled={!user.isActive}
                            className="bg-navy-900 border border-white/10 rounded-lg py-1.5 px-3 text-[10px] text-text-secondary outline-none focus:border-brand-teal disabled:opacity-50"
                          >
                            <option value="coordinator">Coordinator</option>
                            <option value="sales">Sales</option>
                            <option value="production">Production</option>
                            <option value="qa">QA</option>
                            <option value="admin">Admin</option>
                          </select>
                        )}

                        <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-black text-text-muted uppercase tracking-wider border border-white/5">
                          {user.role}
                        </span>

                        {/* Status Toggle Button (Admin only action) */}
                        {session?.user?.id !== user.id && (
                          <button
                            onClick={() => handleToggleUserActive(user.id, user.isActive, user.name)}
                            className={cn(
                              "text-[10px] font-black px-3 py-1.5 rounded-lg border transition-all uppercase tracking-wider",
                              user.isActive 
                                ? "border-red-400/10 bg-red-400/5 hover:bg-red-400/15 text-red-400"
                                : "border-emerald-400/10 bg-emerald-400/5 hover:bg-emerald-400/15 text-emerald-400"
                            )}
                          >
                            {user.isActive ? "Deactivate" : "Activate"}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. PERMISSIONS (RBAC) */}
          {activeTab === "Permissions" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">RBAC security boundaries</h2>
                    <p className="text-xs text-text-muted">Define feature modules and operation access for company roles.</p>
                  </div>
                  <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input 
                      type="text" 
                      placeholder="Search permissions..."
                      value={permissionSearch}
                      onChange={(e) => setPermissionSearch(e.target.value)}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white focus:border-brand-teal outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Collapsible Permission Grid */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-navy-900/50">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-navy-900 border-b border-white/5 text-[10px] font-black uppercase tracking-wider text-text-muted">
                        <th className="px-6 py-4 w-1/3">Configured Action Rights</th>
                        {["admin", "sales", "coordinator", "production", "qa", "client"].map(role => (
                          <th key={role} className="px-4 py-4 text-center">{role}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-xs">
                      {/* Module Access Title */}
                      <tr className="bg-white/[0.01]">
                        <td colSpan={7} className="px-6 py-2.5 text-[9px] font-black text-brand-teal uppercase tracking-widest bg-navy-950/20">
                          Module visibility access
                        </td>
                      </tr>
                      {Object.keys(settings.permissions.modules)
                        .filter(mod => !permissionSearch || mod.toLowerCase().includes(permissionSearch.toLowerCase()))
                        .map(moduleKey => {
                          const key = moduleKey as keyof typeof settings.permissions.modules;
                          return (
                            <tr key={key} className="hover:bg-white/[0.01]">
                              <td className="px-6 py-3.5 font-bold font-mono text-text-secondary">
                                View {moduleKey.charAt(0).toUpperCase() + moduleKey.slice(1)}
                              </td>
                              {["admin", "sales", "coordinator", "production", "qa", "client"].map(role => {
                                const active = settings.permissions.modules[key].includes(role);
                                return (
                                  <td key={role} className="px-4 py-3.5 text-center">
                                    <input 
                                      type="checkbox"
                                      checked={active}
                                      onChange={() => {
                                        const roles = active 
                                          ? settings.permissions.modules[key].filter(r => r !== role)
                                          : [...settings.permissions.modules[key], role];
                                        setSettings({
                                          ...settings,
                                          permissions: {
                                            ...settings.permissions,
                                            modules: { ...settings.permissions.modules, [key]: roles }
                                          }
                                        });
                                      }}
                                      disabled={role === "admin"} // Admin has immutable access
                                      className="w-4 h-4 rounded border-white/10 text-brand-teal bg-navy-900 outline-none focus:ring-transparent accent-brand-teal"
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}

                      {/* Action Access Title */}
                      <tr className="bg-white/[0.01]">
                        <td colSpan={7} className="px-6 py-2.5 text-[9px] font-black text-brand-teal uppercase tracking-widest bg-navy-950/20">
                          Operational Action permissions
                        </td>
                      </tr>
                      {Object.keys(settings.permissions.actions)
                        .filter(act => !permissionSearch || act.toLowerCase().includes(permissionSearch.toLowerCase()))
                        .map(actionKey => {
                          const key = actionKey as keyof typeof settings.permissions.actions;
                          return (
                            <tr key={key} className="hover:bg-white/[0.01]">
                              <td className="px-6 py-3.5 font-bold font-mono text-text-secondary">
                                {actionKey.replace(/([A-Z])/g, ' $1').trim()}
                              </td>
                              {["admin", "sales", "coordinator", "production", "qa", "client"].map(role => {
                                const active = settings.permissions.actions[key].includes(role);
                                return (
                                  <td key={role} className="px-4 py-3.5 text-center">
                                    <input 
                                      type="checkbox"
                                      checked={active}
                                      onChange={() => {
                                        const roles = active 
                                          ? settings.permissions.actions[key].filter(r => r !== role)
                                          : [...settings.permissions.actions[key], role];
                                        setSettings({
                                          ...settings,
                                          permissions: {
                                            ...settings.permissions,
                                            actions: { ...settings.permissions.actions, [key]: roles }
                                          }
                                        });
                                      }}
                                      disabled={role === "admin"} // Admin has immutable access
                                      className="w-4 h-4 rounded border-white/10 text-brand-teal bg-navy-900 outline-none focus:ring-transparent accent-brand-teal"
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("permissions", settings.permissions)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 4. APPROVAL RULES */}
          {activeTab === "Approval Rules" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Approval rule engine</h2>
                  <p className="text-xs text-text-muted">Define global policy guidelines for QA and Client approvals.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Client approvals expire after (Days)</label>
                    <input 
                      type="number" 
                      value={settings.approvalRules.clientApprovalExpirationDays} 
                      onChange={(e) => setSettings({
                        ...settings,
                        approvalRules: { ...settings.approvalRules, clientApprovalExpirationDays: parseInt(e.target.value) || 5 }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-mono" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Auto-reminder frequency (Days)</label>
                    <input 
                      type="number" 
                      value={settings.approvalRules.autoReminderFrequencyDays} 
                      onChange={(e) => setSettings({
                        ...settings,
                        approvalRules: { ...settings.approvalRules, autoReminderFrequencyDays: parseInt(e.target.value) || 2 }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-mono" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Escalation Timing (Hours)</label>
                    <input 
                      type="number" 
                      value={settings.approvalRules.escalationTimingHours} 
                      onChange={(e) => setSettings({
                        ...settings,
                        approvalRules: { ...settings.approvalRules, escalationTimingHours: parseInt(e.target.value) || 24 }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-mono" 
                    />
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl md:col-span-2">
                    <div>
                      <p className="font-bold text-xs text-white">Require QA sign-off prior to production</p>
                      <p className="text-[10px] text-text-muted">Strict policy prohibiting samples moving to manufacturing before QA completes check.</p>
                    </div>
                    <div 
                      onClick={() => setSettings({
                        ...settings,
                        approvalRules: { ...settings.approvalRules, qaApprovalRequiredBeforeProduction: !settings.approvalRules.qaApprovalRequiredBeforeProduction }
                      })}
                      className={cn(
                        "w-12 h-6 rounded-full p-1 cursor-pointer transition-all flex items-center",
                        settings.approvalRules.qaApprovalRequiredBeforeProduction ? 'bg-brand-teal justify-end' : 'bg-navy-800 border border-white/10 justify-start'
                      )}
                    >
                      <div className="w-4 h-4 bg-white rounded-full" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Custom stages configure */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Configured approval stages</h2>
                  <p className="text-xs text-text-muted">Add or reorder custom stages and define custom SLA durations.</p>
                </div>

                <div className="space-y-3">
                  {settings.approvalRules.approvalStages.map((stage, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4 p-4 bg-navy-900 border border-white/5 rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-white/5 text-text-muted flex items-center justify-center font-bold text-xs">{idx + 1}</span>
                        <input 
                          type="text"
                          value={stage.name}
                          onChange={(e) => {
                            const newStages = [...settings.approvalRules.approvalStages];
                            newStages[idx].name = e.target.value;
                            setSettings({ ...settings, approvalRules: { ...settings.approvalRules, approvalStages: newStages } });
                          }}
                          className="bg-transparent border-b border-transparent focus:border-brand-teal font-bold text-xs text-white outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <label className="text-[10px] text-text-muted font-bold uppercase">SLA Days:</label>
                          <input 
                            type="number"
                            value={stage.slaDays}
                            onChange={(e) => {
                              const newStages = [...settings.approvalRules.approvalStages];
                              newStages[idx].slaDays = parseInt(e.target.value) || 1;
                              setSettings({ ...settings, approvalRules: { ...settings.approvalRules, approvalStages: newStages } });
                            }}
                            className="bg-navy-800 border border-white/10 rounded py-1 px-2 w-16 text-center text-xs font-mono text-white outline-none"
                          />
                        </div>
                        <button 
                          onClick={() => {
                            const newStages = settings.approvalRules.approvalStages.filter((_, i) => i !== idx);
                            setSettings({ ...settings, approvalRules: { ...settings.approvalRules, approvalStages: newStages } });
                          }}
                          className="text-text-muted hover:text-red-400 p-1 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  <button 
                    onClick={() => {
                      const newStages = [...settings.approvalRules.approvalStages, { name: "New Approval Stage", slaDays: 3 }];
                      setSettings({ ...settings, approvalRules: { ...settings.approvalRules, approvalStages: newStages } });
                    }}
                    className="w-full py-3 bg-navy-900 border border-dashed border-white/10 hover:border-brand-teal/50 hover:bg-brand-teal/5 rounded-xl text-xs font-bold text-text-muted hover:text-brand-teal flex items-center justify-center gap-2 transition-all"
                  >
                    <Plus className="w-4 h-4" /> Add custom stage
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("approvalRules", settings.approvalRules)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 5. WORKFLOW SETTINGS */}
          {activeTab === "Workflow Settings" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Workflow configuration engine</h2>
                  <p className="text-xs text-text-muted">Govern transitions, revision rules, and automation parameters.</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl">
                    <div>
                      <p className="font-bold text-xs text-white">Revision flow restriction mode</p>
                      <p className="text-[10px] text-text-muted">Strict blocks revisions from proceeding unless previous revision has been locked. Flexible allows rapid branching.</p>
                    </div>
                    <select 
                      value={settings.workflows.revisionFlowType}
                      onChange={(e) => setSettings({
                        ...settings,
                        workflows: { ...settings.workflows, revisionFlowType: e.target.value as "strict" | "flexible" }
                      })}
                      className="bg-navy-800 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none font-bold"
                    >
                      <option value="strict">Strict (Linear Lock)</option>
                      <option value="flexible">Flexible (Branching)</option>
                    </select>
                  </div>

                  {[
                    { key: 'allowBlockedTransitions', label: 'Allow stage transitions during active blocks', desc: 'Allows overriding block notifications and changing stages when task dependencies are unfulfilled.' },
                    { key: 'autoArchiveOnComplete', label: 'Auto-archive older revisions when approved', desc: 'Automatically marks historical revision files as archived once Client sign-off is completed.' },
                    { key: 'dependenciesMandatory', label: 'Mandate task dependencies', desc: 'Blocks closing approval tickets until all linked sub-tasks are marked complete.' }
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl">
                      <div>
                        <p className="font-bold text-xs text-white">{item.label}</p>
                        <p className="text-[10px] text-text-muted">{item.desc}</p>
                      </div>
                      <div 
                        onClick={() => setSettings({
                          ...settings,
                          workflows: { ...settings.workflows, [item.key]: !settings.workflows[item.key as keyof typeof settings.workflows] }
                        })}
                        className={cn(
                          "w-12 h-6 rounded-full p-1 cursor-pointer transition-all flex items-center",
                          settings.workflows[item.key as keyof typeof settings.workflows] ? 'bg-brand-teal justify-end' : 'bg-navy-800 border border-white/10 justify-start'
                        )}
                      >
                        <div className="w-4 h-4 bg-white rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("workflows", settings.workflows)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 6. NOTIFICATIONS */}
          {activeTab === "Notifications" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Email alert frequency</h2>
                  <p className="text-xs text-text-muted">Define immediate alerts versus daily aggregate digests.</p>
                </div>

                <div className="space-y-4">
                  {[
                    { key: "sampleApprovals", label: "Sample approvals", desc: "Notify when approvals are initiated, advanced, or rejected." },
                    { key: "newComments", label: "New comments & notes", desc: "Notify when comments are placed on samples or approvals." },
                    { key: "taskAssignments", label: "Task assignments", desc: "Notify when production/QA/client tasks are assigned." },
                    { key: "systemUpdates", label: "System updates & maintenance", desc: "Alerts for release notes and maintenance periods." }
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl">
                      <div>
                        <p className="font-bold text-xs text-white">{item.label}</p>
                        <p className="text-[10px] text-text-muted">{item.desc}</p>
                      </div>
                      <select 
                        value={settings.notifications.emailNotifications[item.key as keyof typeof settings.notifications.emailNotifications]}
                        onChange={(e) => {
                          const emails = { ...settings.notifications.emailNotifications, [item.key]: e.target.value };
                          setSettings({
                            ...settings,
                            notifications: { ...settings.notifications, emailNotifications: emails }
                          });
                        }}
                        className="bg-navy-800 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none font-bold"
                      >
                        <option value="immediate">Immediate</option>
                        <option value="hourly">Hourly Digest</option>
                        <option value="daily">Daily Digest</option>
                        <option value="disabled">Disabled</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Escalation reminders</h2>
                  <p className="text-xs text-text-muted">Configure active alerts for overdue rules.</p>
                </div>

                <div className="space-y-4">
                  {[
                    { key: 'overdueReminders', label: 'Overdue task notifications', desc: 'Sends reminders to assignees and coordinators when SLA timing is crossed.' },
                    { key: 'mentionAlerts', label: 'Direct mention triggers', desc: 'Send immediate alert when tagged in internal discussion feeds.' },
                    { key: 'escalationEmails', label: 'Managerial escalations', desc: 'Alert manager immediately when QA block remains unresolved for over 24 hours.' }
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl">
                      <div>
                        <p className="font-bold text-xs text-white">{item.label}</p>
                        <p className="text-[10px] text-text-muted">{item.desc}</p>
                      </div>
                      <div 
                        onClick={() => setSettings({
                          ...settings,
                          notifications: { ...settings.notifications, [item.key]: !settings.notifications[item.key as keyof typeof settings.notifications] }
                        })}
                        className={cn(
                          "w-12 h-6 rounded-full p-1 cursor-pointer transition-all flex items-center",
                          settings.notifications[item.key as keyof typeof settings.notifications] ? 'bg-brand-teal justify-end' : 'bg-navy-800 border border-white/10 justify-start'
                        )}
                      >
                        <div className="w-4 h-4 bg-white rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("notifications", settings.notifications)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 7. DOCUMENTS & STORAGE */}
          {activeTab === "Documents & Storage" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Storage policies</h2>
                  <p className="text-xs text-text-muted">Define retention rules and limits for document servers.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Storage Provider</label>
                    <select 
                      value={settings.documents.storageProvider}
                      onChange={(e) => setSettings({
                        ...settings,
                        documents: { ...settings.documents, storageProvider: e.target.value as "supabase" | "s3" | "r2" }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium"
                    >
                      <option value="supabase">Supabase Database Storage</option>
                      <option value="s3">AWS S3 Server</option>
                      <option value="r2">Cloudflare R2 Bucket</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Retention limits (Years)</label>
                    <input 
                      type="number" 
                      value={settings.documents.retentionRulesYears} 
                      onChange={(e) => setSettings({
                        ...settings,
                        documents: { ...settings.documents, retentionRulesYears: parseInt(e.target.value) || 7 }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-mono" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Max upload limit (MB)</label>
                    <input 
                      type="number" 
                      value={settings.documents.fileSizeLimitMB} 
                      onChange={(e) => setSettings({
                        ...settings,
                        documents: { ...settings.documents, fileSizeLimitMB: parseInt(e.target.value) || 50 }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-mono" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Default visibility</label>
                    <select 
                      value={settings.documents.documentVisibilityDefault}
                      onChange={(e) => setSettings({
                        ...settings,
                        documents: { ...settings.documents, documentVisibilityDefault: e.target.value as any }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium"
                    >
                      <option value="internal">Internal (Team Only)</option>
                      <option value="client_visible">Client Visible</option>
                      <option value="vendor_visible">Vendor Visible</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("documents", settings.documents)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 8. CLIENT PORTAL */}
          {activeTab === "Client Portal" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Client portal configuration</h2>
                  <p className="text-xs text-text-muted">Control external client boundaries and portal branding.</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl">
                    <div>
                      <p className="font-bold text-xs text-white">Enable external Client portal</p>
                      <p className="text-[10px] text-text-muted">Permits clients with auth tokens to view spec sheets, status updates, and approve revisions.</p>
                    </div>
                    <div 
                      onClick={() => setSettings({
                        ...settings,
                        clientPortal: { ...settings.clientPortal, enabled: !settings.clientPortal.enabled }
                      })}
                      className={cn(
                        "w-12 h-6 rounded-full p-1 cursor-pointer transition-all flex items-center",
                        settings.clientPortal.enabled ? 'bg-brand-teal justify-end' : 'bg-navy-800 border border-white/10 justify-start'
                      )}
                    >
                      <div className="w-4 h-4 bg-white rounded-full" />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6 pt-4">
                    <div>
                      <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Portal token expiry (Days)</label>
                      <input 
                        type="number" 
                        value={settings.clientPortal.portalExpirationDays} 
                        onChange={(e) => setSettings({
                          ...settings,
                          clientPortal: { ...settings.clientPortal, portalExpirationDays: parseInt(e.target.value) || 30 }
                        })}
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-mono" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Custom Subdomain</label>
                      <input 
                        type="text" 
                        value={settings.clientPortal.customDomain || ""} 
                        onChange={(e) => setSettings({
                          ...settings,
                          clientPortal: { ...settings.clientPortal, customDomain: e.target.value }
                        })}
                        placeholder="client.textileops.com"
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors" 
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("clientPortal", settings.clientPortal)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 9. VENDOR PORTAL */}
          {activeTab === "Vendor Portal" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Vendor portal configuration</h2>
                  <p className="text-xs text-text-muted">Govern vendor uploaded files and manufacturing task views.</p>
                </div>

                <div className="space-y-4">
                  {[
                    { key: "enabled", label: "Enable external Vendor portal", desc: "Permits suppliers and external mills to log production parameters and upload test receipts." },
                    { key: "uploadPermissions", label: "Allow document uploads", desc: "Enable vendors to directly upload spec sheets and delivery status documents." },
                    { key: "qaVisibility", label: "Provide full QA report transparency", desc: "Exposes internal quality check failures and test parameters directly to vendors." }
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl">
                      <div>
                        <p className="font-bold text-xs text-white">{item.label}</p>
                        <p className="text-[10px] text-text-muted">{item.desc}</p>
                      </div>
                      <div 
                        onClick={() => setSettings({
                          ...settings,
                          vendorPortal: { ...settings.vendorPortal, [item.key]: !settings.vendorPortal[item.key as keyof typeof settings.vendorPortal] }
                        })}
                        className={cn(
                          "w-12 h-6 rounded-full p-1 cursor-pointer transition-all flex items-center",
                          settings.vendorPortal[item.key as keyof typeof settings.vendorPortal] ? 'bg-brand-teal justify-end' : 'bg-navy-800 border border-white/10 justify-start'
                        )}
                      >
                        <div className="w-4 h-4 bg-white rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("vendorPortal", settings.vendorPortal)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 10. INTEGRATIONS */}
          {activeTab === "Integrations" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              {/* Slack Webhook */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">Slack Notification integration</h2>
                    <p className="text-xs text-text-muted">Post operational alerts directly to dedicated Slack channels.</p>
                  </div>
                  <span className={cn(
                    "px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-full border",
                    settings.integrations.slack.enabled ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" : "bg-white/5 border-white/5 text-text-muted"
                  )}>
                    {settings.integrations.slack.enabled ? "Connected" : "Inactive"}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl">
                    <div>
                      <p className="font-bold text-xs text-white">Enable Slack notifications</p>
                      <p className="text-[10px] text-text-muted">Fires messages to channel webhook on critical events.</p>
                    </div>
                    <div 
                      onClick={() => setSettings({
                        ...settings,
                        integrations: {
                          ...settings.integrations,
                          slack: { ...settings.integrations.slack, enabled: !settings.integrations.slack.enabled }
                        }
                      })}
                      className={cn(
                        "w-12 h-6 rounded-full p-1 cursor-pointer transition-all flex items-center",
                        settings.integrations.slack.enabled ? 'bg-brand-teal justify-end' : 'bg-navy-800 border border-white/10 justify-start'
                      )}
                    >
                      <div className="w-4 h-4 bg-white rounded-full" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Webhook URL</label>
                    <div className="flex gap-2">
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
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-xs font-mono text-white focus:border-brand-teal outline-none transition-colors" 
                      />
                      <button 
                        type="button"
                        onClick={() => handleTestSlack(settings.integrations.slack.webhookUrl)}
                        disabled={testingConnection === "slack" || !settings.integrations.slack.webhookUrl}
                        className="bg-white/5 border border-white/10 px-4 rounded-xl text-xs font-bold hover:bg-white/10 transition-colors disabled:opacity-50 shrink-0 flex items-center gap-1.5"
                      >
                        {testingConnection === "slack" ? "Testing..." : "Test Connection"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Resend API Key */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">Resend Email service</h2>
                    <p className="text-xs text-text-muted">Send automated transaction emails using the Resend SMTP client.</p>
                  </div>
                  <span className={cn(
                    "px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-full border",
                    settings.integrations.resend.enabled ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" : "bg-white/5 border-white/5 text-text-muted"
                  )}>
                    {settings.integrations.resend.enabled ? "Connected" : "Inactive"}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl">
                    <div>
                      <p className="font-bold text-xs text-white">Enable custom emails via Resend</p>
                      <p className="text-[10px] text-text-muted">Sends automated messages using your domain credentials.</p>
                    </div>
                    <div 
                      onClick={() => setSettings({
                        ...settings,
                        integrations: {
                          ...settings.integrations,
                          resend: { ...settings.integrations.resend, enabled: !settings.integrations.resend.enabled }
                        }
                      })}
                      className={cn(
                        "w-12 h-6 rounded-full p-1 cursor-pointer transition-all flex items-center",
                        settings.integrations.resend.enabled ? 'bg-brand-teal justify-end' : 'bg-navy-800 border border-white/10 justify-start'
                      )}
                    >
                      <div className="w-4 h-4 bg-white rounded-full" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Resend API Key</label>
                    <div className="flex gap-2">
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
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-xs font-mono text-white focus:border-brand-teal outline-none transition-colors" 
                      />
                      <button 
                        type="button"
                        onClick={() => handleTestResend(settings.integrations.resend.apiKey)}
                        disabled={testingConnection === "resend" || !settings.integrations.resend.apiKey}
                        className="bg-white/5 border border-white/10 px-4 rounded-xl text-xs font-bold hover:bg-white/10 transition-colors disabled:opacity-50 shrink-0 flex items-center gap-1.5"
                      >
                        {testingConnection === "resend" ? "Testing..." : "Test Connection"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* AWS S3 */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">Amazon S3 Storage</h2>
                    <p className="text-xs text-text-muted">Host physical spec sheets and images directly on your AWS bucket.</p>
                  </div>
                  <span className={cn(
                    "px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-full border",
                    settings.integrations.s3.enabled ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" : "bg-white/5 border-white/5 text-text-muted"
                  )}>
                    {settings.integrations.s3.enabled ? "Connected" : "Inactive"}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl">
                    <div>
                      <p className="font-bold text-xs text-white">Enable AWS S3 file hosting</p>
                      <p className="text-[10px] text-text-muted">Overrides default Supabase storage and places files in custom AWS buckets.</p>
                    </div>
                    <div 
                      onClick={() => setSettings({
                        ...settings,
                        integrations: {
                          ...settings.integrations,
                          s3: { ...settings.integrations.s3, enabled: !settings.integrations.s3.enabled }
                        }
                      })}
                      className={cn(
                        "w-12 h-6 rounded-full p-1 cursor-pointer transition-all flex items-center",
                        settings.integrations.s3.enabled ? 'bg-brand-teal justify-end' : 'bg-navy-800 border border-white/10 justify-start'
                      )}
                    >
                      <div className="w-4 h-4 bg-white rounded-full" />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">AWS Bucket Name</label>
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
                        placeholder="my-textileops-bucket"
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">AWS Region</label>
                      <div className="flex gap-2">
                        <select 
                          value={settings.integrations.s3.region} 
                          onChange={(e) => setSettings({
                            ...settings,
                            integrations: {
                              ...settings.integrations,
                              s3: { ...settings.integrations.s3, region: e.target.value }
                            }
                          })}
                          className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium" 
                        >
                          <option value="us-east-1">us-east-1 (N. Virginia)</option>
                          <option value="us-west-2">us-west-2 (Oregon)</option>
                          <option value="eu-west-1">eu-west-1 (Ireland)</option>
                          <option value="ap-south-1">ap-south-1 (Mumbai)</option>
                        </select>
                        <button 
                          type="button"
                          onClick={() => handleTestS3(settings.integrations.s3.bucket, settings.integrations.s3.region)}
                          disabled={testingConnection === "s3" || !settings.integrations.s3.bucket}
                          className="bg-white/5 border border-white/10 px-4 rounded-xl text-xs font-bold hover:bg-white/10 transition-colors disabled:opacity-50 shrink-0 flex items-center gap-1.5"
                        >
                          {testingConnection === "s3" ? "Testing..." : "Test S3"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("integrations", settings.integrations)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 11. BILLING */}
          {activeTab === "Billing" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">Subscription & plan limits</h2>
                  <p className="text-xs text-text-muted">Inspect billing parameters, storage volumes, and active seats.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-5 bg-navy-900 border border-white/5 rounded-2xl flex flex-col justify-between h-36">
                    <span className="text-[10px] font-black uppercase tracking-wider text-text-muted">Subscription plan</span>
                    <span className="text-2xl font-black text-brand-teal uppercase">Enterprise</span>
                    <span className="text-[10px] text-text-secondary">Renews Nov 15, 2026</span>
                  </div>
                  <div className="p-5 bg-navy-900 border border-white/5 rounded-2xl flex flex-col justify-between h-36">
                    <span className="text-[10px] font-black uppercase tracking-wider text-text-muted">Active Seats Limit</span>
                    <span className="text-2xl font-black text-white">{team.filter(u => u.isActive).length} / {settings.billing.seatsCount}</span>
                    <span className="text-[10px] text-text-secondary">Seats filled</span>
                  </div>
                  <div className="p-5 bg-navy-900 border border-white/5 rounded-2xl flex flex-col justify-between h-36">
                    <span className="text-[10px] font-black uppercase tracking-wider text-text-muted">Cloud Storage Used</span>
                    <span className="text-2xl font-black text-white">12.4 GB / {settings.billing.storageLimitGB} GB</span>
                    <span className="text-[10px] text-text-secondary">24.8% of storage limit</span>
                  </div>
                </div>
              </div>

              {/* Invoices List */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Billing invoice history</h2>
                  <p className="text-xs text-text-muted">List of recent receipts and subscription charges.</p>
                </div>

                <div className="border border-white/5 rounded-2xl overflow-hidden bg-navy-900/50 text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-navy-900 border-b border-white/5 text-[9px] font-black uppercase tracking-wider text-text-muted">
                        <th className="px-6 py-3">Invoice ID</th>
                        <th className="px-4 py-3">Billed Date</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-6 py-3 text-right">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-medium text-text-secondary">
                      {[
                        { id: "INV-2026-004", date: "May 15, 2026", amount: "$850.00", status: "Paid" },
                        { id: "INV-2026-003", date: "Apr 15, 2026", amount: "$850.00", status: "Paid" },
                        { id: "INV-2026-002", date: "Mar 15, 2026", amount: "$850.00", status: "Paid" },
                        { id: "INV-2026-001", date: "Feb 15, 2026", amount: "$850.00", status: "Paid" }
                      ].map(inv => (
                        <tr key={inv.id} className="hover:bg-white/[0.01]">
                          <td className="px-6 py-3 font-bold font-mono text-white">{inv.id}</td>
                          <td className="px-4 py-3">{inv.date}</td>
                          <td className="px-4 py-3 font-mono">{inv.amount}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 rounded text-[9px] font-bold">
                              {inv.status}
                            </span>
                          </td>
                          <td className="px-6 py-3 text-right">
                            <button className="text-brand-teal hover:underline font-bold text-[10px]">Download PDF</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 12. SECURITY */}
          {activeTab === "Security" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              {/* MFA Configuration */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">Two-Factor authentication (MFA)</h2>
                    <p className="text-xs text-text-muted">Enforce secondary mobile verification codes on credentials log in.</p>
                  </div>
                  <span className={cn(
                    "px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-full border",
                    settings.security.mfaEnabled ? "bg-emerald-400/10 border-emerald-400/20 text-emerald-400" : "bg-white/5 border-white/5 text-text-muted"
                  )}>
                    {settings.security.mfaEnabled ? "Active" : "Disabled"}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-navy-900 border border-white/5 rounded-2xl">
                  <div>
                    <p className="font-bold text-xs text-white">Require Two-Factor Auth (MFA)</p>
                    <p className="text-[10px] text-text-muted">All active members must link mobile devices to perform account actions.</p>
                  </div>
                  <button
                    onClick={() => {
                      if (settings.security.mfaEnabled) {
                        triggerDangerousAction(
                          "Disable MFA Verification",
                          "Are you sure you want to disable Multi-Factor Authentication? This severely degrades security protocols for your company.",
                          async () => {
                            const sec = { ...settings.security, mfaEnabled: false };
                            const newSettings = await patchCompanySettings("security", sec);
                            setSettings(newSettings);
                            addToast("MFA has been disabled.", "warning");
                          }
                        );
                      } else {
                        // Open Setup MFA Flow
                        setMfaModal({ open: true, step: "qr", code: "", recoveryCodes: mfaModal.recoveryCodes });
                      }
                    }}
                    className={cn(
                      "text-[10px] font-black px-4.5 py-2.5 rounded-xl border transition-all uppercase tracking-wider",
                      settings.security.mfaEnabled 
                        ? "border-red-400/10 bg-red-400/5 hover:bg-red-400/15 text-red-400"
                        : "border-brand-teal/20 bg-brand-teal/10 hover:bg-brand-teal/20 text-brand-teal"
                    )}
                  >
                    {settings.security.mfaEnabled ? "Disable MFA" : "Configure MFA"}
                  </button>
                </div>
              </div>

              {/* Session Policies */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Session timeout limits</h2>
                  <p className="text-xs text-text-muted">Define credentials duration prior to auto-logout.</p>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-black uppercase text-text-secondary tracking-wider">Session expiration (Minutes)</label>
                    <span className="font-mono text-xs text-brand-teal font-bold">{settings.security.sessionExpirationMinutes} Min</span>
                  </div>
                  <input 
                    type="range"
                    min={15}
                    max={1440}
                    step={15}
                    value={settings.security.sessionExpirationMinutes}
                    onChange={(e) => setSettings({
                      ...settings,
                      security: { ...settings.security, sessionExpirationMinutes: parseInt(e.target.value) || 60 }
                    })}
                    className="w-full h-1 bg-navy-900 rounded-lg appearance-none cursor-pointer accent-brand-teal"
                  />
                  <div className="flex justify-between text-[9px] text-text-muted font-bold font-mono mt-1">
                    <span>15M (Strict)</span>
                    <span>1H (Default)</span>
                    <span>6H</span>
                    <span>12H</span>
                    <span>24H (Maximum)</span>
                  </div>
                </div>
              </div>

              {/* Active Sessions Logins */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">Active logins & devices</h2>
                  <p className="text-xs text-text-muted">Log of devices currently authenticated with your administrator credentials.</p>
                </div>

                <div className="space-y-3.5 divide-y divide-white/5">
                  {activeSessions.map((sess, idx) => (
                    <div key={sess.id} className={cn("flex justify-between items-center gap-4", idx > 0 && "pt-3.5")}>
                      <div>
                        <p className="text-xs font-bold text-white">{sess.device}</p>
                        <p className="text-[10px] text-text-muted">IP: {sess.ip} • Location: {sess.location} • Active: {sess.lastActive}</p>
                      </div>
                      {idx > 0 && (
                        <button
                          onClick={() => {
                            setActiveSessions(prev => prev.filter(s => s.id !== sess.id));
                            addToast("Session revoked. User will be logged out.", "warning");
                          }}
                          className="px-3 py-1.5 border border-red-400/10 hover:bg-red-400/10 text-red-400 text-[9px] font-black rounded uppercase tracking-wider transition-colors"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("security", settings.security)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 13. AUDIT & COMPLIANCE */}
          {activeTab === "Audit & Compliance" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">Compliance audit trails</h2>
                    <p className="text-xs text-text-muted">Complete database log tracking of settings changes, roles, and integrations.</p>
                  </div>
                  <button 
                    onClick={() => {
                      addToast("Audit logs exported to CSV.", "success");
                    }}
                    className="bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4 text-brand-teal" /> Export logs
                  </button>
                </div>

                {/* Toolbar Filters */}
                <div className="flex items-center gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input 
                      type="text" 
                      placeholder="Search log activity..."
                      value={auditSearch}
                      onChange={(e) => setAuditSearch(e.target.value)}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white focus:border-brand-teal outline-none transition-colors"
                    />
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 bg-navy-900 border border-white/10 rounded-xl">
                    <Filter className="w-3.5 h-3.5 text-text-muted" />
                    <select 
                      value={auditFilter}
                      onChange={(e) => setAuditFilter(e.target.value)}
                      className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
                    >
                      <option value="all">All logs</option>
                      <option value="Company">Settings</option>
                      <option value="User">Users</option>
                      <option value="ApiKey">API Keys</option>
                    </select>
                  </div>
                </div>

                {/* Audit table */}
                <div className="border border-white/5 rounded-2xl overflow-hidden bg-navy-900/50 text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-navy-900 border-b border-white/5 text-[9px] font-black uppercase tracking-wider text-text-muted">
                        <th className="px-6 py-3">Action ID</th>
                        <th className="px-4 py-3">Event Type</th>
                        <th className="px-4 py-3">Actor</th>
                        <th className="px-4 py-3">Entity</th>
                        <th className="px-4 py-3">Details</th>
                        <th className="px-6 py-3 text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-medium text-text-secondary">
                      {auditLogs.map(log => (
                        <tr key={log.id} className="hover:bg-white/[0.01]">
                          <td className="px-6 py-3 font-mono font-bold text-text-muted">{log.id.slice(-6).toUpperCase()}</td>
                          <td className="px-4 py-3">
                            <span className={cn(
                              "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border",
                              log.action.includes("UPDATED") ? "bg-amber-400/10 border-amber-400/20 text-amber-400" :
                              log.action.includes("INVITE") || log.action.includes("CREATE") ? "bg-brand-teal/10 border-brand-teal/20 text-brand-teal" :
                              "bg-red-400/10 border-red-400/20 text-red-400"
                            )}>
                              {log.action.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-bold text-white">{log.user?.name || "System"}</td>
                          <td className="px-4 py-3 font-mono text-text-muted">{log.entityType} ({log.entityId.slice(-4).toUpperCase()})</td>
                          <td className="px-4 py-3 truncate max-w-[200px]">{log.details ? JSON.stringify(JSON.parse(log.details)) : "—"}</td>
                          <td className="px-6 py-3 text-right font-mono text-[10px] text-text-muted">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                      {auditLogs.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-text-muted">
                            No logs found matching your query.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 14. API KEYS */}
          {activeTab === "API Keys" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              {/* Generate Key Form */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">Generate integration key</h2>
                  <p className="text-xs text-text-muted">API credentials allowing secure machine communication scopes.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-4 items-end">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Key Description / Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. ERP Manufacturing Sync Client"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Key Scope</label>
                    <div className="flex gap-2">
                      <select 
                        value={newKeyScopes[0]}
                        onChange={(e) => setNewKeyScopes([e.target.value])}
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium"
                      >
                        <option value="READ_ONLY">READ_ONLY (GET requests)</option>
                        <option value="REPORTS">REPORTS (Run analytical templates)</option>
                        <option value="DOCUMENTS">DOCUMENTS (Host tech packs)</option>
                        <option value="ADMIN">ADMIN (Full access scopes)</option>
                      </select>
                      <button 
                        type="button"
                        onClick={handleGenerateKey}
                        className="bg-brand-teal text-navy-900 px-5 py-2.5 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-1.5 shrink-0"
                      >
                        <Plus className="w-4 h-4" /> Generate
                      </button>
                    </div>
                  </div>
                </div>

                {/* Display Newly Generated Raw Key EXACTLY ONCE */}
                {generatedKeyData && (
                  <div className="p-4 bg-brand-teal/5 border border-brand-teal/20 rounded-2xl space-y-3 animate-in zoom-in-95 duration-200">
                    <div className="flex items-center gap-2 text-brand-teal text-xs font-bold">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Security alert: Copy this API Key. You will not be able to view it again.</span>
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="text"
                        readOnly
                        value={generatedKeyData.rawKey}
                        className="w-full bg-navy-900 border border-brand-teal/30 rounded-xl py-2.5 px-4 text-xs font-mono text-white select-all outline-none"
                      />
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generatedKeyData.rawKey);
                          addToast("API Key copied to clipboard", "success");
                        }}
                        className="p-2.5 bg-brand-teal text-navy-900 rounded-xl hover:bg-brand-teal-hover transition-all shrink-0"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Active API Keys List */}
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">Active integration credentials</h2>
                  <p className="text-xs text-text-muted">Revoke or inspect keys currently authorized to hit TextileOps web services.</p>
                </div>

                <div className="divide-y divide-white/5">
                  {apiKeys.map((key) => (
                    <div key={key.id} className="py-4 flex justify-between items-center flex-wrap gap-4">
                      <div>
                        <p className="text-xs font-black text-white">{key.name}</p>
                        <p className="text-[10px] text-text-muted font-mono mt-0.5">
                          Hash: {key.key.slice(0, 16)}... • Created: {new Date(key.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-brand-teal/5 text-brand-teal rounded-full text-[9px] font-black uppercase tracking-wider border border-brand-teal/10 font-mono">
                          {key.scopes ? key.scopes.join(", ") : "READ_ONLY"}
                        </span>
                        
                        <button
                          onClick={() => handleDeleteKey(key.id, key.name)}
                          className="p-2 bg-red-400/5 hover:bg-red-400/15 border border-red-400/10 rounded-lg text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {apiKeys.length === 0 && (
                    <div className="text-center py-6 text-text-muted">
                      No active integration API keys found.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 15. BRANDING */}
          {activeTab === "Branding" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Branding assets & visual guidelines</h2>
                  <p className="text-xs text-text-muted">Customize logos, colors, and layout templates for portals and PDFs.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 items-start">
                  {/* Color Pickers */}
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Primary theme color</label>
                      <div className="flex items-center gap-3">
                        <input 
                          type="color" 
                          value={settings.branding.primaryColor} 
                          onChange={(e) => setSettings({
                            ...settings,
                            branding: { ...settings.branding, primaryColor: e.target.value }
                          })}
                          className="w-12 h-12 bg-transparent border-0 rounded-xl outline-none cursor-pointer"
                        />
                        <input 
                          type="text"
                          value={settings.branding.primaryColor}
                          onChange={(e) => setSettings({
                            ...settings,
                            branding: { ...settings.branding, primaryColor: e.target.value }
                          })}
                          className="bg-navy-900 border border-white/10 rounded-xl py-2 px-3 text-xs font-mono text-white outline-none focus:border-brand-teal w-28 text-center"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Branded footer title</label>
                      <input 
                        type="text" 
                        value={settings.branding.emailBrandingFooter} 
                        onChange={(e) => setSettings({
                          ...settings,
                          branding: { ...settings.branding, emailBrandingFooter: e.target.value }
                        })}
                        className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium" 
                      />
                    </div>
                  </div>

                  {/* Logo assets placeholder */}
                  <div className="flex items-center gap-6 p-6 bg-navy-900 border border-white/5 rounded-2xl">
                    <div className="w-20 h-20 bg-white/5 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-text-muted group cursor-pointer hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all">
                      <Upload className="w-5 h-5 group-hover:text-brand-teal transition-colors" />
                      <span className="text-[9px] font-black uppercase mt-1 group-hover:text-brand-teal transition-colors">Replace</span>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white mb-0.5">Company Logo Asset</h4>
                      <p className="text-[10px] text-text-muted leading-relaxed">Required dimensions: 512x512px. SVG vector formats preferred.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("branding", settings.branding)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

          {/* 16. SYSTEM PREFERENCES */}
          {activeTab === "System Preferences" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">System display preferences</h2>
                  <p className="text-xs text-text-muted">Define display formats and table views for this workstation session.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Display Mode Theme</label>
                    <select 
                      value={settings.systemPreferences.theme}
                      onChange={(e) => setSettings({
                        ...settings,
                        systemPreferences: { ...settings.systemPreferences, theme: e.target.value as any }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium"
                    >
                      <option value="dark">Dark Theme (Standard)</option>
                      <option value="light">Light Theme</option>
                      <option value="system">Follow Workstation System</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Standard Date format</label>
                    <select 
                      value={settings.systemPreferences.dateFormat}
                      onChange={(e) => setSettings({
                        ...settings,
                        systemPreferences: { ...settings.systemPreferences, dateFormat: e.target.value }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium"
                    >
                      <option value="MM/DD/YYYY">MM/DD/YYYY (USA format)</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY (ISO format)</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD (Development standard)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Grid & Table Density</label>
                    <select 
                      value={settings.systemPreferences.tableDensity}
                      onChange={(e) => setSettings({
                        ...settings,
                        systemPreferences: { ...settings.systemPreferences, tableDensity: e.target.value as any }
                      })}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium"
                    >
                      <option value="compact">Compact Grid</option>
                      <option value="normal">Normal Grid density</option>
                      <option value="spacious">Spacious Grid</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={loadData}
                  className="px-6 py-3 rounded-xl font-bold text-xs text-text-muted hover:text-white transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleSaveSection("systemPreferences", settings.systemPreferences)}
                  disabled={saving}
                  className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Dangerous Action Overlay Confirmation Modal */}
      <Modal isOpen={confirmModal.open} onClose={() => setConfirmModal(prev => ({ ...prev, open: false }))} title={confirmModal.title}>
        <div className="space-y-6">
          <div className="p-4 bg-red-400/5 border border-red-400/10 rounded-2xl flex gap-3 text-red-400">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <div className="text-xs leading-relaxed">
              <p className="font-black uppercase tracking-wider mb-0.5">Critical operations warning</p>
              <p>{confirmModal.message}</p>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button 
              onClick={() => setConfirmModal(prev => ({ ...prev, open: false }))}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-text-muted hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={confirmModal.action}
              className="bg-red-500 text-white hover:bg-red-600 px-6 py-2.5 rounded-xl font-black text-xs transition-colors"
            >
              Confirm request
            </button>
          </div>
        </div>
      </Modal>

      {/* MFA Configuration Setup Flow Modal */}
      <Modal isOpen={mfaModal.open} onClose={() => setMfaModal(prev => ({ ...prev, open: false }))} title="Configure Multi-Factor Authentication (MFA)">
        <div className="space-y-6">
          {mfaModal.step === "qr" && (
            <div className="space-y-5 text-center">
              <p className="text-xs text-text-muted text-left">Scan the QR code below in your authentication app (e.g. Google Authenticator) to link your workstation session.</p>
              
              {/* QR Image Simulation */}
              <div className="mx-auto w-44 h-44 bg-white p-3 rounded-2xl border border-white/10 flex items-center justify-center">
                <div className="w-full h-full bg-navy-900 flex flex-col items-center justify-center text-[10px] text-text-muted font-bold">
                  <span>[ QR CODE SCAN ]</span>
                  <span className="font-mono text-[8px] text-brand-teal mt-1">mfa.textileops.com</span>
                </div>
              </div>

              <div className="space-y-2">
                <input 
                  type="text" 
                  placeholder="Enter 6-digit code"
                  value={mfaModal.code}
                  maxLength={6}
                  onChange={(e) => setMfaModal({ ...mfaModal, code: e.target.value.replace(/\D/g, '') })}
                  className="w-48 mx-auto text-center bg-navy-900 border border-white/10 rounded-xl py-3 text-lg font-mono text-white tracking-widest outline-none focus:border-brand-teal"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button 
                  onClick={() => setMfaModal(prev => ({ ...prev, open: false }))}
                  className="px-4 py-2 rounded-lg text-xs text-text-muted font-bold"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    if (mfaModal.code.length === 6) {
                      setMfaModal(prev => ({ ...prev, step: "recovery" }));
                    } else {
                      addToast("Please enter the 6-digit confirmation code", "error");
                    }
                  }}
                  className="bg-brand-teal text-navy-900 px-6 py-2 rounded-lg text-xs font-black hover:bg-brand-teal-hover"
                >
                  Verify Device
                </button>
              </div>
            </div>
          )}

          {mfaModal.step === "recovery" && (
            <div className="space-y-5">
              <div className="p-4 bg-brand-teal/5 border border-brand-teal/15 text-brand-teal rounded-2xl flex gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <p className="text-xs leading-relaxed"><strong>Device verified successfully!</strong> MFA has been linked to your account. Copy these emergency recovery codes and save them in a secure password vault.</p>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono text-xs text-white">
                {mfaModal.recoveryCodes.map(code => (
                  <div key={code} className="p-2.5 bg-navy-900 border border-white/5 rounded-xl text-center font-bold">
                    {code}
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-3">
                <button 
                  onClick={async () => {
                    const sec = { ...settings.security, mfaEnabled: true };
                    const newSettings = await patchCompanySettings("security", sec);
                    setSettings(newSettings);
                    setMfaModal(prev => ({ ...prev, open: false }));
                    addToast("MFA enabled and recovery codes saved.", "success");
                  }}
                  className="bg-brand-teal text-navy-900 px-6 py-2 rounded-lg text-xs font-black hover:bg-brand-teal-hover"
                >
                  Finish Configuration
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>

    </div>
  );
}
