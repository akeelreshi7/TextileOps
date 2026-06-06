"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { acceptVendorInvitation } from "@/app/actions/vendors";
import { ArrowRight, User, Lock, Loader2, AlertCircle, Eye, EyeOff, Check, X } from 'lucide-react';

interface InviteFormVendorProps {
  token: string;
  email: string;
  redirectUrl?: string;
}

export default function InviteFormVendor({ token, email, redirectUrl }: InviteFormVendorProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Password validation checks
  const hasMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const passwordsMatch = password === confirmPassword && password.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!hasMinLength) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // 1. Accept the invitation
      await acceptVendorInvitation(token, password, name);

      // 2. Sign in the newly created user
      const loginRes = await signIn('credentials', {
        redirect: false,
        email: email,
        password: password
      });

      if (loginRes?.error) {
        // Redirect to login page anyway since user is created
        router.push(`/vendor/login?registered=true&email=${encodeURIComponent(email)}`);
      } else {
        router.push(redirectUrl || '/vendor');
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "Failed to accept invitation. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-navy-800 p-8 rounded-3xl border border-white/5 shadow-2xl text-white">
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            disabled
            className="w-full bg-navy-900/50 border border-white/5 text-text-muted rounded-xl py-3 px-4 text-sm outline-none cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">
            Your Full Name
          </label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="E.g. Jane Doe"
              required
              disabled={isLoading}
              className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none transition-colors text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">
            Create Password
          </label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={isLoading}
              className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-12 text-sm focus:border-brand-teal outline-none transition-colors text-white"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {/* Password Validation Visual Feedback */}
          {password.length > 0 && (
            <div className="mt-3 space-y-2 bg-navy-900/40 p-3 rounded-lg border border-white/5">
              <div className="flex items-center gap-2 text-xs">
                {hasMinLength ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <X className="w-4 h-4 text-red-400" />
                )}
                <span className={hasMinLength ? "text-emerald-400" : "text-text-muted"}>
                  At least 8 characters
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                {hasNumber ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <X className="w-4 h-4 text-red-400" />
                )}
                <span className={hasNumber ? "text-emerald-400" : "text-text-muted"}>
                  Contains at least one number
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                {hasSpecial ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <X className="w-4 h-4 text-red-400" />
                )}
                <span className={hasSpecial ? "text-emerald-400" : "text-text-muted"}>
                  Contains a special character (e.g. !, @, #)
                </span>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={isLoading}
              className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none transition-colors text-white"
            />
          </div>
          {confirmPassword.length > 0 && (
            <div className="mt-2 text-xs flex items-center gap-2">
              {passwordsMatch ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Passwords match</span>
                </>
              ) : (
                <>
                  <X className="w-4 h-4 text-red-400" />
                  <span className="text-red-400">Passwords do not match</span>
                </>
              )}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading || !name || !hasMinLength || !passwordsMatch}
          className="w-full bg-brand-teal text-navy-900 py-4 rounded-xl font-bold hover:bg-brand-teal-hover transition-all disabled:opacity-50 flex items-center justify-center gap-2 group mt-6"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Accepting and signing in...
            </>
          ) : (
            <>
              Accept Vendor Invitation
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
