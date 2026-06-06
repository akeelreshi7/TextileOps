"use client";

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { User, Mail, Lock, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ClientProfilePage() {
  const { data: session, update: updateSession } = useSession();
  const { addToast } = useToast();

  const [name, setName] = useState(session?.user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSavingProfile(true);

    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() })
      });

      if (res.ok) {
        addToast('Profile updated successfully.', 'success');
        await updateSession({ name: name.trim() });
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to update profile.', 'error');
      }
    } catch (err) {
      addToast('An error occurred.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      addToast('Password must be at least 8 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('Passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);

    try {
      const res = await fetch('/api/user/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      if (res.ok) {
        addToast('Password changed successfully.', 'success');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to change password.', 'error');
      }
    } catch (err) {
      addToast('An error occurred.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <title>My Profile | TextileOps Portal</title>

      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <User className="w-5 h-5 text-brand-teal" />
          My Profile
        </h2>
        <p className="text-xs text-slate-400 mt-1">Update your account details and security credentials</p>
      </div>

      {/* Profile Card */}
      <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-4 pb-4 border-b border-white/5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-teal to-brand-teal-hover flex items-center justify-center text-navy-950 font-black text-xl">
            {session?.user?.name ? session.user.name[0].toUpperCase() : 'C'}
          </div>
          <div>
            <p className="text-base font-bold text-white">{session?.user?.name || 'Client User'}</p>
            <p className="text-xs text-slate-400">{session?.user?.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 bg-brand-teal/10 text-brand-teal border border-brand-teal/20 text-[9px] font-black uppercase tracking-widest rounded">
              Client Portal User
            </span>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Display Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-navy-950 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal/50"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Email Address</label>
            <input
              value={session?.user?.email || ''}
              disabled
              className="w-full bg-navy-950/50 border border-white/5 rounded-xl py-3 px-4 text-sm text-text-muted cursor-not-allowed"
            />
            <p className="text-[10px] text-slate-600 mt-1">Email cannot be changed for portal accounts.</p>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="bg-brand-teal text-navy-950 px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-brand-teal-hover transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </form>
      </div>

      {/* Password Change Card */}
      <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 space-y-6">
        <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
          <Lock className="w-4 h-4 text-brand-teal" />
          Change Password
        </h3>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="w-full bg-navy-950 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal/50"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              className="w-full bg-navy-950 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal/50"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-text-muted tracking-wider mb-2">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              className="w-full bg-navy-950 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-brand-teal/50"
            />
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            className="bg-white/5 border border-white/10 text-white px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-white/10 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {savingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
