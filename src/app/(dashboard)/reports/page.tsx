"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsService } from '@/services/reports';
import { clientsService } from '@/services/clients';
import { vendorsService } from '@/services/vendors';
import { projectsService } from '@/services/projects';
import { useToast } from '@/hooks/use-toast';
import { 
  FileBarChart, Download, Calendar, FileText, BarChart3, Users, 
  Layers, GitPullRequest, Clock, Plus, ChevronDown, Trash, Eye, 
  Search, ShieldAlert, Sparkles, AlertCircle, CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Skeleton, TableSkeleton } from '@/components/ui/skeleton';

const typeLabels: Record<string, string> = {
  EXECUTIVE_SUMMARY: 'Executive Summary Report',
  PROJECT_REPORT: 'Project Status Report',
  APPROVAL_REPORT: 'Approval SLA Tracker',
  REVISION_REPORT: 'Change Tracking Log',
  VENDOR_PERFORMANCE: 'Vendor Performance Analytics',
  QA_REPORT: 'Quality Operations Audit',
  TEAM_WORKLOAD: 'Workload Staffing Digest',
  COMPLIANCE_REPORT: 'Compliance Certificate Audit'
};

const visibilityLabels: Record<string, string> = {
  INTERNAL: 'Internal Operations Only',
  CLIENT_VISIBLE: 'Client Visible',
  EXECUTIVE_ONLY: 'Executive Leadership Only',
  VENDOR_VISIBLE: 'Vendor Portal Visible'
};

