import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { notFound, redirect } from 'next/navigation';
import { PackageCheck, Clock, CheckCircle2, AlertCircle, FileText, UploadCloud, ChevronRight, Check, X, SlidersHorizontal } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { InternalPoActions } from './internal-po-actions';

export default async function InternalProductionOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await auth();
  const companyId = session?.user?.companyId;

  if (!companyId) {
    redirect('/login');
  }

  const order = await prisma.productionOrder.findUnique({
    where: {
      id: resolvedParams.id,
      companyId,
    },
    include: {
      qaSubmissions: {
        orderBy: { createdAt: 'desc' }
      },
      documents: true,
      vendor: true,
    }
  });

  if (!order) {
    notFound();
  }

  const vendors = await prisma.vendor.findMany({
    where: { companyId, status: 'ACTIVE' },
    select: { id: true, name: true }
  });

  // Find the active QA submission if any
  const pendingQaSubmission = order.qaSubmissions.find((qa: any) => qa.status === 'PENDING');

  return (
    <div className="space-y-6 pb-20">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest pt-6 px-6 lg:px-8">
        <Link href="/production-orders" className="hover:text-white transition-colors">Production Orders</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-brand-teal">{order.poNumber}</span>
      </div>

      <div className="px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-white">
                {order.sampleName || 'Unnamed Spec'}
              </h1>
              <span className={`px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1 border ${
                order.status === 'RELEASED' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                order.status === 'IN_PRODUCTION' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                order.status === 'QA_REVIEW' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                order.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                'bg-slate-500/10 text-slate-400 border-white/10'
              }`}>
                {order.status === 'COMPLETED' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                {order.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-slate-400 text-sm">
              PO Number: <strong className="text-white font-mono">{order.poNumber}</strong> • Vendor: <strong className="text-white">{order.vendor?.name || 'Unassigned'}</strong>
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 px-6 lg:px-8">
        {/* Left Col: Order Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-white/5 pb-4 mb-4 flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-brand-teal" />
              Order Specifications
            </h3>
            
            <div className="grid sm:grid-cols-3 gap-6 text-sm">
              <div className="space-y-4">
                <div>
                  <span className="block text-slate-500 text-xs mb-1">Quantity Requested</span>
                  <span className="font-bold text-white text-lg">{order.quantity} {order.unit}</span>
                </div>
                <div>
                  <span className="block text-slate-500 text-xs mb-1">Target Delivery</span>
                  <span className="font-bold text-white">
                    {order.dueDate ? format(new Date(order.dueDate), 'MMMM d, yyyy') : 'No deadline set'}
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <span className="block text-slate-500 text-xs mb-1">Fabric Composition</span>
                  <span className="font-medium text-white">{order.composition || 'N/A'}</span>
                </div>
                <div>
                  <span className="block text-slate-500 text-xs mb-1">Color / Pantone</span>
                  <span className="font-medium text-white">{order.color || 'N/A'} {order.pantone ? `(${order.pantone})` : ''}</span>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <span className="block text-slate-500 text-xs mb-1">GSM Weight</span>
                  <span className="font-medium text-white">{order.gsm || 'N/A'}</span>
                </div>
                <div>
                  <span className="block text-slate-500 text-xs mb-1">Construction</span>
                  <span className="font-medium text-white">{order.construction || 'N/A'}</span>
                </div>
              </div>
            </div>

            {order.productionNotes && (
              <div className="mt-6 pt-6 border-t border-white/5">
                <span className="block text-slate-500 text-xs mb-2 uppercase tracking-widest font-bold">Production Notes</span>
                <p className="text-slate-300 leading-relaxed text-sm bg-navy-900/50 p-4 rounded-xl border border-white/5">
                  {order.productionNotes}
                </p>
              </div>
            )}
          </div>

          {/* QA Submissions History */}
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-purple-400" />
                QA Inspection History
              </h3>
            </div>

            {order.qaSubmissions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-500 text-sm">No QA submissions yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {order.qaSubmissions.map((qa: any) => (
                  <div key={qa.id} className="bg-navy-900/50 border border-white/5 rounded-xl p-5 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">
                        {format(new Date(qa.createdAt), 'MMM d, yyyy h:mm a')}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                        qa.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400' :
                        qa.status === 'REJECTED' ? 'bg-red-500/10 text-red-400' :
                        'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                      }`}>
                        {qa.status}
                      </span>
                    </div>
                    {qa.comments && (
                      <div>
                        <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-500 mb-1">Vendor Comments</span>
                        <p className="text-sm text-slate-300">{qa.comments}</p>
                      </div>
                    )}
                    {(qa.internalNotes || qa.status !== 'PENDING') && (
                      <div className={`mt-2 p-3 border rounded-lg ${qa.status === 'APPROVED' ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-red-500/5 border-red-500/10'}`}>
                        <span className={`block text-[10px] uppercase font-bold tracking-widest mb-1 ${qa.status === 'APPROVED' ? 'text-emerald-400' : 'text-red-400'}`}>
                          Internal Review Notes
                        </span>
                        <p className={`text-sm ${qa.status === 'APPROVED' ? 'text-emerald-300/80' : 'text-red-300/80'}`}>
                          {qa.internalNotes || 'No notes provided.'}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Actions & Shipping */}
        <div className="space-y-6">
          
          {/* Action Panel for Internal Team */}
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 shadow-xl">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-white/5 pb-4 mb-4 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-brand-teal" />
              Workflow Actions
            </h3>
            
            {order.status === 'PLANNING' && (
              <div className="space-y-3">
                <p className="text-sm text-slate-400 leading-relaxed">
                  This order is in planning mode. Assign a vendor to proceed.
                </p>
                <InternalPoActions orderId={order.id} actionType="plan" vendors={vendors} />
              </div>
            )}

            {order.status === 'VENDOR_ASSIGNED' && (
              <div className="space-y-3">
                <p className="text-sm text-slate-400 leading-relaxed">
                  Vendor assigned! Review specifications and release to the vendor when ready.
                </p>
                <InternalPoActions orderId={order.id} actionType="release" />
              </div>
            )}

            {order.status === 'PENDING' && (
              <div className="space-y-3">
                <p className="text-sm text-slate-400 leading-relaxed">
                  This order has been created but not yet released to the vendor. Release it to notify the vendor and start the process.
                </p>
                <InternalPoActions orderId={order.id} actionType="release" />
              </div>
            )}

            {order.status === 'QA_REVIEW' && pendingQaSubmission && (
              <div className="space-y-4">
                <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
                  <h4 className="text-sm font-bold text-purple-400 mb-2">Pending QA Submission</h4>
                  <p className="text-xs text-purple-300/80 mb-4 leading-relaxed">
                    The vendor has submitted a QA inspection. Review the submission and approve it to complete the order, or reject it to request rework.
                  </p>
                  <InternalPoActions orderId={order.id} actionType="review_qa" qaSubmissionId={pendingQaSubmission.id} />
                </div>
              </div>
            )}

            {order.status === 'RELEASED' && (
              <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-center">
                <Clock className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                <p className="text-sm text-slate-300">Awaiting vendor to start production.</p>
              </div>
            )}

            {order.status === 'IN_PRODUCTION' && (
              <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl text-center">
                <Clock className="w-6 h-6 text-orange-400 mx-auto mb-2" />
                <p className="text-sm text-orange-300">Order is in production. Awaiting QA submission from vendor.</p>
              </div>
            )}

            {order.status === 'COMPLETED' && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-emerald-400">Production Complete</p>
                <p className="text-xs text-emerald-300 mt-1">This order has been fulfilled successfully.</p>
              </div>
            )}
          </div>

          {/* Shipping Destination */}
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-white/5 pb-4 mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-400" />
              Shipping Destination
            </h3>
            
            <div className="space-y-3 text-sm">
              <div>
                <span className="block text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-0.5">Company</span>
                <span className="font-medium text-white">{order.shipToCompany || 'N/A'}</span>
              </div>
              <div>
                <span className="block text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-0.5">Contact</span>
                <span className="font-medium text-white">{order.contactPerson || 'N/A'}</span>
              </div>
              {order.addressLine1 && (
                <div>
                  <span className="block text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-0.5">Address</span>
                  <span className="font-medium text-white block">{order.addressLine1}</span>
                  {order.addressLine2 && <span className="font-medium text-white block">{order.addressLine2}</span>}
                  <span className="font-medium text-white block">{order.city}, {order.stateProvince} {order.postalCode}</span>
                  <span className="font-medium text-white block">{order.country}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
