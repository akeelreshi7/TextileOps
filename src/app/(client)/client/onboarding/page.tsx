import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { redirect } from 'next/navigation';
import { ArrowRight, Briefcase, CheckCircle2, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Welcome to TextileOps | Onboarding",
  description: "",
};

export default async function ClientOnboardingPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const clientId = session.user.clientId;
  const companyId = session.user.companyId;

  if (!clientId || !companyId) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-navy-900 border border-white/10 p-8 rounded-3xl text-center">
          <ShieldAlert className="w-16 h-16 text-rose-400 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-slate-400 text-sm mb-6">
            This account is not associated with an external buyer account.
          </p>
          <Link href="/login" className="px-6 py-2 bg-white/10 hover:bg-white/15 text-white rounded-xl font-bold text-xs transition-all">
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  // Fetch company & client name
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { name: true }
  });

  const client = await prisma.client.findUnique({
    where: { id: clientId },
    select: { name: true }
  });

  // Fetch client's projects
  const projects = await prisma.project.findMany({
    where: {
      companyId,
      clientId,
      status: 'ACTIVE'
    },
    orderBy: { updatedAt: 'desc' }
  });

  return (
    <div className="min-h-screen bg-navy-950 text-white flex flex-col justify-center items-center p-6 selection:bg-brand-teal selection:text-navy-900">

      <div className="w-full max-w-2xl bg-navy-900 border border-white/5 shadow-2xl rounded-3xl p-8 md:p-12 space-y-8 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-teal/5 blur-[120px] rounded-full pointer-events-none" />

        <div className="space-y-4 relative z-10">
          <div className="w-12 h-12 bg-brand-teal/15 text-brand-teal border border-brand-teal/20 rounded-2xl flex items-center justify-center font-black text-xl">
            T
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
            Welcome to the Client Portal, <span className="text-brand-teal">{session.user.name}</span>
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed max-w-xl">
            You've been successfully onboarded to the {company?.name || 'TextileOps'} partner network representing <strong className="text-white">{client?.name}</strong>. Here, you can review fabric specifications, track quality inspections, and sign off on active production runs.
          </p>
        </div>

        <div className="border-t border-white/5 pt-8 space-y-6">
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-brand-teal" />
              Active Assigned Projects ({projects.length})
            </h3>

            {projects.length === 0 ? (
              <p className="text-xs text-text-muted italic">No active production runs assigned to your account yet.</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4 max-h-60 overflow-y-auto pr-2">
                {projects.map((proj) => (
                  <div key={proj.id} className="p-4 bg-navy-955 border border-white/[0.03] rounded-xl flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-teal/10 flex items-center justify-center text-brand-teal shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{proj.name}</p>
                      <p className="text-[10px] text-text-muted mt-1 uppercase font-black tracking-widest">Stage: {proj.stage.replace('_', ' ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-text-muted">
            TextileOps Secure Client Sandbox
          </p>
          <Link
            href="/"
            className="w-full sm:w-auto px-8 py-3.5 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-brand-teal/10 transition-all cursor-pointer group"
          >
            Enter Portal Workspace
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
