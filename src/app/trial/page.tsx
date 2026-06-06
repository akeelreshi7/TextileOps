"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Mail, Lock, User, Loader2, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { registerUser } from '@/app/actions/auth';
import Image from 'next/image';

export default function TrialRegistrationPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreeTerms || !agreePrivacy) {
      setError('You must agree to the Terms of Service and Privacy Policy.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      const result = await registerUser(fullName, email, password);

      if (!result.success) {
        setError(result.error || 'Registration failed. Please try again.');
      } else {
        router.push('/login?registered=true');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 text-white selection:bg-brand-teal selection:text-navy-900 flex flex-col">
      <title>Start Your 7-Day Free Trial | TextileOps</title>
      
      <header className="border-b border-white/10 h-[72px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 md:px-12 h-full flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight shrink-0">
            <div className="relative w-8 h-8 shrink-0">
              <Image src="/logo.svg" alt="TextileOps Logo" fill className="object-contain" priority />
            </div>
            <div className="whitespace-nowrap">Textile<span className="text-brand-teal">Ops</span></div>
          </Link>
          <Link href="/login" className="text-[15px] font-semibold text-text-muted hover:text-white transition-colors">
            Already have an account? Sign In
          </Link>
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-8 md:px-12 py-8 md:py-16 grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        
        {/* Left Side: Benefits */}
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-6">
            Start Your 7-Day Free Trial
          </h1>
          <p className="text-base sm:text-lg text-text-secondary mb-10 md:mb-12">
            Manage samples, buyer approvals, vendor collaboration, and production workflows from one platform.
            <br/><br/>
            <strong className="text-white">No credit card required.</strong>
          </p>

          <div className="space-y-10">
            <div>
              <h3 className="text-xl font-bold mb-6 text-brand-teal">Included During Trial</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {["3 Team Members", "5 Clients", "3 Vendors", "2 Active Projects", "15 Samples", "1 GB Secure Storage", "250 Email Notifications"].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-text-secondary">
                    <CheckCircle className="w-5 h-5 text-brand-teal shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid sm:grid-cols-2 gap-10">
              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Features Included
                </h3>
                <ul className="space-y-3">
                  {["Sample Workflow", "Buyer Approvals", "Client Portal", "Vendor Portal", "Production Orders", "Documents & File Management", "Tasks & Workflow Tracking", "Audit Logs", "Activity Timeline", "Email Notifications"].map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400"></span> Features Not Included
                </h3>
                <ul className="space-y-3">
                  {["API Access", "Single Sign-On (SSO)", "Advanced Analytics", "Advanced Reports", "Custom Branding", "Priority Support", "Custom Integrations"].map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
                      <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="bg-navy-800 p-6 sm:p-8 md:p-10 rounded-3xl border border-white/10 shadow-2xl">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8">Create your workspace</h2>
          
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Full Name *</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Work Email *</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Password *</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Confirm Password *</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                  className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" required className="mt-1 accent-brand-teal" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} />
                <span className="text-sm text-text-secondary">I agree to the <Link href="/terms" className="text-brand-teal hover:underline">Terms of Service</Link> *</span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" required className="mt-1 accent-brand-teal" checked={agreePrivacy} onChange={(e) => setAgreePrivacy(e.target.checked)} />
                <span className="text-sm text-text-secondary">I agree to the <Link href="/privacy" className="text-brand-teal hover:underline">Privacy Policy</Link> *</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand-teal text-navy-900 py-4 rounded-xl font-bold text-lg hover:bg-brand-teal-hover transition-all disabled:opacity-50 flex items-center justify-center gap-2 group mt-6"
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
