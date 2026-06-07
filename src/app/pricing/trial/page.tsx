
import { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle, XCircle } from 'lucide-react';
import Image from 'next/image';

export const metadata: Metadata = {
  title: "Learn about our 7-Day Free Trial | TextileOps",
  description: "Experience the complete TextileOps workflow before committing to a paid subscription. No credit card required.",
};

export default function FreeTrialInfoPage() {
  return (
    <div className="min-h-screen bg-navy-900 text-white selection:bg-brand-teal selection:text-navy-900">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-navy-900/80 backdrop-blur-md border-b border-navy-600 h-[72px]">
        <div className="max-w-7xl mx-auto px-8 md:px-12 h-full flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight shrink-0">
            <div className="relative w-8 h-8 shrink-0">
              <Image
                src="/logo.svg"
                alt="TextileOps Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="whitespace-nowrap">Textile<span className="text-brand-teal">Ops</span></div>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-[15px] font-semibold hover:text-brand-teal transition-colors">Login</Link>
            <Link href="/trial" className="bg-brand-teal text-navy-900 px-5 py-2.5 rounded-xl font-semibold text-[15px] hover:bg-brand-teal-hover transition-all">
              Start Free Trial
            </Link>
          </div>
        </div>
      </header>

      <main className="pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-8 md:px-12">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">TextileOps Free Trial</h1>
            <p className="text-xl text-text-secondary max-w-2xl mx-auto">
              Experience the complete TextileOps workflow before committing to a paid subscription.
              <br /><strong>No credit card required.</strong>
            </p>
          </div>

          <div className="bg-navy-800 rounded-3xl p-8 md:p-12 border border-white/10 mb-16 shadow-2xl">
            <h2 className="text-2xl font-bold mb-8 border-b border-white/10 pb-4">What's Included During Trial</h2>
            <div className="grid md:grid-cols-2 gap-x-12 gap-y-6 mb-12">
              {[
                "Up to 3 Team Members",
                "Up to 5 Clients",
                "Up to 3 Vendors",
                "Up to 2 Active Projects",
                "Up to 15 Samples",
                "Up to 1 GB Secure Storage",
                "Up to 250 Email Notifications",
                "Unlimited Buyer Approvals (within sample limits)",
                "Unlimited Vendor Portal Access"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-brand-teal shrink-0" />
                  <span className="text-lg">{item}</span>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold mb-8 border-b border-white/10 pb-4">Features Overview</h2>

            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  Included
                </h3>
                <ul className="space-y-4">
                  {[
                    "Sample Management",
                    "Buyer Approval Workflow",
                    "Client Portal",
                    "Vendor Portal",
                    "Production Orders",
                    "Document Management",
                    "Tasks & Workflow Tracking",
                    "Audit Logs",
                    "Activity Timeline",
                    "Email Notifications"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-text-secondary">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400"></span>
                  Not Included
                </h3>
                <ul className="space-y-4">
                  {[
                    "API Access",
                    "Single Sign-On (SSO)",
                    "Advanced Analytics",
                    "Advanced Reports",
                    "Custom Branding",
                    "Priority Support",
                    "Custom Integrations"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-text-secondary">
                      <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="bg-navy-800 p-8 rounded-2xl border border-white/5">
              <h3 className="text-xl font-bold mb-4">Trial Expiration</h3>
              <p className="text-text-secondary leading-relaxed mb-4">
                After your 7-day trial ends, your workspace becomes read-only.
                You may continue viewing your data, but new samples, approvals, uploads, projects, and invitations are disabled.
              </p>
              <p className="text-text-secondary leading-relaxed font-semibold">
                No data is deleted immediately.
              </p>
            </div>

            <div className="bg-navy-800 p-8 rounded-2xl border border-white/5">
              <h3 className="text-xl font-bold mb-4">Data Retention & Upgrades</h3>
              <p className="text-text-secondary leading-relaxed mb-4">
                Trial workspaces are retained for 45 days after expiration.
                Upgrade to any paid plan during this period to restore full access immediately.
              </p>
              <p className="text-text-secondary leading-relaxed">
                When you upgrade, all projects, samples, approvals, documents, clients, vendors, and workflow history remain intact.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link href="/trial" className="inline-flex items-center gap-2 bg-brand-teal text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:bg-brand-teal-hover transition-all transform hover:scale-105 group">
              Start Your Free Trial Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </main>

      <footer className="py-8 border-t border-white/10 text-center text-text-muted text-sm">
        <p>&copy; {new Date().getFullYear()} TextileOps. All rights reserved.</p>
      </footer>
    </div>
  );
}
