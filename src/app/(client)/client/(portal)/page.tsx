import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Client Dashboard | TextileOps Portal",
  description: "Manage projects, samples, and approvals securely on the TextileOps Client Portal.",
};

import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { 
  GitPullRequest, 
  Layers, 
  FileText, 
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight
} from 'lucide-react';

export default async function ClientPortalDashboard() {
  const session = await auth();
  const companyId = session?.user?.companyId;
  const clientId = session?.user?.clientId;

  if (!companyId || !clientId) {
    return (
      <div className="bg-navy-800 rounded-2xl p-8 border border-white/5 text-center">
        <h3 className="text-lg font-bold text-white mb-2">Workspace Configuration Missing</h3>
        <p className="text-slate-400 text-sm">
          Your client account is not associated with a specific partner client. Please contact support.
        </p>
      </div>
    );
  }

  // Fetch client details
  const clientInfo = await prisma.client.findUnique({
    where: { id: clientId }
  });

  // Fetch approvals
  const approvals = await prisma.approval.findMany({
    where: { companyId, clientId },
    include: { sample: true },
    orderBy: { createdAt: 'desc' },
    take: 5
  });

  // Fetch samples visible to client
  const rawSamples = await prisma.sample.findMany({
    where: {
      companyId,
      project: { clientId },
      clientVisible: true
    },
    include: { project: true },
    orderBy: { updatedAt: 'desc' },
    take: 5
  });

  const stageToStatusMap: Record<string, string> = {
    DRAFT: 'draft',
    INTERNAL_QC: 'internal_review',
    QA_REVIEW: 'qa_review',
    READY_TO_SEND: 'ready_to_send',
    BUYER_PENDING: 'client_review',
    REVISION_REQUIRED: 'revision_requested',
    BUYER_APPROVED: 'approved',
    PRODUCTION_READY: 'production_ready',
    ARCHIVED: 'archived',
    REJECTED: 'rejected'
  };

  const samples = rawSamples.map(sample => ({
    ...sample,
    status: stageToStatusMap[sample.stage] || 'draft'
  }));

  // Fetch documents shared with client
  const documents = await prisma.document.findMany({
    where: {
      companyId,
      visibility: 'CLIENT_VISIBLE',
      OR: [
        { project: { clientId } },
        { sample: { project: { clientId } } }
      ]
    },
    orderBy: { createdAt: 'desc' },
    take: 5
  });

  // Calculate stats
  const pendingApprovalsCount = approvals.filter(a => a.status !== 'APPROVED' && a.status !== 'REJECTED').length;
  const totalSamplesCount = samples.length;
  const totalDocsCount = documents.length;

  return (
    <div className="space-y-8">
      {/* Hero Welcome section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-brand-teal/10 via-[#2563EB]/5 to-transparent border border-white/5 rounded-3xl p-8 md:p-10">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-black uppercase tracking-widest">
            Client Portal Overview
          </span>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            Welcome to {clientInfo?.name || 'Partner Workspace'}
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Review your ongoing fabric samples, track revisions, upload tech feedback, and sign off specs directly in real-time.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-brand-teal/5 blur-[120px] rounded-full pointer-events-none" />
      </div>

      {/* Stats row */}
      <div className="grid sm:grid-cols-3 gap-6">
        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 hover:border-brand-teal/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-brand-teal/10 rounded-xl">
              <GitPullRequest className="w-5 h-5 text-brand-teal" />
            </div>
            <span className="text-2xl font-black text-white">{pendingApprovalsCount}</span>
          </div>
          <h3 className="text-sm font-bold text-slate-300">Pending Sign-Offs</h3>
          <p className="text-xs text-slate-500 mt-1">Approvals waiting for your review</p>
        </div>

        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 hover:border-brand-teal/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-brand-teal/10 rounded-xl">
              <Layers className="w-5 h-5 text-brand-teal" />
            </div>
            <span className="text-2xl font-black text-white">{totalSamplesCount}</span>
          </div>
          <h3 className="text-sm font-bold text-slate-300">Fabric Samples</h3>
          <p className="text-xs text-slate-500 mt-1">Active fabric samples shared with you</p>
        </div>

        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 hover:border-brand-teal/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-brand-teal/10 rounded-xl">
              <FileText className="w-5 h-5 text-brand-teal" />
            </div>
            <span className="text-2xl font-black text-white">{totalDocsCount}</span>
          </div>
          <h3 className="text-sm font-bold text-slate-300">Shared Documents</h3>
          <p className="text-xs text-slate-500 mt-1">Tech packs and compliance files</p>
        </div>
      </div>

      {/* Main Grid: Approvals & Samples */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Approvals List */}
        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <GitPullRequest className="w-4 h-4 text-brand-teal" />
              Fabric Approvals & Sign-Offs
            </h3>
            <Link href="/approvals" className="text-xs font-bold text-brand-teal hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
 
          <div className="space-y-4">
            {approvals.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No approvals requested yet.</p>
            ) : (
              approvals.map((approval) => (
                <div key={approval.id} className="bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 rounded-xl p-4 transition-all flex items-center justify-between">
                  <div className="space-y-1 pr-4 min-w-0">
                    <span className="text-[10px] text-brand-teal font-black uppercase tracking-wider">{approval.sample?.sku || 'SKU'}</span>
                    <h4 className="text-sm font-bold text-white truncate">{approval.sample?.name}</h4>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>Deadline: {approval.expiresAt ? new Date(approval.expiresAt).toLocaleDateString() : 'N/A'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      approval.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400' :
                      approval.status === 'REVISION_REQUESTED' ? 'bg-rose-500/10 text-rose-400' :
                      'bg-amber-500/10 text-amber-400'
                    }`}>
                      {approval.status.replace('_', ' ')}
                    </span>
                    <Link
                      href={`/approvals/${approval.id}?token=${approval.clientToken}`}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
 
        {/* Samples List */}
        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-teal" />
              Shared Fabric Samples
            </h3>
            <Link href="/samples" className="text-xs font-bold text-brand-teal hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {samples.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No fabric samples shared yet.</p>
            ) : (
              samples.map((sample) => (
                <div key={sample.id} className="bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 rounded-xl p-4 transition-all flex items-center justify-between">
                  <div className="space-y-1 pr-4 min-w-0">
                    <span className="text-[10px] text-brand-teal font-black uppercase tracking-wider">{sample.sku || 'N/A'}</span>
                    <h4 className="text-sm font-bold text-white truncate">{sample.name}</h4>
                    <p className="text-xs text-slate-400 truncate">{sample.composition} • {sample.gsm} gsm</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="px-2.5 py-1 bg-white/5 rounded-full text-[10px] font-bold text-slate-300">
                      {sample.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
