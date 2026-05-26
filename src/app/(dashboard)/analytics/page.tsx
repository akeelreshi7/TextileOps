"use client";

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { clientsService } from '@/services/clients';
import { vendorsService } from '@/services/vendors';
import { projectsService } from '@/services/projects';
import { generateSpecSheetPDF } from '@/lib/pdf';
import { useToast } from '@/hooks/use-toast';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Clock, TrendingUp, Users, BarChart3, Download, Calendar, 
  AlertTriangle, CheckCircle, ShieldAlert, FileWarning, Layers, 
  Play, RefreshCw, Sparkles, Filter, ChevronRight, UserCheck
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function AnalyticsPage() {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'approvals' | 'sourcing' | 'compliance'>('overview');
  
  // Filtering States
  const [timeRange, setTimeRange] = useState('month');
  const [selectedClient, setSelectedClient] = useState('ALL');
  const [selectedVendor, setSelectedVendor] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState('ALL');
  const [isExporting, setIsExporting] = useState(false);

  // Fetch dropdown collections
  const { data: clients = [] } = useQuery({ queryKey: ['clients-list'], queryFn: () => clientsService.getAll() });
  const { data: vendors = [] } = useQuery({ queryKey: ['vendors-list'], queryFn: () => vendorsService.getAll() });
  const { data: projects = [] } = useQuery({ queryKey: ['projects-list'], queryFn: () => projectsService.getAll() });

  // Fetch dynamic computed operational analytics metrics
  const { data: metrics, isLoading, refetch } = useQuery({
    queryKey: ['analytics-metrics', timeRange, selectedClient, selectedVendor, selectedProject],
    queryFn: async () => {
      const params = new URLSearchParams({ timeRange });
      if (selectedClient !== 'ALL') params.append('clientId', selectedClient);
      if (selectedVendor !== 'ALL') params.append('vendorId', selectedVendor);
      if (selectedProject !== 'ALL') params.append('projectId', selectedProject);

      const res = await fetch(`/api/analytics?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch analytics');
      return res.json();
    }
  });

  const handleExportPDF = () => {
    if (!metrics) return;
    setIsExporting(true);
    try {
      const pdfBuffer = generateSpecSheetPDF({
        sampleName: 'TextileOps Executive Operational Summary',
        type: 'Analytics Snapshot',
        composition: 'System Metrics Report',
        color: `Time Range: ${timeRange.toUpperCase()}`,
        gsm: 0,
        width: `Active Projects: ${metrics.kpis.totalActiveProjects}`,
        finish: `Production Blockers: ${metrics.kpis.productionBlockers}`,
        vendorName: 'Analytics Engine v1.0',
        date: new Date().toLocaleDateString()
      });

      const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Operational_Summary_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast('Executive summary report exported.', 'success');
    } catch (error) {
      addToast('Failed to export PDF summary.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const COLORS = ['#1FA971', '#F59E0B', '#EF4444', '#6366F1'];

  // Loading state skeleton
  if (isLoading) {
    return (
      <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-pulse">
        <title>Operational Intelligence Analytics | TextileOps</title>
        <meta name="description" content="Dynamic tracing of bottleneck frequency, vendor SLA response times, and team capacity." />
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="space-y-2">
            <Skeleton className="h-8 w-80 bg-white/[0.06]" />
            <Skeleton className="h-4 w-96 bg-white/[0.03]" />
          </div>
          <Skeleton className="h-12 w-40 rounded-xl bg-white/[0.05]" />
        </div>

        {/* Filter Console */}
        <div className="bg-navy-900 border border-white/5 p-4 rounded-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3.5 w-24 bg-white/[0.04]" />
                <Skeleton className="h-10 w-full rounded-xl bg-white/[0.03]" />
              </div>
            ))}
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-white/5 gap-4 pb-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-44 bg-white/[0.04]" />
          ))}
        </div>

        {/* Executive Cards Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-navy-900 p-5 rounded-2xl border border-white/5 space-y-3">
              <div className="flex justify-between items-center">
                <Skeleton className="h-3 w-16 bg-white/[0.03]" />
                <Skeleton className="h-5 w-5 bg-white/[0.04]" />
              </div>
              <Skeleton className="h-8 w-12 bg-white/[0.06]" />
            </div>
          ))}
        </div>

        {/* Chart split grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 h-80 space-y-4">
            <Skeleton className="h-5 w-48 bg-white/[0.05]" />
            <Skeleton className="h-4 w-64 bg-white/[0.03]" />
            <div className="flex-1 h-44 flex items-end gap-3 pt-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <Skeleton key={idx} className="flex-1 rounded-t-lg bg-white/[0.04]" style={{ height: `${20 + idx * 10}%` }} />
              ))}
            </div>
          </div>
          <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 h-80 space-y-4">
            <Skeleton className="h-5 w-32 bg-white/[0.05]" />
            <Skeleton className="h-4 w-52 bg-white/[0.03]" />
            <div className="space-y-3 pt-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <Skeleton className="h-4 w-32 bg-white/[0.04]" />
                  <Skeleton className="h-4 w-12 bg-white/[0.04]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in pb-20">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight mb-2">Operational Intelligence Center</h1>
          <p className="text-text-muted text-sm font-bold">Dynamic bottleneck tracing, vendor response SLA tracking, and team capacity health.</p>
        </div>
        <button 
          onClick={handleExportPDF}
          disabled={isExporting}
          className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all disabled:opacity-50"
        >
          <Download className="w-5 h-5" />
          {isExporting ? 'Exporting...' : 'Export Snapshot'}
        </button>
      </div>

      {/* FILTER CONSOLE */}
      <div className="bg-navy-900 p-4 rounded-2xl border border-white/5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Date Range</label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-10"
            >
              <option value="today">Today (24h)</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5 flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Client Filter</label>
            <select
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-10"
            >
              <option value="ALL">All Clients</option>
              {clients.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> Sourcing Vendor</label>
            <select
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-10"
            >
              <option value="ALL">All Vendors</option>
              {vendors.map((v: any) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5 flex items-center gap-1"><Layers className="w-3.5 h-3.5" /> Project Context</label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-10"
            >
              <option value="ALL">All Projects</option>
              {projects.map((p: any) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* INTELLIGENCE TABS */}
      <div className="flex border-b border-white/5 gap-4">
        {[
          { key: 'overview', label: 'Operational KPIs & Bottlenecks' },
          { key: 'approvals', label: 'Workflow & Revisions' },
          { key: 'sourcing', label: 'Sourcing & Coordinator Workload' },
          { key: 'compliance', label: 'Document Compliance Gaps' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={cn(
              "pb-4 text-xs font-black uppercase tracking-widest transition-all relative",
              activeTab === tab.key 
                ? "text-brand-teal border-b-2 border-brand-teal" 
                : "text-text-muted hover:text-white"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CONTENT PANEL */}
      {metrics && (
        <div className="space-y-6">
          
          {/* TAB 1: OPERATIONAL OVERVIEW & BOTTLENECK ENGINE */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Executive Cards Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                {[
                  { label: 'Active Projects', value: metrics.kpis.totalActiveProjects, icon: Layers, color: 'text-brand-teal' },
                  { label: 'Pending Approvals', value: metrics.kpis.pendingApprovals, icon: Clock, color: 'text-amber-500' },
                  { label: 'Overdue Tasks', value: metrics.kpis.overdueTasks, icon: AlertTriangle, color: 'text-rose-500' },
                  { label: 'Production Blockers', value: metrics.kpis.productionBlockers, icon: ShieldAlert, color: 'text-rose-400' },
                  { label: 'Avg Turnaround', value: `${metrics.kpis.avgApprovalTime}d`, icon: TrendingUp, color: 'text-green-400' },
                  { label: 'Avg Revision Rate', value: `${metrics.kpis.revisionRate}x`, icon: BarChart3, color: 'text-indigo-400' },
                ].map((stat, idx) => (
                  <div key={idx} className="bg-navy-900 p-5 rounded-2xl border border-white/5">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-black text-text-muted uppercase tracking-wider">{stat.label}</span>
                      <stat.icon className={cn("w-4.5 h-4.5", stat.color)} />
                    </div>
                    <p className="text-2xl font-black text-white">{stat.value}</p>
                  </div>
                ))}
              </div>

              {/* BOTTLENECK RADAR SCREEN */}
              <div className="grid lg:grid-cols-2 gap-6">
                
                {/* Visual Bottleneck Stacked Summary */}
                <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-white mb-2 flex items-center gap-1.5">
                      <ShieldAlert className="w-5 h-5 text-rose-500" /> Bottleneck Incident Severity
                    </h3>
                    <p className="text-xs text-text-muted mb-6">Real-time counts of active workflows halted by dependency groups.</p>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Pending Client Approvals', count: metrics.bottlenecks.blockedByApprovals.length, fill: '#1FA971' },
                        { name: 'Overdue Vendor Actions', count: metrics.bottlenecks.blockedByVendors.length, fill: '#F59E0B' },
                        { name: 'Missing Specs Sheets', count: metrics.bottlenecks.blockedByDocs.length, fill: '#6366F1' },
                        { name: 'Blocked QA Steps', count: metrics.bottlenecks.blockedByQA.length, fill: '#EF4444' }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis dataKey="name" stroke="#6B7280" fontSize={9} tickLine={false} axisLine={false} />
                        <YAxis stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                        <Tooltip 
                          cursor={{ fill: '#ffffff05' }}
                          contentStyle={{ backgroundColor: '#0A0F1A', border: '1px solid #ffffff10', borderRadius: '12px' }}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={50}>
                          {
                            [
                              { fill: '#1FA971' },
                              { fill: '#F59E0B' },
                              { fill: '#6366F1' },
                              { fill: '#EF4444' }
                            ].map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))
                          }
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* ACTIONABLE BOTTLENECK LISTINGS */}
                <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-white">Active Blocked Projects</h3>
                  
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {metrics.bottlenecks.blockedByApprovals.map((b: any) => (
                      <div key={b.id} className="p-3.5 bg-navy-955 rounded-xl border border-rose-500/10 flex justify-between items-center hover:border-rose-500/25 transition-all">
                        <div>
                          <p className="font-bold text-xs text-white">{b.name}</p>
                          <p className="text-[10px] text-rose-400 font-bold uppercase tracking-wider mt-0.5">Blocked by pending approval</p>
                        </div>
                        <Link href={`/projects/${b.id}`} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg">
                          <ChevronRight className="w-4 h-4 text-text-muted" />
                        </Link>
                      </div>
                    ))}

                    {metrics.bottlenecks.blockedByVendors.map((b: any) => (
                      <div key={b.id} className="p-3.5 bg-navy-955 rounded-xl border border-amber-500/10 flex justify-between items-center hover:border-amber-500/25 transition-all">
                        <div>
                          <p className="font-bold text-xs text-white">{b.name}</p>
                          <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider mt-0.5">{b.reason}</p>
                        </div>
                        <Link href={`/projects/${b.id}`} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg">
                          <ChevronRight className="w-4 h-4 text-text-muted" />
                        </Link>
                      </div>
                    ))}

                    {metrics.bottlenecks.blockedByQA.map((b: any) => (
                      <div key={b.id} className="p-3.5 bg-navy-955 rounded-xl border border-rose-500/10 flex justify-between items-center hover:border-rose-500/25 transition-all">
                        <div>
                          <p className="font-bold text-xs text-white">{b.name}</p>
                          <p className="text-[10px] text-rose-400 font-bold uppercase tracking-wider mt-0.5">{b.reason}</p>
                        </div>
                        <Link href={`/projects/${b.id}`} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg">
                          <ChevronRight className="w-4 h-4 text-text-muted" />
                        </Link>
                      </div>
                    ))}

                    {metrics.bottlenecks.blockedByApprovals.length === 0 && 
                     metrics.bottlenecks.blockedByVendors.length === 0 && 
                     metrics.bottlenecks.blockedByQA.length === 0 && (
                      <div className="text-center py-12">
                        <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                        <p className="text-xs text-text-muted font-bold">Zero active workflow bottlenecks detected!</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: APPROVALS & REVISION FREQUENCY */}
          {activeTab === 'approvals' && (
            <div className="grid lg:grid-cols-2 gap-6">
              
              {/* Approval SLA Breaches */}
              <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 space-y-4">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-white mb-1">Approval SLA Breaches</h3>
                  <p className="text-xs text-text-muted">Client approvals that have exceeded their target decision deadline.</p>
                </div>

                <div className="space-y-3 max-h-[350px] overflow-y-auto">
                  {metrics.slas.approvalSlaBreaches.map((sla: any) => (
                    <div key={sla.id} className="p-3.5 bg-navy-955 rounded-xl border border-rose-500/10 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-xs text-white">{sla.sample || 'Unassigned Sample'}</p>
                        <p className="text-[9px] text-rose-400 font-black uppercase mt-0.5">SLA Breached • Overdue since {new Date(sla.deadline).toLocaleDateString()}</p>
                      </div>
                      <Link href={`/approvals/${sla.id}`} className="px-3 py-1 bg-white/5 hover:bg-white/10 text-[10px] font-black uppercase rounded text-text-muted hover:text-white">
                        Review Approval
                      </Link>
                    </div>
                  ))}

                  {metrics.slas.approvalSlaBreaches.length === 0 && (
                    <p className="text-xs text-text-muted/60 text-center py-12">All pending client approvals are within SLA target deadlines.</p>
                  )}
                </div>
              </div>

              {/* Client Revision Frequency Grid */}
              <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 space-y-4">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-white mb-1">Most Revised Client Operations</h3>
                  <p className="text-xs text-text-muted">Account tracking detailing average revision cycles requested per sample.</p>
                </div>

                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5 text-[9px] uppercase tracking-widest text-text-muted font-black">
                      <th className="pb-3">Client Account</th>
                      <th className="pb-3">Revisions</th>
                      <th className="pb-3">Samples</th>
                      <th className="pb-3 text-right">Avg Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {metrics.clientOperations.map((client: any) => (
                      <tr key={client.id} className="text-xs font-bold text-white">
                        <td className="py-3 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-brand-teal" />
                          {client.name}
                        </td>
                        <td className="py-3">{client.revisionCount}</td>
                        <td className="py-3 text-text-muted">{client.samplesCount}</td>
                        <td className="py-3 text-right text-brand-teal">{client.avgRevisionRate}x</td>
                      </tr>
                    ))}
                    {metrics.clientOperations.length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center py-8 text-xs text-text-muted">No client data found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* TAB 3: SOURCING VENDORS & COORDINATORS CAPACITY */}
          {activeTab === 'sourcing' && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                
                {/* Team Coordinator Workload Distribution */}
                <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 space-y-4">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-white mb-1">Staff Coordination Workloads</h3>
                    <p className="text-xs text-text-muted">Staff accountability engine tracking active and overdue task scores.</p>
                  </div>

                  <div className="space-y-4">
                    {metrics.teamWorkload.map((member: any) => (
                      <div key={member.id} className="p-4 bg-navy-955 rounded-xl border border-white/5 space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-black text-white flex items-center gap-1.5"><UserCheck className="w-3.5 h-3.5 text-brand-teal" />{member.name}</span>
                          <span className={cn(
                            "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest",
                            member.workload === 'OVERLOADED' ? 'bg-rose-500/10 text-rose-400' :
                            member.workload === 'BUSY' ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-400'
                          )}>
                            {member.workload}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-text-muted font-bold">
                          <span>Active Tasks: {member.activeTasks}</span>
                          <span className={member.overdueTasks > 0 ? "text-rose-400" : ""}>Overdue Tasks: {member.overdueTasks}</span>
                          <span>Projects: {member.projectsCount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sourcing Vendor Delay Incidents */}
                <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 space-y-4">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-white mb-1">Sourcing Vendor performance</h3>
                    <p className="text-xs text-text-muted">Vendor delay parameters and quality verification gate failures.</p>
                  </div>

                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-[9px] uppercase tracking-widest text-text-muted font-black">
                        <th className="pb-3">Vendor Name</th>
                        <th className="pb-3">Dependency Projects</th>
                        <th className="pb-3">Delayed Tasks</th>
                        <th className="pb-3 text-right">QA Gates Failed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {metrics.vendorPerformance.map((vendor: any) => (
                        <tr key={vendor.id} className="text-xs font-bold text-white">
                          <td className="py-3 flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-amber-500" />
                            {vendor.name}
                          </td>
                          <td className="py-3">{vendor.activeDepProjectsCount}</td>
                          <td className={cn("py-3", vendor.delayedTaskCount > 0 ? "text-rose-400" : "text-text-muted")}>{vendor.delayedTaskCount}</td>
                          <td className={cn("py-3 text-right", vendor.qaFailureCount > 0 ? "text-rose-400" : "text-text-muted")}>{vendor.qaFailureCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>
            </div>
          )}

          {/* TAB 4: DOCUMENT COMPLIANCE GAPS */}
          {activeTab === 'compliance' && (
            <div className="grid lg:grid-cols-2 gap-6">
              
              {/* Compliance Gap Detection */}
              <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 space-y-4">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-white mb-1">Missing Specifications Gaps</h3>
                  <p className="text-xs text-text-muted">Active projects lacking the mandatory `SPEC_SHEET` file required before production release.</p>
                </div>

                <div className="space-y-3">
                  {metrics.bottlenecks.blockedByDocs.map((docGap: any) => (
                    <div key={docGap.id} className="p-3.5 bg-navy-955 rounded-xl border border-rose-500/10 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-xs text-white">{docGap.name}</p>
                        <p className="text-[9px] text-rose-400 font-black uppercase mt-0.5">Missing: Fabric Spec Sheet (SLA Gate Blocked)</p>
                      </div>
                      <Link href={`/projects/${docGap.id}`} className="px-3 py-1 bg-white/5 hover:bg-white/10 text-[10px] font-black uppercase rounded text-text-muted hover:text-white">
                        Resolve Gap
                      </Link>
                    </div>
                  ))}

                  {metrics.bottlenecks.blockedByDocs.length === 0 && (
                    <p className="text-xs text-text-muted/60 text-center py-12">All active projects have correct Spec Sheet compliance documentation.</p>
                  )}
                </div>
              </div>

              {/* Document Registry Audit Overview */}
              <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 space-y-6">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-white mb-1">Document Registry Stats</h3>
                  <p className="text-xs text-text-muted">Database summaries for technical documents version control growth.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-navy-955 rounded-2xl border border-white/5">
                    <span className="text-[10px] font-black text-text-muted uppercase tracking-wider block mb-1">Total Registered Documents</span>
                    <span className="text-3xl font-black text-white">{metrics.documents.totalDocs}</span>
                  </div>
                  <div className="p-5 bg-navy-955 rounded-2xl border border-white/5">
                    <span className="text-[10px] font-black text-text-muted uppercase tracking-wider block mb-1">Documents With History Trees</span>
                    <span className="text-3xl font-black text-brand-teal">{metrics.documents.documentVersionGrowth}</span>
                  </div>
                </div>

                <div className="p-4 bg-brand-teal/5 border border-brand-teal/10 rounded-xl text-xs space-y-2">
                  <p className="font-bold text-brand-teal flex items-center gap-1.5"><Sparkles className="w-4 h-4" /> Operational Compliance Audit</p>
                  <p className="text-text-muted">
                    TextileOps enforces strict document gate rules. Missing compliance documents (like certificates of origin or quality tests) automatically place projects in the **AT_RISK** category on dashboard indexes.
                  </p>
                </div>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