export default function ReportsPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [clientFilter, setClientFilter] = useState('ALL');
  const [projectFilter, setProjectFilter] = useState('ALL');
  const [showGenModal, setShowGenModal] = useState(false);

  // Generation Modal States
  const [reportName, setReportName] = useState('');
  const [reportType, setReportType] = useState('EXECUTIVE_SUMMARY');
  const [genClient, setGenClient] = useState('ALL');
  const [genProject, setGenProject] = useState('ALL');
  const [genVendor, setGenVendor] = useState('ALL');
  const [genVisibility, setGenVisibility] = useState('INTERNAL');
  const [genTimeRange, setGenTimeRange] = useState('month');

  // Fetch collections
  const { data: clients = [] } = useQuery({ queryKey: ['clients-list'], queryFn: () => clientsService.getAll() });
  const { data: vendors = [] } = useQuery({ queryKey: ['vendors-list'], queryFn: () => vendorsService.getAll() });
  const { data: projects = [] } = useQuery({ queryKey: ['projects-list'], queryFn: () => projectsService.getAll() });

  // Fetch reports index
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['reports-list', typeFilter, clientFilter, projectFilter],
    queryFn: () => reportsService.getAll({
      type: typeFilter !== 'ALL' ? typeFilter : undefined,
      clientId: clientFilter !== 'ALL' ? clientFilter : undefined,
      projectId: projectFilter !== 'ALL' ? projectFilter : undefined
    })
  });

  const generateMutation = useMutation({
    mutationFn: (data: any) => reportsService.generate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports-list'] });
      addToast('Report snapshot generated successfully.', 'success');
      setShowGenModal(false);
      resetGenStates();
    },
    onError: () => {
      addToast('Failed to compile report snapshot.', 'error');
    }
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => reportsService.archive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports-list'] });
      addToast('Report archived successfully.', 'success');
    }
  });

  if (isLoading) {
    return <TableSkeleton />;
  }

  const resetGenStates = () => {
    setReportName('');
    setReportType('EXECUTIVE_SUMMARY');
    setGenClient('ALL');
    setGenProject('ALL');
    setGenVendor('ALL');
    setGenVisibility('INTERNAL');
    setGenTimeRange('month');
  };

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportName.trim()) return;

    generateMutation.mutate({
      name: reportName,
      type: reportType,
      visibility: genVisibility,
      clientId: genClient !== 'ALL' ? genClient : undefined,
      projectId: genProject !== 'ALL' ? genProject : undefined,
      vendorId: genVendor !== 'ALL' ? genVendor : undefined,
      timeRange: genTimeRange
    });
  };

  const filteredReports = reports.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in pb-20">
      <title>Executive Report Snapshots | TextileOps</title>
      <meta name="description" content="Central archive of compiled operational summaries, audit files, and PDF snapshots." />
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight mb-2">Executive Operational Reports</h1>
          <p className="text-text-muted text-sm font-bold">Immutable snapshot records capturing the precise workflow, QA, and bottleneck status of manufacturing pipelines.</p>
        </div>
        <button 
          onClick={() => setShowGenModal(true)}
          className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all text-xs font-black uppercase tracking-wider"
        >
          <Plus className="w-4.5 h-4.5" /> Generate Report
        </button>
      </div>

      {/* FILTER PANEL */}
      <div className="bg-navy-900 p-4 rounded-2xl border border-white/5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-10"
            />
          </div>

          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-10"
            >
              <option value="ALL">All Categories</option>
              {Object.keys(typeLabels).map((key) => (
                <option key={key} value={key}>{typeLabels[key]}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-10"
            >
              <option value="ALL">All Clients</option>
              {clients.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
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

      {/* REPORTS REGISTER TABLE */}
      <div className="bg-navy-900 rounded-2xl border border-white/5 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-text-muted">
                <th className="px-6 py-4">Report Details</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Generated By</th>
                <th className="px-6 py-4">Linked Context</th>
                <th className="px-6 py-4">Date stamp</th>
                <th className="px-6 py-4">Security Level</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs font-bold">
              {filteredReports.map((report) => (
                <tr key={report.id} className="hover:bg-white/[0.01] transition-colors group">
                  <td className="px-6 py-5">
                    <Link href={`/reports/${report.id}`} className="hover:text-brand-teal transition-colors">
                      <p className="text-sm font-black text-white">{report.name}</p>
                      <p className="text-[10px] text-text-muted mt-0.5 uppercase tracking-wider font-bold">Version snapshot {report.reportVersion}</p>
                    </Link>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-2.5 py-1 bg-white/5 rounded text-[10px] uppercase font-bold text-text-muted">
                      {report.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-text-secondary">
                    {report.generatedBy?.name || 'Operations Agent'}
                  </td>
                  <td className="px-6 py-5 text-text-muted">
                    {report.project?.name || report.client?.name || report.vendor?.name || 'Global Summary'}
                  </td>
                  <td className="px-6 py-5 text-text-muted font-normal">
                    {new Date(report.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-5">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border",
                      report.visibility === 'INTERNAL' ? 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20' :
                      report.visibility === 'EXECUTIVE_ONLY' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                      'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    )}>
                      {report.visibility.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/reports/${report.id}`} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-text-muted hover:text-white transition-all">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button 
                        onClick={() => {
                          if (confirm('Archive report snapshot?')) {
                            archiveMutation.mutate(report.id);
                          }
                        }}
                        className="p-2 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg text-rose-400 transition-all"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-20 text-text-muted">
                    No generated reports matching filters found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      {/* GENERATION MODAL */}
      {showGenModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-navy-900 border border-white/10 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-white/[0.02] border-b border-white/5 flex justify-between items-center">
              <h3 className="font-black text-white uppercase tracking-wider text-sm flex items-center gap-1.5">
                <FileBarChart className="w-5 h-5 text-brand-teal" /> Compile Snapshot Report
              </h3>
              <button 
                onClick={() => setShowGenModal(false)}
                className="text-text-muted hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateReport} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Report Title</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Q2 Operations Bottlenecks Digest"
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Category</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11"
                  >
                    {Object.keys(typeLabels).map((key) => (
                      <option key={key} value={key}>{typeLabels[key]}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Security Visibility</label>
                  <select
                    value={genVisibility}
                    onChange={(e) => setGenVisibility(e.target.value)}
                    className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11"
                  >
                    {Object.keys(visibilityLabels).map((key) => (
                      <option key={key} value={key}>{visibilityLabels[key]}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="border-t border-white/5 pt-4 space-y-4">
                <h4 className="text-[10px] font-black text-text-muted uppercase tracking-widest">Filter parameters</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1.5">Client Context</label>
                    <select
                      value={genClient}
                      onChange={(e) => setGenClient(e.target.value)}
                      className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11"
                    >
                      <option value="ALL">All Clients</option>
                      {clients.map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1.5">Project Context</label>
                    <select
                      value={genProject}
                      onChange={(e) => setGenProject(e.target.value)}
                      className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11"
                    >
                      <option value="ALL">All Projects</option>
                      {projects.map((p: any) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1.5">Vendor Context</label>
                    <select
                      value={genVendor}
                      onChange={(e) => setGenVendor(e.target.value)}
                      className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11"
                    >
                      <option value="ALL">All Vendors</option>
                      {vendors.map((v: any) => (
                        <option key={v.id} value={v.id}>{v.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-black text-text-muted uppercase tracking-widest mb-1.5">Date Range</label>
                    <select
                      value={genTimeRange}
                      onChange={(e) => setGenTimeRange(e.target.value)}
                      className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11"
                    >
                      <option value="today">Today (24h)</option>
                      <option value="week">Past Week</option>
                      <option value="month">Past Month</option>
                      <option value="quarter">Past Quarter</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-brand-teal/5 border border-brand-teal/10 rounded-xl text-xs text-text-muted flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                <p>Generating a report compiles the active metrics in memory and saves the output in an immutable JSON structure. Later state changes in active workflows will not affect this report.</p>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowGenModal(false)}
                  className="flex-1 py-3 bg-navy-955 text-xs text-text-muted rounded-xl font-black uppercase tracking-wider border border-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generateMutation.isPending}
                  className="flex-1 py-3 bg-brand-teal hover:bg-brand-teal-hover text-navy-900 text-xs rounded-xl font-black uppercase tracking-wider transition-all disabled:opacity-50"
                >
                  {generateMutation.isPending ? 'Compiling Snapshot...' : 'Lock Snapshot Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
