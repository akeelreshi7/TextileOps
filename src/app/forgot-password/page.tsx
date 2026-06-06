'use client';

import { useState } from 'react';
import { Mail, ArrowLeft, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send reset email');
      }

      setIsSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-900 p-4">
      <title>Forgot Password | TextileOps</title>
      <meta name="robots" content="noindex, nofollow" />
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <img src="/logo.svg" alt="TextileOps Logo" className="w-20 h-auto mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-2">Forgot Password</h1>
          <p className="text-text-muted">Enter your email to receive a reset link</p>
        </div>

        <div className="bg-navy-800 p-8 rounded-3xl border border-white/5 shadow-2xl">
          {isSubmitted ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-brand-teal/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-brand-teal" />
              </div>
              <h2 className="text-xl font-bold mb-3">Check your inbox</h2>
              <p className="text-text-muted text-sm mb-8 leading-relaxed">
                If an account exists with <span className="text-white font-medium">{email}</span>, we've sent you instructions to reset your password.
              </p>
              <Link
                href="/login"
                className="w-full bg-navy-900 text-white border border-white/10 py-3.5 rounded-xl font-bold hover:bg-white/5 transition-all flex items-center justify-center"
              >
                Return to Login
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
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

                <button
                  type="submit"
                  disabled={isLoading || !email}
                  className="w-full bg-brand-teal text-navy-900 py-3.5 rounded-xl font-bold hover:bg-brand-teal-hover transition-all disabled:opacity-50 flex items-center justify-center gap-2 group"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    'Send Reset Link'
                  )}
                </button>

                <div className="text-center mt-6">
                  <Link href="/login" className="text-xs font-bold text-text-muted hover:text-white transition-colors inline-flex items-center gap-1.5">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
                  </Link>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
