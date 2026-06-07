import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, ShieldAlert, ArrowRight, Layers, FileCheck, FileText } from 'lucide-react';

import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Welcome to TextileOps | Supplier Hub",
  description: "",
};

export default async function VendorOnboardingPage() {
  const session = await auth();

  // Guard access
  if (!session?.user) {
    redirect('/login');
  }

  const role = session.user.role?.toUpperCase();
  if (role !== "VENDOR_USER" && role !== "ADMIN") {
    redirect('/login');
  }

  const vendorId = session.user.vendorId;
  const companyId = session.user.companyId;

  if (!vendorId || !companyId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-900 p-4">
        <div className="w-full max-w-md bg-navy-800 p-8 rounded-3xl border border-red-500/20 text-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
          <h1 className="text-xl font-bold text-white">Missing Configuration</h1>
          <p className="text-sm text-slate-400">Your user profile does not have a supplier workspace assignment. Please contact support.</p>
        </div>
      </div>
    );
  }

  // Fetch partner info
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { name: true }
  });

  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId },
    select: { name: true }
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-900 p-4 text-white font-sans">

      <div className="w-full max-w-2xl bg-navy-800 rounded-3xl border border-white/5 shadow-2xl p-8 md:p-12 relative overflow-hidden">

        {/* Decorative background blur */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-brand-teal/5 blur-[80px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#2563EB]/5 blur-[80px] rounded-full pointer-events-none" />

        <div className="relative z-10 space-y-8">

          {/* Logo and title */}
          <div className="space-y-4">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-teal text-navy-900 font-black text-2xl">
              T
            </div>
            <div className="space-y-1">
              <span className="text-xs font-black uppercase text-brand-teal tracking-widest">Collaboration Hub</span>
              <h1 className="text-3xl font-bold tracking-tight">Setup Completed Successfully!</h1>
            </div>
          </div>

          <div className="h-px bg-white/5" />

          {/* Core message */}
          <div className="space-y-4">
            <p className="text-slate-300 text-sm leading-relaxed">
              Welcome, <span className="font-bold text-white">{session.user.name}</span>. You have joined the secure collaboration space of{' '}
              <span className="font-bold text-brand-teal">{company?.name || 'TextileOps Partner'}</span> representing{' '}
              <span className="font-bold text-white">{vendor?.name || 'Partner Supplier'}</span>.
            </p>
          </div>

          {/* Quick guide */}
          <div className="space-y-4 bg-navy-900/40 p-6 rounded-2xl border border-white/5">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3">Your Capabilities</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Layers className="w-5 h-5 text-brand-teal" />
                <h4 className="text-xs font-bold text-slate-200">Track Tasks</h4>
                <p className="text-[10px] text-slate-400 leading-normal">
                  View fabrication workflows, instructions, and update production statuses.
                </p>
              </div>

              <div className="space-y-2">
                <FileCheck className="w-5 h-5 text-brand-teal" />
                <h4 className="text-xs font-bold text-slate-200">QA Audits</h4>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Respond to lab dip approvals and upload quality inspection reports.
                </p>
              </div>

              <div className="space-y-2">
                <FileText className="w-5 h-5 text-brand-teal" />
                <h4 className="text-xs font-bold text-slate-200">Spec Registry</h4>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Download shared tech sheets and upload verification files.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between pt-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Workspace connected</span>
            </div>

            <Link
              href="/"
              className="w-full sm:w-auto px-8 py-4 bg-brand-teal hover:bg-brand-teal/90 text-navy-950 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_15px_rgba(31,169,113,0.15)] group"
            >
              Enter Supplier Portal
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
