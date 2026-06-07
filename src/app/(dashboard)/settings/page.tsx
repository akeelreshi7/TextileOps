"use client";

import React, { useEffect, useState } from 'react';
import { 
  Building, 
  Users, 
  Shield, 
  Bell, 
  HardDrive,
  Lock,
  Plus,
  Trash2,
  AlertTriangle,
  CreditCard,
  Check
} from 'lucide-react';

import { useToast } from '@/hooks/use-toast';
import { 
  getCompanySettings, 
  patchCompanySettings, 
  getCompanyTeam, 
  inviteUser,
  getCompanyApiKeys,
  generateApiKey,
  deleteApiKey
} from '@/app/actions/settings';
import { CompanySettings, CompanySettingsSectionKey } from '@/types/settings';
import { cn } from '@/lib/utils';
import { useSession } from 'next-auth/react';
import { Skeleton } from '@/components/ui/skeleton';

const TAB_GROUPS = [
  { name: "Organization", icon: Building },
  { name: "Team Members", icon: Users },
  { name: "Security", icon: Shield },
  { name: "Notifications", icon: Bell },
  { name: "Data & Privacy", icon: HardDrive },
];

export default function SettingsPage() {
  const { data: session } = useSession();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState("Organization");

  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [team, setTeam] = useState<any[]>([]);
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [inviteForm, setInviteForm] = useState({ name: "", email: "", role: "coordinator" });

  const loadData = async () => {
    try {
      setLoading(true);
      const settingsData = await getCompanySettings();
      setSettings(settingsData);

      const teamData = await getCompanyTeam();
      setTeam(teamData);

      const keysData = await getCompanyApiKeys();
      setApiKeys(keysData);
    } catch (error: any) {
      addToast(error.message || "Failed to load settings data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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

  if (loading || !settings) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <Skeleton className="h-8 w-40 bg-white/10 mb-2 rounded-lg" />
            <Skeleton className="h-4 w-96 bg-white/5 rounded-lg" />
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-11 w-full bg-white/5 rounded-xl" />
            ))}
          </div>

          <div className="lg:col-span-3 space-y-6">
            <Skeleton className="h-96 w-full bg-navy-800 rounded-3xl border border-white/5" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight mb-2">Settings</h1>
          <p className="text-text-muted text-sm max-w-2xl">
            Manage your workspace organization, team, security, and privacy preferences.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        <div className="space-y-2">
          {TAB_GROUPS.map((tab) => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={cn(
                "w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all border outline-none text-left",
                activeTab === tab.name
                  ? "bg-brand-teal/10 text-brand-teal border-brand-teal/15 font-black shadow-md shadow-brand-teal/5"
                  : "text-text-muted border-transparent hover:text-white hover:bg-white/5"
              )}
            >
              <tab.icon className={cn("w-4.5 h-4.5", activeTab === tab.name ? "text-brand-teal animate-pulse" : "text-text-muted/70")} />
              {tab.name}
            </button>
          ))}
        </div>

        <div className="lg:col-span-3 space-y-8">
          
          {/* Organization */}
          {activeTab === "Organization" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Organization Details</h2>
                  <p className="text-xs text-text-muted">Manage company profile and branding.</p>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Company Name</label>
                    <input type="text" value={settings.company.name} onChange={(e) => setSettings({...settings, company: { ...settings.company, name: e.target.value }})} className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Legal Name</label>
                    <input type="text" placeholder="TextileOps Inc." className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Website</label>
                    <input type="text" value={settings.company.logoUrl || ""} onChange={(e) => setSettings({...settings, company: { ...settings.company, logoUrl: e.target.value }})} placeholder="https://example.com" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Email</label>
                    <input type="email" placeholder="contact@company.com" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Phone</label>
                    <input type="tel" placeholder="+1 (555) 000-0000" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Country</label>
                    <input type="text" value={settings.company.operationalRegion} onChange={(e) => setSettings({...settings, company: { ...settings.company, operationalRegion: e.target.value }})} className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Timezone</label>
                    <select value={settings.company.timezone} onChange={(e) => setSettings({...settings, company: { ...settings.company, timezone: e.target.value }})} className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium">
                      <option value="UTC">UTC (GMT)</option>
                      <option value="America/New_York">EST (Eastern Standard Time)</option>
                      <option value="America/Los_Angeles">PST (Pacific Standard Time)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Currency</label>
                    <select value={settings.company.currency} onChange={(e) => setSettings({...settings, company: { ...settings.company, currency: e.target.value }})} className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:border-brand-teal outline-none transition-colors font-medium">
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button onClick={() => handleSaveSection("company", settings.company)} disabled={saving} className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-2">
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Team Members */}
          {activeTab === "Team Members" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Team Members</h2>
                  <p className="text-xs text-text-muted">Manage your active users.</p>
                </div>
                <div className="flex gap-4 items-center">
                  <div className="bg-navy-900 border border-white/10 p-4 rounded-xl">
                    <span className="text-[10px] font-black uppercase text-text-muted tracking-wider block mb-1">Seats Used</span>
                    <span className="text-2xl font-black font-mono text-white">{team.length} / {settings.billing.seatsCount}</span>
                  </div>
                </div>
                <form onSubmit={handleInviteUser} className="grid md:grid-cols-4 gap-4 items-end pt-4 border-t border-white/5">
                  <div className="md:col-span-1">
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Name</label>
                    <input type="text" value={inviteForm.name} onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Email Address</label>
                    <input type="email" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-text-secondary tracking-wider mb-2">Role</label>
                    <div className="flex gap-2">
                      <select value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:border-brand-teal outline-none transition-colors font-medium">
                        <option value="coordinator">Coordinator</option>
                        <option value="admin">Administrator</option>
                      </select>
                      <button type="submit" className="bg-brand-teal text-navy-900 px-4 py-2.5 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all flex items-center gap-1.5 shrink-0">
                        <Plus className="w-4 h-4" /> Invite
                      </button>
                    </div>
                  </div>
                </form>
                
                <div className="divide-y divide-white/5 pt-4">
                  <h3 className="text-sm font-bold text-white mb-2">Active Users</h3>
                  {team.map((user) => (
                    <div key={user.id} className="py-4 flex justify-between items-center flex-wrap gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-xs text-brand-teal">
                          {user.name ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : "U"}
                        </div>
                        <div>
                          <p className="text-xs font-black">{user.name}</p>
                          <p className="text-[10px] text-text-muted font-medium">{user.email}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-black text-text-muted uppercase tracking-wider border border-white/5">
                        {user.role?.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Security */}
          {activeTab === "Security" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Security</h2>
                  <p className="text-xs text-text-muted">Manage your authentication and API access.</p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 border border-white/5 bg-navy-900 rounded-xl">
                    <div>
                      <p className="text-sm font-bold text-white">Change Password</p>
                      <p className="text-[10px] text-text-muted mt-1">Update your account password.</p>
                    </div>
                    <button className="bg-white/5 border border-white/10 px-4 py-2 rounded-lg text-xs font-bold hover:bg-white/10 transition-colors">
                      Update
                    </button>
                  </div>
                  <div className="flex justify-between items-center p-4 border border-white/5 bg-navy-900 rounded-xl">
                    <div>
                      <p className="text-sm font-bold text-white">Two-Factor Authentication (2FA)</p>
                      <p className="text-[10px] text-text-muted mt-1">Add an extra layer of security to your account. (Coming soon)</p>
                    </div>
                    <button disabled className="bg-white/5 border border-white/10 px-4 py-2 rounded-lg text-xs font-bold opacity-50 cursor-not-allowed">
                      Enable
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5">
                  <h3 className="text-sm font-bold text-white mb-4">Active Sessions</h3>
                  <div className="space-y-3">
                    <div className="p-4 border border-white/5 bg-navy-900 rounded-xl flex justify-between items-center">
                      <div>
                        <p className="text-xs font-bold text-white">Chrome on Windows</p>
                        <p className="text-[10px] text-text-muted mt-0.5">New York, USA • Current Session</p>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest bg-emerald-400/10 px-2 py-1 rounded">Active</span>
                    </div>
                  </div>
                </div>

                {settings.billing.plan === "enterprise" && (
                  <div className="pt-4 border-t border-white/5">
                    <h3 className="text-sm font-bold text-white mb-4">API Keys (Enterprise Only)</h3>
                    {apiKeys.length === 0 ? (
                      <p className="text-xs text-text-muted">No API keys generated.</p>
                    ) : (
                      <div className="space-y-2">
                        {apiKeys.map(k => (
                          <div key={k.id} className="p-3 border border-white/5 bg-navy-900 rounded-xl flex justify-between">
                            <span className="text-xs font-bold">{k.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === "Notifications" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Notification Preferences</h2>
                  <p className="text-xs text-text-muted">Choose what updates you want to receive.</p>
                </div>
                <div className="space-y-4">
                  {['Email Notifications', 'Approval Notifications', 'Production Notifications', 'Reminder Emails'].map((item) => (
                    <label key={item} className="flex items-center justify-between p-4 border border-white/5 bg-navy-900 rounded-xl cursor-pointer hover:bg-white/5 transition-colors">
                      <div>
                        <p className="text-sm font-bold text-white">{item}</p>
                        <p className="text-[10px] text-text-muted mt-1">Receive alerts for {item.toLowerCase()}.</p>
                      </div>
                      <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-white/20 bg-navy-950 text-brand-teal focus:ring-brand-teal focus:ring-offset-navy-900" />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Data & Privacy */}
          {activeTab === "Data & Privacy" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-bold">Data & Privacy</h2>
                  <p className="text-xs text-text-muted">Manage your workspace data.</p>
                </div>

                {settings.billing.plan === "trial" && (
                  <div className="bg-brand-teal/10 border border-brand-teal/20 rounded-xl p-4 flex gap-3 text-brand-teal">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-bold text-sm">Trial Account Status</p>
                      <p className="text-xs mt-1 opacity-80">Trial Ends: June 10, 2026</p>
                      <p className="text-xs mt-1 opacity-80">Data Retained Until: July 25, 2026</p>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 border border-white/5 bg-navy-900 rounded-xl">
                    <div>
                      <p className="text-sm font-bold text-white">Export Company Data</p>
                      <p className="text-[10px] text-text-muted mt-1">Download all your workspace data as a ZIP file.</p>
                    </div>
                    <button className="bg-white/5 border border-white/10 px-4 py-2 rounded-lg text-xs font-bold hover:bg-white/10 transition-colors">
                      Export Data
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center p-4 border border-red-400/20 bg-red-400/5 rounded-xl">
                    <div>
                      <p className="text-sm font-bold text-red-400">Delete Workspace</p>
                      <p className="text-[10px] text-red-400/70 mt-1">Permanently remove your workspace and all associated data.</p>
                    </div>
                    <button className="bg-red-400 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-500 transition-colors">
                      Delete Workspace
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
