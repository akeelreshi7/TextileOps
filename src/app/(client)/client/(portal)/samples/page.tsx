import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { Layers } from 'lucide-react';
import { ClientSamplesGrid } from '@/components/clients/client-samples-grid';

import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Fabric Samples Directory | TextileOps Portal",
  description: "",
};

export default async function ClientSamplesPage() {
  const session = await auth();
  const companyId = session?.user?.companyId;
  const clientId = session?.user?.clientId;

  if (!companyId || !clientId) {
    return (
      <div className="bg-navy-800 rounded-2xl p-8 border border-white/5 text-center">
        <h3 className="text-lg font-bold text-white mb-2">Workspace Configuration Missing</h3>
        <p className="text-slate-400 text-sm">Your client portal account is not fully configured.</p>
      </div>
    );
  }

  // Fetch client-visible samples with their documents and approvals
  const rawSamples = await prisma.sample.findMany({
    where: {
      companyId,
      OR: [
        { clientId },
        { project: { clientId } }
      ],
      clientVisible: true
    },
    include: { 
      project: true, 
      vendor: true,
      documents: {
        where: { visibility: 'CLIENT_VISIBLE' }
      },
      approvals: true
    },
    orderBy: { updatedAt: 'desc' }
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

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-teal" />
            Fabric Samples Directory
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Review shared physical and technical fabric sheets, linked tech packs, and submit sign-off decisions.
          </p>
        </div>
      </div>

      <ClientSamplesGrid initialSamples={samples} />
    </div>
  );
}
