import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { notFound, redirect } from 'next/navigation';
import { PackageCheck, Clock, CheckCircle2, AlertCircle, FileText, UploadCloud, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { VendorPoActions } from './vendor-po-actions';

export default async function VendorProductionOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await auth();
  const companyId = session?.user?.companyId;
  const vendorId = session?.user?.vendorId;

  if (!companyId || !vendorId) {
    redirect('/vendor/login');
  }

  const order = await prisma.productionOrder.findUnique({
    where: {
      id: resolvedParams.id,
      companyId,
      vendorId,
    },
    include: {
      qaSubmissions: {
        orderBy: { createdAt: 'desc' }
      },
      documents: true
    }
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
        <Link href="/vendor/production-orders" className="hover:text-white transition-colors">Production Orders</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-brand-teal">{order.poNumber}</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-white">
              {order.sampleName || 'Unnamed Spec'}
            </h1>
            <span className={`px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
              order.status === 'RELEASED' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
              order.status === 'IN_PRODUCTION' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
              order.status === 'QA_REVIEW' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
              order.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
              'bg-slate-500/10 text-slate-400 border border-white/10'
            }`}>
              {order.status === 'COMPLETED' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
              {order.status.replace('_', ' ')}
            </span>
          </div>
          <p className="text-slate-400 text-sm">
            PO Number: <strong className="text-white font-mono">{order.poNumber}</strong>
          </p>
        </div>
        
        {/* Actions Dropdown for Vendor */}
        <VendorPoActions orderId={order.id} currentStatus={order.status} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Col: Order Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-white/5 pb-4 mb-4 flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-brand-teal" />
              Order Specifications
            </h3>
            
            <div className="grid sm:grid-cols-2 gap-6 text-sm">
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
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-purple-400" />
                QA Submissions
              </h3>
            </div>

            {order.qaSubmissions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-500 text-sm">No QA submissions yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {order.qaSubmissions.map((qa: any) => (
                  <div key={qa.id} className="bg-navy-900/50 border border-white/5 rounded-xl p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">
                        {format(new Date(qa.createdAt), 'MMM d, yyyy h:mm a')}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                        qa.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400' :
                        qa.status === 'REJECTED' ? 'bg-red-500/10 text-red-400' :
                        'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {qa.status}
                      </span>
                    </div>
                    {qa.comments && <p className="text-sm text-slate-400">{qa.comments}</p>}
                    {qa.status === 'REJECTED' && qa.internalNotes && (
                      <div className="mt-2 p-3 bg-red-500/5 border border-red-500/10 rounded-lg">
                        <span className="block text-xs font-bold text-red-400 mb-1 uppercase tracking-widest">Rejection Reason</span>
                        <p className="text-sm text-red-300/80">{qa.internalNotes}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Shipping & Files */}
        <div className="space-y-6">
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6">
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
