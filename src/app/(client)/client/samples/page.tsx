import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { Layers, Calendar } from 'lucide-react';

export default async function ClientSamplesPage() {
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

  // Fetch client-visible samples
  const samples = await prisma.sample.findMany({
    where: {
      companyId,
      project: { clientId },
      clientVisible: true
    },
    include: { project: true, vendor: true },
    orderBy: { updatedAt: 'desc' }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-teal" />
            Fabric Samples Directory
          </h2>
          <p className="text-xs text-slate-400 mt-1">Shared physical and technical fabric sheets in production</p>
        </div>
      </div>

      {samples.length === 0 ? (
        <div className="bg-navy-800 rounded-2xl border border-white/5 p-12 text-center">
          <p className="text-slate-500 text-sm">No fabric samples shared with your workspace yet.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {samples.map((sample) => (
            <div key={sample.id} className="bg-navy-800 border border-white/5 rounded-2xl overflow-hidden hover:border-brand-teal/40 transition-all flex flex-col justify-between">
              <div className="p-5 space-y-4">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-brand-teal font-black uppercase tracking-wider">{sample.sku || 'SKU'}</span>
                  <span className="px-2.5 py-0.5 bg-white/5 border border-white/5 text-[10px] font-bold rounded-full text-slate-300">
                    {sample.status}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-1 truncate">{sample.name}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{sample.internalNotes || 'No notes shared.'}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 bg-white/[0.01] border border-white/5 p-3.5 rounded-xl text-xs">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500">Composition</span>
                    <p className="font-bold text-slate-300 truncate">{sample.composition}</p>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500">GSM</span>
                    <p className="font-bold text-slate-300">{sample.gsm} gsm</p>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500">Weave</span>
                    <p className="font-bold text-slate-300 truncate">{sample.weaveType || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500">Finish</span>
                    <p className="font-bold text-slate-300 truncate">{sample.finishType || 'N/A'}</p>
                  </div>
                </div>
              </div>
              <div className="border-t border-white/[0.04] p-4 bg-white/[0.01] flex justify-between items-center text-xs text-slate-500">
                <span className="truncate max-w-[120px]">Project: {sample.project?.name || 'General'}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(sample.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
