import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { FileText, Download, Calendar, HardDrive } from 'lucide-react';

export default async function ClientDocumentsPage() {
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

  // Fetch client-visible documents
  const documents = await prisma.document.findMany({
    where: {
      companyId,
      visibility: 'CLIENT_VISIBLE',
      OR: [
        { project: { clientId } },
        { sample: { project: { clientId } } }
      ]
    },
    include: { project: true, sample: true },
    orderBy: { createdAt: 'desc' }
  });

  const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-brand-teal" />
          Tech Packs & Shared Documents
        </h2>
        <p className="text-xs text-slate-400 mt-1">Access product specification files, QA reports, and other shared documents</p>
      </div>

      {documents.length === 0 ? (
        <div className="bg-navy-800 rounded-2xl border border-white/5 p-12 text-center">
          <p className="text-slate-500 text-sm">No documents shared with your workspace yet.</p>
        </div>
      ) : (
        <div className="bg-navy-800 border border-white/5 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.02] text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-white/5">
                <tr>
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">Type</th>
                  <th className="py-4 px-6">Scope / Context</th>
                  <th className="py-4 px-6">Size</th>
                  <th className="py-4 px-6">Shared Date</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-4 px-6 font-bold text-white max-w-xs truncate flex items-center gap-2">
                      <FileText className="w-4 h-4 text-brand-teal shrink-0" />
                      <span>{doc.name}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-0.5 bg-brand-teal/10 border border-brand-teal/20 text-[10px] font-bold text-brand-teal rounded">
                        {doc.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-300">
                      {doc.sample ? `Sample: ${doc.sample.name}` : doc.project ? `Project: ${doc.project.name}` : 'General'}
                    </td>
                    <td className="py-4 px-6 text-slate-400 flex items-center gap-1">
                      <HardDrive className="w-3.5 h-3.5 text-slate-600" />
                      <span>{formatBytes(doc.sizeBytes)}</span>
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-600" />
                        <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <a
                        href={`/api/documents/${doc.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-teal hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
