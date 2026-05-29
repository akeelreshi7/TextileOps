import React from 'react';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/server/db/prisma';
import { 
  ListTodo, 
  Layers, 
  FileText, 
  ArrowRight,
  Clock,
  ChevronRight,
  UploadCloud
} from 'lucide-react';

export default async function VendorPortalDashboard() {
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

  // Fetch vendor details
  const vendorInfo = await prisma.vendor.findUnique({
    where: { id: vendorId }
  });

  // Fetch tasks assigned to vendor
  const tasks = await prisma.task.findMany({
    where: { companyId, vendorId },
    orderBy: { dueDate: 'asc' },
    take: 5
  });

  // Fetch samples assigned to vendor
  const samples = await prisma.sample.findMany({
    where: { companyId, vendorId },
    orderBy: { updatedAt: 'desc' },
    take: 5
  });

  // Fetch shared documents
  const documents = await prisma.document.findMany({
    where: {
      companyId,
      visibility: 'VENDOR_VISIBLE',
      vendorId
    },
    orderBy: { createdAt: 'desc' },
    take: 5
  });

  // Calculate stats
  const pendingTasksCount = tasks.filter(t => t.status !== 'COMPLETED' && t.status !== 'ARCHIVED').length;
  const totalSamplesCount = samples.length;
  const totalDocsCount = documents.length;

  return (
    <div className="space-y-8">
      {/* Hero section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-orange-500/10 via-[#2563EB]/5 to-transparent border border-white/5 rounded-3xl p-8 md:p-10">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-block px-3 py-1 bg-orange-500/10 text-orange-400 rounded-full text-[10px] font-black uppercase tracking-widest">
            Supplier Portal Overview
          </span>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            Welcome, {vendorInfo?.name || 'Partner Supplier'}
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Manage your fabric manufacturing tasks, view shared specification sheets, and upload proof of delivery or testing documents.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-orange-500/5 blur-[120px] rounded-full pointer-events-none" />
      </div>

      {/* Stats row */}
      <div className="grid sm:grid-cols-3 gap-6">
        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 hover:border-orange-500/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-orange-500/10 rounded-xl">
              <ListTodo className="w-5 h-5 text-orange-400" />
            </div>
            <span className="text-2xl font-black text-white">{pendingTasksCount}</span>
          </div>
          <h3 className="text-sm font-bold text-slate-300">Pending Tasks</h3>
          <p className="text-xs text-slate-500 mt-1">Actions requiring your attention</p>
        </div>

        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 hover:border-orange-500/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-orange-500/10 rounded-xl">
              <Layers className="w-5 h-5 text-orange-400" />
            </div>
            <span className="text-2xl font-black text-white">{totalSamplesCount}</span>
          </div>
          <h3 className="text-sm font-bold text-slate-300">Assigned Samples</h3>
          <p className="text-xs text-slate-500 mt-1">Fabric samples assigned to you</p>
        </div>

        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 hover:border-orange-500/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-orange-500/10 rounded-xl">
              <FileText className="w-5 h-5 text-orange-400" />
            </div>
            <span className="text-2xl font-black text-white">{totalDocsCount}</span>
          </div>
          <h3 className="text-sm font-bold text-slate-300">Specs & Files</h3>
          <p className="text-xs text-slate-500 mt-1">Shared documents & spec packages</p>
        </div>
      </div>

      {/* Main Grid: Tasks & Uploads */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Tasks List */}
        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-orange-400" />
              Active Production Tasks
            </h3>
            <Link href="/vendor/tasks" className="text-xs font-bold text-orange-400 hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {tasks.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No tasks assigned yet.</p>
            ) : (
              tasks.map((task) => (
                <div key={task.id} className="bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 rounded-xl p-4 transition-all flex items-center justify-between">
                  <div className="space-y-1 pr-4 min-w-0">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                      task.priority === 'URGENT' || task.priority === 'HIGH' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-500/10 text-slate-400'
                    }`}>
                      {task.priority}
                    </span>
                    <h4 className="text-sm font-bold text-white truncate">{task.title}</h4>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="px-2.5 py-1 bg-white/5 rounded-full text-[10px] font-bold text-slate-300">
                      {task.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Upload action card */}
        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="font-bold text-base text-white flex items-center gap-2 border-b border-white/5 pb-4">
              <UploadCloud className="w-4 h-4 text-orange-400" />
              Document Upload
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Upload quality test reports, packaging slips, or production log sheets to attach them directly to your coordinated fabric specifications.
            </p>
          </div>
          <Link
            href="/vendor/uploads"
            className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 text-navy-950 rounded-xl font-black text-xs transition-all shadow-[0_4px_15px_rgba(249,115,22,0.25)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            Go to Uploads Manager
          </Link>
        </div>
      </div>
    </div>
  );
}
