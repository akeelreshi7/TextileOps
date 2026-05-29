"use client";

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vendorsService } from '@/services/vendors';
import { 
  Building2, Mail, MapPin, Users, Briefcase, ExternalLink,
  ChevronLeft, Plus, CheckCircle2, Clock, ShieldCheck, 
  FileText, Activity, MessageSquare, AlertTriangle, Eye, EyeOff, Layers, FileSpreadsheet, Upload, Trash2
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton, DetailSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/page-header';
import { useToast } from '@/hooks/use-toast';

export default function VendorDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'samples' | 'projects' | 'tasks' | 'documents'>('overview');

  const { data: vendor, isLoading } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => vendorsService.getById(id as string),
  });

  const deleteMutation = useMutation({
    mutationFn: () => vendorsService.delete(id as string),
    onSuccess: () => {
      addToast('Supplier account completely deleted.', 'success');
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      router.push('/vendors');
    },
    onError: () => {
      addToast('Failed to delete supplier account.', 'error');
    }
  });

  const handleDelete = () => {
    if (!vendor) return;
    if (window.confirm(`WARNING: Deleting supplier "${vendor.name}" will completely hard-delete the supplier and all their compliance documents, tasks, and reports from the database and Cloudflare R2 storage.\n\nAre you sure you want to proceed?`)) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!vendor) return <div className="p-20 text-center text-text-muted font-bold">Vendor profile not found</div>;

  // Deriving metrics
  const activeTasks = (vendor.tasks || []).filter((t: any) => t.status !== 'COMPLETED' && t.status !== 'ARCHIVED');
  const delayedResponses = activeTasks.filter((t: any) => {
    const now = new Date();
    const isOverdue = t.dueDate && new Date(t.dueDate).getTime() < now.getTime();
    const isSlowWaiting = t.status === 'WAITING' && t.updatedAt && ((now.getTime() - new Date(t.updatedAt).getTime()) / (1000 * 60 * 60) > 48);
    return isOverdue || isSlowWaiting;
  });

  const qaFlags = activeTasks.filter((t: any) => t.type === 'QA');
  
  const activeProjectIds = new Set<string>();
  const activeProjects: any[] = [];
  (vendor.samples || []).forEach((s: any) => {
    if (s.project && s.project.status !== 'COMPLETED' && !activeProjectIds.has(s.project.id)) {
      activeProjectIds.add(s.project.id);
      activeProjects.push(s.project);
    }
  });

  const materials = vendor.materialTypes && vendor.materialTypes.length > 0
    ? vendor.materialTypes.join(', ')
    : vendor.category || 'General Sourcing';

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in">
      <title>Vendor Performance & SLA Profiles | TextileOps</title>
      <meta name="description" content="Monitor lead times, QA pass rate logs, active projects dependencies, and materials supplied by this mill." />
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/vendors" className="p-3 bg-navy-900 border border-white/5 hover:border-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-5 h-5 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
                {vendor.name}
              </h1>
              <span className="px-2 py-0.5 bg-brand-teal/10 text-brand-teal border border-brand-teal/20 rounded text-[10px] font-black uppercase tracking-widest">
                {vendor.status}
              </span>
            </div>
            <p className="text-text-muted text-sm font-bold flex items-center gap-2">
              <Building2 className="w-4 h-4" /> {materials} • {vendor.country || 'Global'}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="bg-navy-900 text-white px-6 py-3 rounded-xl font-bold transition-all border border-white/5 hover:bg-white/5 text-sm">
            Request Update
          </button>
          <button 
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 px-6 py-3 rounded-xl font-bold transition-all border border-rose-500/20 text-sm flex items-center gap-2 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            Delete Supplier
          </button>
          <button className="bg-brand-teal text-navy-950 px-6 py-3 rounded-xl font-black transition-all shadow-lg hover:shadow-brand-teal/20 text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Upload Document
          </button>
        </div>
      </div>

      {/* QUICK METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-navy-900 p-6 rounded-2xl border border-white/5">
          <Layers className="w-5 h-5 text-brand-teal mb-2" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Linked Samples</p>
          <p className="text-2xl font-black text-white">{vendor.samples?.length || 0}</p>
        </div>
        <div className="bg-navy-900 p-6 rounded-2xl border border-white/5">
          <Briefcase className="w-5 h-5 text-blue-400 mb-2" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Active Projects</p>
          <p className="text-2xl font-black text-white">{activeProjects.length}</p>
        </div>
        <div className="bg-navy-900 p-6 rounded-2xl border border-white/5">
          <Clock className="w-5 h-5 text-amber-400 mb-2" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Delayed Responses</p>
          <p className="text-2xl font-black text-white">{delayedResponses.length}</p>
        </div>
        <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 relative overflow-hidden">
          <ShieldCheck className="w-5 h-5 text-rose-400 mb-2 relative z-10" />
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1 relative z-10">QA Flags</p>
          <p className="text-2xl font-black text-white relative z-10">{qaFlags.length}</p>
          {qaFlags.length > 0 && <div className="absolute inset-0 bg-gradient-to-t from-rose-500/10 to-transparent" />}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* LEFT PANE */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* TABS */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-1 flex gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'samples', label: 'Samples', icon: Layers, count: vendor.samples?.length },
              { id: 'projects', label: 'Projects', icon: Briefcase, count: activeProjects.length },
              { id: 'tasks', label: 'Tasks', icon: FileSpreadsheet, count: activeTasks.length },
              { id: 'documents', label: 'Documents', icon: FileText },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                  activeTab === tab.id 
                    ? "bg-navy-955 text-white border border-white/5 shadow-inner" 
                    : "text-text-muted hover:text-white hover:bg-white/5"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={cn("px-1.5 py-0.5 rounded text-[10px]", activeTab === tab.id ? "bg-brand-teal/20 text-brand-teal" : "bg-white/10")}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
                <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Sourcing Performance Summary</h3>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <p className="text-xs text-text-muted">On-Time Sourcing Delivery</p>
                    <p className="text-xl font-bold text-white mt-1">94.2%</p>
                  </div>
                  <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                    <p className="text-xs text-text-muted">Avg Lead Time</p>
                    <p className="text-xl font-bold text-white mt-1">{vendor.leadTimeDays ? `${vendor.leadTimeDays} Days` : 'Not Tracked'}</p>
                  </div>
                </div>
              </div>

              {/* Blocking Issues */}
              {(qaFlags.length > 0 || delayedResponses.length > 0) && (
                <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Active Sourcing Blockers</h3>
                  <div className="space-y-3">
                    {qaFlags.map((flag: any) => (
                      <div key={flag.id} className="flex justify-between items-center p-4 bg-rose-500/5 rounded-xl border border-rose-500/10">
                        <div>
                          <p className="font-bold text-sm text-white">Quality Inspection Flag: {flag.title}</p>
                          <p className="text-xs text-text-muted mt-0.5">{flag.description || 'Pending QA inspection response.'}</p>
                        </div>
                        <span className="px-2 py-1 rounded bg-rose-500/10 text-rose-400 text-[10px] font-bold uppercase tracking-widest">
                          QA FAILURE
                        </span>
                      </div>
                    ))}
                    {delayedResponses.map((delay: any) => (
                      <div key={delay.id} className="flex justify-between items-center p-4 bg-amber-500/5 rounded-xl border border-amber-500/10">
                        <div>
                          <p className="font-bold text-sm text-white">Overdue Response: {delay.title}</p>
                          <p className="text-xs text-text-muted mt-0.5">Awaiting feedback from mill representative.</p>
                        </div>
                        <span className="px-2 py-1 rounded bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase tracking-widest">
                          OVERDUE
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SAMPLES TAB */}
          {activeTab === 'samples' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Linked Fabric Samples</h3>
              {(vendor.samples?.length ?? 0) > 0 ? (
                <div className="space-y-3">
                  {(vendor.samples || []).map((s: any) => (
                    <div key={s.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{s.name}</p>
                        <p className="text-xs text-text-muted mt-0.5">{s.composition} • {s.color} • {s.gsm} GSM</p>
                      </div>
                      <span className="px-2 py-1 rounded bg-white/5 text-[10px] font-bold uppercase tracking-widest text-text-muted">
                        {s.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No samples registered for this supplier.</p>
              )}
            </div>
          )}

          {/* PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Linked Production Projects</h3>
              {activeProjects.length > 0 ? (
                <div className="space-y-3">
                  {activeProjects.map((p: any) => (
                    <div key={p.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{p.name}</p>
                        <p className="text-xs text-text-muted mt-0.5">Stage: {p.stage}</p>
                      </div>
                      <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-widest">
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No active projects depend on materials from this vendor.</p>
              )}
            </div>
          )}

          {/* TASKS TAB */}
          {activeTab === 'tasks' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in">
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Sourcing & Compliance Tasks</h3>
              {activeTasks.length > 0 ? (
                <div className="space-y-3">
                  {activeTasks.map((t: any) => (
                    <div key={t.id} className="flex justify-between items-center p-4 bg-navy-955 rounded-xl border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{t.title}</p>
                        <p className="text-xs text-text-muted mt-0.5">{t.description || 'No additional details.'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-1 rounded bg-white/5 text-[10px] font-bold uppercase tracking-widest text-text-muted">
                          {t.priority}
                        </span>
                        <span className="px-2 py-1 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-widest">
                          {t.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted text-center py-12">No pending tasks for this supplier.</p>
              )}
            </div>
          )}

          {/* DOCUMENTS TAB */}
          {activeTab === 'documents' && (
            <div className="bg-navy-900 rounded-2xl border border-white/5 p-6 animate-fade-in space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-black uppercase tracking-widest text-white">Document Registry</h3>
                <button className="bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" /> Upload Spec
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { name: 'Mill Compliance Certificate 2026', type: 'Certification', date: 'Jan 12, 2026' },
                  { name: 'Global Textiles Weave Specs', type: 'Specs', date: 'Feb 20, 2026' },
                  { name: 'Quotation_Denim_v4', type: 'Quotation', date: 'May 04, 2026' },
                ].map((doc, i) => (
                  <div key={i} className="p-4 bg-navy-955 rounded-xl border border-white/5 flex justify-between items-start">
                    <div>
                      <p className="font-bold text-xs text-white">{doc.name}</p>
                      <p className="text-[10px] text-text-muted mt-1 uppercase tracking-widest">{doc.type} • {doc.date}</p>
                    </div>
                    <button className="text-brand-teal hover:text-white transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT SIDEBAR */}
        <div className="space-y-6">
          
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 mb-6 text-white">
              <MessageSquare className="w-4 h-4 text-brand-teal" />
              Sourcing Log
            </h3>

            <div className="relative space-y-6 before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
              
              {/* Event 1 */}
              <div className="relative flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0 z-10 relative mt-1">
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                </div>
                <div className="flex-1 bg-navy-955 p-4 rounded-xl border border-white/5">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-bold text-white">Quote Shared</p>
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">
                      <Eye className="w-3 h-3" /> Supplier Visible
                    </span>
                  </div>
                  <p className="text-xs text-text-muted">Quotation file uploaded for Denim batch 2B.</p>
                  <p className="text-[10px] text-text-muted/50 mt-3 uppercase font-bold tracking-widest">3 hours ago</p>
                </div>
              </div>

              {/* Event 2 */}
              <div className="relative flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center shrink-0 z-10 relative mt-1">
                  <Users className="w-3.5 h-3.5 text-rose-400" />
                </div>
                <div className="flex-1 bg-navy-955 p-4 rounded-xl border border-white/5 border-l-2 border-l-rose-500">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-bold text-white">Internal Discussion</p>
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                      <EyeOff className="w-3 h-3" /> Internal Only
                    </span>
                  </div>
                  <p className="text-xs text-text-muted">Discussing lead times internally. Potential margin compression if they don't expedite.</p>
                  <p className="text-[10px] text-text-muted/50 mt-3 uppercase font-bold tracking-widest">Yesterday</p>
                </div>
              </div>

            </div>
          </div>

          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 mb-4 text-white">
              <Users className="w-4 h-4 text-brand-teal" />
              Sourcing Owner
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Assigned Coordinator</p>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white">
                    {vendor.coordinator?.name ? vendor.coordinator.name.substring(0,2).toUpperCase() : 'UA'}
                  </div>
                  <span className="text-xs font-bold text-white">{vendor.coordinator?.name || 'Unassigned'}</span>
                </div>
              </div>
              <hr className="border-white/5" />
              <div>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Contact Email</p>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-text-muted" /> {vendor.email || 'N/A'}
                </p>
              </div>
              <hr className="border-white/5" />
              <div>
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Country/Region</p>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-text-muted" /> {vendor.country || 'Global'} {vendor.region ? `(${vendor.region})` : ''}
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
