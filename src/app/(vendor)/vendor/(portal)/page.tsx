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
  MessageSquare,
  UploadCloud,
  AlertCircle,
  FileCheck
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

  // 1. Fetch vendor details
  const vendorInfo = await prisma.vendor.findUnique({
    where: { id: vendorId }
  });

  // 2. Fetch all active tasks assigned to this vendor
  const allTasks = await prisma.task.findMany({
    where: { 
      companyId, 
      vendorId,
      status: { notIn: ['COMPLETED', 'ARCHIVED'] }
    },
    orderBy: { dueDate: 'asc' }
  });

  // 3. Filter pending requests (tasks of type QA, APPROVAL, DOCUMENTATION)
  const pendingRequests = allTasks.filter(t => 
    t.type === 'QA' || t.type === 'APPROVAL' || t.type === 'DOCUMENTATION'
  );

  // 4. Fetch shared documents (VENDOR_VISIBLE)
  const documents = await prisma.document.findMany({
    where: {
      companyId,
      visibility: 'VENDOR_VISIBLE',
      vendorId,
      status: 'ACTIVE'
    },
    orderBy: { createdAt: 'desc' },
    take: 5
  });

  // 5. Fetch recent communications (non-internal comments linked to this vendor)
  const communications = await prisma.comment.findMany({
    where: {
      vendorId,
      isInternal: false
    },
    include: {
      user: {
        select: {
          name: true,
          image: true,
          role: true
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 4
  });

  // Calculations
  const openTasksCount = allTasks.length;
  const requestsCount = pendingRequests.length;
  const docsCount = documents.length;

  return (
    <div className="space-y-8">
      {titleTag("Supplier Portal Overview")}

      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-brand-teal/10 via-[#2563EB]/5 to-transparent border border-white/5 rounded-3xl p-8 md:p-10">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-black uppercase tracking-widest border border-brand-teal/20">
            Supplier Workspace
          </span>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            Welcome, {vendorInfo?.name || 'Partner Supplier'}
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Review your active fabric manufacturing tasks, reply to QA & approval requests, and upload verification reports.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-brand-teal/5 blur-[120px] rounded-full pointer-events-none" />
      </div>

      {/* Stats Row */}
      <div className="grid sm:grid-cols-3 gap-6">
        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 hover:border-brand-teal/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-brand-teal/10 rounded-xl">
              <ListTodo className="w-5 h-5 text-brand-teal" />
            </div>
            <span className="text-2xl font-black text-white">{openTasksCount}</span>
          </div>
          <h3 className="text-sm font-bold text-slate-300">Open Tasks</h3>
          <p className="text-xs text-slate-500 mt-1">Total pending production actions</p>
        </div>

        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 hover:border-brand-teal/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-brand-teal/10 rounded-xl">
              <FileCheck className="w-5 h-5 text-brand-teal" />
            </div>
            <span className="text-2xl font-black text-white">{requestsCount}</span>
          </div>
          <h3 className="text-sm font-bold text-slate-300">Pending Requests</h3>
          <p className="text-xs text-slate-500 mt-1">QA & approvals awaiting reply</p>
        </div>

        <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 hover:border-brand-teal/30 transition-all group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-brand-teal/10 rounded-xl">
              <FileText className="w-5 h-5 text-brand-teal" />
            </div>
            <span className="text-2xl font-black text-white">{docsCount}</span>
          </div>
          <h3 className="text-sm font-bold text-slate-300">Specs & Files</h3>
          <p className="text-xs text-slate-500 mt-1">Shared compliance & technical sheets</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Column: Assigned Tasks & Requests (Span 2) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Active Tasks & Requests */}
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-brand-teal" />
                Active Tasks & Information Requests
              </h3>
              <Link href="/tasks" className="text-xs font-bold text-brand-teal hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-4">
              {allTasks.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-white/5 rounded-xl">
                  <p className="text-sm text-slate-500">No active tasks assigned.</p>
                </div>
              ) : (
                allTasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 rounded-xl p-4 transition-all flex items-center justify-between">
                    <div className="space-y-1.5 pr-4 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                          task.priority === 'URGENT' || task.priority === 'HIGH' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-500/10 text-slate-400'
                        }`}>
                          {task.priority}
                        </span>
                        {task.type !== 'PRODUCTION' && (
                          <span className="px-2 py-0.5 rounded text-[8px] font-bold uppercase bg-brand-teal/10 text-brand-teal">
                            {task.type} Request
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-white truncate">{task.title}</h4>
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-500" />
                          Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
                        </span>
                        {task.status === 'BLOCKED' && (
                          <span className="text-rose-400 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" /> Blocked
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        task.status === 'IN_PROGRESS' ? 'bg-blue-500/10 text-blue-400' :
                        task.status === 'BLOCKED' ? 'bg-rose-500/10 text-rose-400' : 'bg-white/5 text-slate-300'
                      }`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Communications feed */}
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 space-y-6">
            <h3 className="font-bold text-base text-white flex items-center gap-2 border-b border-white/5 pb-4">
              <MessageSquare className="w-4 h-4 text-brand-teal" />
              Shared Coordinator Messages
            </h3>

            <div className="space-y-4">
              {communications.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-white/5 rounded-xl">
                  <p className="text-sm text-slate-500">No shared communication logs.</p>
                </div>
              ) : (
                communications.map((comm) => (
                  <div key={comm.id} className="bg-white/[0.01] border border-white/5 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-200">{comm.user.name || 'Coordinator'}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400 bg-white/5 px-2 py-0.5 rounded uppercase text-[9px]">{comm.user.role}</span>
                      </div>
                      <span className="text-slate-500">{new Date(comm.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed font-light">{comm.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Deadlines & Documents (Span 1) */}
        <div className="space-y-8">
          
          {/* Upcoming Deadlines */}
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 space-y-6">
            <h3 className="font-bold text-base text-white flex items-center gap-2 border-b border-white/5 pb-4">
              <Clock className="w-4 h-4 text-rose-400" />
              Critical Deadlines
            </h3>

            <div className="space-y-4">
              {allTasks.filter(t => t.dueDate).slice(0, 4).length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No deadlines listed.</p>
              ) : (
                allTasks.filter(t => t.dueDate).slice(0, 4).map((task) => (
                  <div key={task.id} className="flex items-center justify-between py-1">
                    <div className="min-w-0 pr-4">
                      <h4 className="text-xs font-bold text-white truncate">{task.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Status: {task.status}</p>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-1 rounded shrink-0 ${
                      task.priority === 'URGENT' || task.priority === 'HIGH' 
                        ? 'bg-rose-500/10 text-rose-400' 
                        : 'bg-orange-500/10 text-orange-400'
                    }`}>
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) : ''}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick upload & Documents card */}
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 space-y-6">
            <h3 className="font-bold text-base text-white flex items-center gap-2 border-b border-white/5 pb-4">
              <UploadCloud className="w-4 h-4 text-brand-teal" />
              Quick Documentation
            </h3>
            
            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Need to submit fabric testing records or specification revisions? Use the upload portal to safely share documents.
              </p>
              
              <Link
                href="/documents"
                className="w-full py-3 bg-brand-teal hover:bg-brand-teal/90 text-navy-950 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer text-center"
              >
                <UploadCloud className="w-4 h-4" />
                Upload / View Documents
              </Link>
            </div>

            {/* List short shared docs */}
            {documents.length > 0 && (
              <div className="pt-4 border-t border-white/5 space-y-3">
                <h4 className="text-xs font-bold text-slate-300">Recently Shared Files</h4>
                <div className="space-y-2">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 truncate max-w-[150px]">{doc.name}</span>
                      <span className="text-slate-500 text-[10px]">{new Date(doc.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function titleTag(title: string) {
  return (
    <>
      <title>{title} | TextileOps Portal</title>
      <meta name="description" content="Manage fabric operations, QA guidelines, and submit verification updates securely." />
    </>
  );
}
