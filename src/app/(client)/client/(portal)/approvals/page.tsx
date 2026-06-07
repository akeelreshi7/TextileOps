import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Fabric Approvals | TextileOps Portal",
  description: "",
};

import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { GitPullRequest, Clock, CheckCircle2, XCircle, ChevronRight, Calendar } from 'lucide-react';
import Link from 'next/link';

export default async function ClientApprovalsPage() {
  const session = await auth();
  const companyId = session?.user?.companyId;
  const clientId = session?.user?.clientId;

  if (!companyId || !clientId) {
    return (
      <div className="bg-navy-800 rounded-2xl p-8 border border-white/5 text-center">
        <h3 className="text-lg font-bold text-white mb-2">Workspace Configuration Missing</h3>
      </div>
    );
  }

  // Fetch approvals
  const approvals = await prisma.approval.findMany({
    where: { companyId, clientId },
    include: { sample: true },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <GitPullRequest className="w-5 h-5 text-brand-teal" />
          Fabric Approvals & Sign-Offs
        </h2>
        <p className="text-xs text-slate-400 mt-1">Review spec sheets and record sign-off decisions for active fabric productions.</p>
      </div>

      {approvals.length === 0 ? (
        <div className="bg-navy-800 rounded-2xl border border-white/5 p-12 text-center">
          <p className="text-slate-500 text-sm">No approvals requested for your account yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {approvals.map((approval) => {
            const isApproved = approval.status === 'APPROVED';
            const isRejected = approval.status === 'REVISION_REQUESTED';
            const isPending = !isApproved && !isRejected;

            return (
              <div 
                key={approval.id} 
                className="bg-navy-800 border border-white/5 rounded-2xl p-5 hover:border-brand-teal/30 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[10px] text-brand-teal font-black uppercase tracking-wider">{approval.sample?.sku || 'SKU'}</span>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                      isApproved ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      isRejected ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                      'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {approval.status.replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white truncate">{approval.sample?.name}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      Deadline: {approval.deadline ? new Date(approval.deadline).toLocaleDateString() : 'N/A'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      Created: {new Date(approval.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-stretch sm:self-center justify-between border-t sm:border-t-0 border-white/5 pt-3 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Sign-Off Stage</p>
                    <p className="text-xs font-bold text-slate-300 mt-0.5">{approval.status.replace('_', ' ')}</p>
                  </div>
                  <Link
                    href={`/approvals/${approval.id}?token=${approval.clientToken}`}
                    className="flex items-center gap-1.5 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer"
                  >
                    Open Sheet
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
