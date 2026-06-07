"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { ArrowRight, Mail, Lock, AlertCircle, Loader2, CheckCircle, Send } from 'lucide-react';
import { checkUnverifiedEmail, resendVerificationEmailAction } from '../actions/auth';
export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get('registered') === 'true';
  const justVerified = searchParams.get('verified') === 'true';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(searchParams.get('error') || '');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendStatus, setResendStatus] = useState<'idle'|'sending'|'sent'|'error'>('idle');
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await signIn('credentials', {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        const isUnverified = await checkUnverifiedEmail(email);
        if (isUnverified) {
          setError('Please verify your email address before logging in.');
          setNeedsVerification(true);
        } else {
          setError('Invalid email or password.');
          setNeedsVerification(false);
        }
      } else {
        const hostname = window.location.hostname;
        if (hostname.startsWith('clients.') || hostname.startsWith('vendors.')) {
          router.push('/');
        } else {
          router.push('/dashboard');
        }
        router.refresh();
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setResendStatus('sending');
    const res = await resendVerificationEmailAction(email);
    if (res.success) {
      setResendStatus('sent');
      setError('Verification email sent! Please check your inbox.');
    } else {
      setResendStatus('error');
      setError(res.error || 'Failed to resend verification email.');
    }
  };



  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-900 p-4">
      <title>Secure Sign In | TextileOps Portal</title>
      <meta name="description" content="Login to your secure TextileOps workspace to coordinate fabric requests, lock spec sheet revisions, and verify client approvals." />
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <img src="/logo.svg" alt="TextileOps Logo" className="w-20 h-auto mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-text-muted">Sign in to your TextileOps workspace</p>
        </div>

        <div className="bg-navy-800 p-8 rounded-3xl border border-white/5 shadow-2xl">
          {justRegistered && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3">
              <CheckCircle className="w-5 h-5 shrink-0" />
              Account created successfully! Please check your email to verify your account.
            </div>
          )}
          {justVerified && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3">
              <CheckCircle className="w-5 h-5 shrink-0" />
              Email verified successfully! Please sign in.
            </div>
          )}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
              </div>
              {needsVerification && resendStatus !== 'sent' && (
                <button
                  onClick={handleResend}
                  disabled={resendStatus === 'sending'}
                  className="mt-1 ml-8 w-fit bg-red-500/20 text-red-400 py-1.5 px-4 rounded-lg font-medium hover:bg-red-500/30 transition-all disabled:opacity-50 flex items-center gap-2 text-xs"
                >
                  {resendStatus === 'sending' ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Sending...</>
                  ) : (
                    <><Send className="w-3.5 h-3.5" /> Resend Verification Email</>
                  )}
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">
                Work Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  required
                  className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none transition-colors"
                />
              </div>
              <div className="text-right mt-2">
                <Link href="/forgot-password" className="text-xs font-bold text-brand-teal hover:text-brand-teal-hover transition-colors">
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand-teal text-navy-900 py-4 rounded-xl font-bold hover:bg-brand-teal-hover transition-all disabled:opacity-50 flex items-center justify-center gap-2 group"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>


        </div>

        <p className="text-center mt-8 text-sm text-text-muted">
          Don't have an account?{' '}
          <Link href="/trial" className="font-bold text-brand-teal hover:text-brand-teal-hover transition-colors">
            Start Free Trial
          </Link>
        </p>
      </div>
    </div>
  );
}
