"use client";

import React from 'react';
import { 
  User, 
  Building, 
  Bell, 
  Shield, 
  CreditCard,
  Upload,
  CheckCircle2,
  Mail,
  Lock,
  Plus
} from 'lucide-react';

import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = React.useState('General');
  const [isSaving, setIsSaving] = React.useState(false);
  const { addToast } = useToast();

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSaving(false);
    addToast('Settings updated successfully!', 'success');
  };

  const navItems = [
    { name: 'General', icon: Building },
    { name: 'Account', icon: User },
    { name: 'Notifications', icon: Bell },
    { name: 'Permissions', icon: Shield },
    { name: 'Billing', icon: CreditCard },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Settings</h1>
        <p className="text-text-muted">Manage your account, team, and billing preferences.</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar Nav */}
        <div className="space-y-1">
          {navItems.map((item) => (
            <button 
              key={item.name} 
              onClick={() => setActiveTab(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === item.name ? 'bg-brand-teal/10 text-brand-teal' : 'text-text-muted hover:text-white hover:bg-white/5'}`}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </button>
          ))}
        </div>

        {/* Settings Form */}
        <div className="lg:col-span-3 space-y-8">
          {activeTab === 'General' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
                <h2 className="text-xl font-bold mb-8">Company Profile</h2>
                <div className="space-y-8">
                  <div className="flex items-center gap-8">
                    <div className="w-24 h-24 rounded-2xl bg-white/5 border border-dashed border-white/10 flex flex-col items-center justify-center text-text-muted gap-2 group cursor-pointer hover:border-brand-teal/50 hover:bg-brand-teal/5 transition-all">
                      <Upload className="w-6 h-6 group-hover:text-brand-teal" />
                      <span className="text-[10px] font-bold group-hover:text-brand-teal">Logo</span>
                    </div>
                    <div>
                      <h3 className="font-bold mb-1">Company Logo</h3>
                      <p className="text-xs text-text-muted mb-4">Recommended: 400x400px. PNG or SVG.</p>
                      <button className="text-xs font-bold text-brand-teal hover:underline">Replace logo</button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-text-secondary mb-2">Company Name</label>
                      <input type="text" defaultValue="TextileOps" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand-teal outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-text-secondary mb-2">Primary Website</label>
                      <input type="text" defaultValue="https://textileops.com" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand-teal outline-none" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-bold text-text-secondary mb-2">Business Address</label>
                      <textarea rows={3} className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand-teal outline-none resize-none" defaultValue="123 Textile Ave, Suite 400, New York, NY 10001" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-bold">Default Brand Color</h2>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-brand-teal" />
                    <span className="font-mono text-sm">#00D1C1</span>
                  </div>
                </div>
                <p className="text-sm text-text-muted">This color will be used for your client portal and email notifications.</p>
              </div>
            </div>
          )}

          {activeTab === 'Account' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
                <h2 className="text-xl font-bold mb-8">Personal Information</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-text-secondary mb-2">Full Name</label>
                    <input type="text" defaultValue="Akeel Ashraf" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand-teal outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-text-secondary mb-2">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                      <input type="email" defaultValue="akeel@textileops.com" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:border-brand-teal outline-none" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
                <h2 className="text-xl font-bold mb-8">Security</h2>
                <button className="flex items-center gap-3 bg-white/5 hover:bg-white/10 px-6 py-3 rounded-xl text-sm font-bold transition-all">
                  <Lock className="w-4 h-4 text-brand-teal" />
                  Change Password
                </button>
              </div>
            </div>
          )}

          {activeTab === 'Notifications' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
                <h2 className="text-xl font-bold mb-8">Email Notifications</h2>
                <div className="space-y-6">
                  {[
                    { label: 'Sample Approvals', desc: 'Notify me when a sample is approved or rejected.', checked: true },
                    { label: 'New Comments', desc: 'Notify me when someone leaves a comment on my samples.', checked: true },
                    { label: 'Task Assignments', desc: 'Notify me when a new task is assigned to me.', checked: false },
                    { label: 'System Updates', desc: 'Keep me posted on new features and maintenance.', checked: true },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-2">
                      <div>
                        <p className="font-bold text-sm">{item.label}</p>
                        <p className="text-xs text-text-muted">{item.desc}</p>
                      </div>
                      <div className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-all ${item.checked ? 'bg-brand-teal' : 'bg-navy-900 border border-white/10'}`}>
                        <div className={`w-4 h-4 bg-white rounded-full transition-all ${item.checked ? 'translate-x-6' : 'translate-x-0'}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Permissions' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-bold">Team Members</h2>
                  <button className="bg-brand-teal/10 text-brand-teal px-4 py-2 rounded-lg text-xs font-bold hover:bg-brand-teal/20 flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Invite Member
                  </button>
                </div>
                <div className="divide-y divide-white/5">
                  {[
                    { name: 'Akeel Ashraf', role: 'Admin', email: 'akeel@textileops.com' },
                    { name: 'Sarah Jenkins', role: 'Coordinator', email: 'sarah@textileops.com' },
                    { name: 'Marcus Chen', role: 'Designer', email: 'marcus@textileops.com' },
                  ].map((user, i) => (
                    <div key={i} className="py-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center font-bold text-xs">{user.name.split(' ').map(n => n[0]).join('')}</div>
                        <div>
                          <p className="text-sm font-bold">{user.name}</p>
                          <p className="text-xs text-text-muted">{user.email}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold text-text-muted uppercase tracking-wider">{user.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Billing' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
                <h2 className="text-xl font-bold mb-2">Current Plan</h2>
                <div className="flex items-center gap-4 mt-6 p-6 bg-brand-teal/5 border border-brand-teal/10 rounded-2xl">
                  <div className="p-3 bg-brand-teal rounded-xl text-navy-900">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold">Enterprise Plan</h3>
                    <p className="text-xs text-text-muted">Billed annually • Next renewal: Nov 15, 2024</p>
                  </div>
                  <button className="ml-auto text-brand-teal text-sm font-bold hover:underline">Manage Subscription</button>
                </div>
              </div>

              <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
                <h2 className="text-xl font-bold mb-8">Payment Methods</h2>
                <div className="flex items-center gap-4 p-4 border border-white/5 rounded-xl">
                  <div className="w-12 h-8 bg-white/5 rounded-md flex items-center justify-center text-[10px] font-bold">VISA</div>
                  <p className="text-sm">•••• •••• •••• 4242</p>
                  <span className="text-xs text-text-muted ml-auto">Expires 12/26</span>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-4">
            <button className="px-6 py-3 rounded-xl font-bold text-sm text-text-muted hover:text-white transition-colors">Discard</button>
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="bg-brand-teal text-navy-900 px-8 py-3 rounded-xl font-bold text-sm hover:bg-brand-teal-hover transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-navy-900 border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
