import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { PackageCheck, Clock, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

export default async function VendorProductionOrdersPage() {
  const session = await auth();
  const companyId = session?.user?.companyId;
  const vendorId = session?.user?.vendorId;

  if (!companyId || !vendorId) {
    return (
      <div className="bg-navy-800 rounded-2xl p-8 border border-white/5 text-center">
        <h3 className="text-lg font-bold text-white mb-2">Workspace Configuration Missing</h3>
        <p className="text-slate-400 text-sm">
          Your vendor account is not associated with a specific partner supplier. Please contact support.
        </p>
      </div>
    );
  }

  const productionOrders = await prisma.productionOrder.findMany({
    where: {
      companyId,
      vendorId,
      status: { not: 'PENDING' }, // Vendors only see released orders
    },
    include: {
      sample: {
        select: {
          name: true,
          sku: true,
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <PackageCheck className="w-6 h-6 text-brand-teal" />
            Production Orders
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage and track active manufacturing orders released to you.
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        {productionOrders.length === 0 ? (
          <div className="bg-navy-800 border border-dashed border-white/10 rounded-2xl p-12 text-center">
            <PackageCheck className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">No Active Orders</h3>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              You do not have any active production orders. New orders will appear here once they are released by the coordinator.
            </p>
          </div>
        ) : (
          productionOrders.map((order: any) => (
            <Link key={order.id} href={`/production-orders/${order.id}`}>
              <div className="bg-navy-800 border border-white/5 rounded-xl p-6 hover:border-brand-teal/30 hover:bg-navy-800/80 transition-all group flex flex-col md:flex-row gap-6 md:items-center justify-between">
                
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded bg-brand-teal/10 text-brand-teal text-[10px] font-black uppercase tracking-wider">
                      {order.poNumber}
                    </span>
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
                  
                  <h3 className="text-lg font-bold text-white group-hover:text-brand-teal transition-colors">
                    {order.sampleName || order.sample?.name || 'Unnamed Spec'}
                  </h3>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span>Qty: <strong className="text-white">{order.quantity} {order.unit}</strong></span>
                    {order.dueDate && (
                      <span className="flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Due: <strong className="text-white">{format(new Date(order.dueDate), 'MMM d, yyyy')}</strong>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-brand-teal text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0">
                  View Details <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
