"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentsService } from '@/services/documents';
import { 
  FileText, Download, Search, Filter, Eye, File, Calendar, User, 
  Layers, MoreHorizontal, Plus, Shield, Globe, Lock, CheckCircle, 
  AlertCircle, Archive, Trash, RefreshCw, Paperclip, CheckSquare, Settings
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Skeleton, TableSkeleton } from '@/components/ui/skeleton';
import { generateSpecSheetPDF } from '@/lib/pdf';
import { cn } from '@/lib/utils';

const typeConfig: Record<string, { label: string; bg: string; text: string }> = {
  SPEC_SHEET: { label: 'Spec Sheet', bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  APPROVAL_EXPORT: { label: 'Approval Export', bg: 'bg-blue-500/10', text: 'text-blue-400' },
  QA_REPORT: { label: 'QA Report', bg: 'bg-purple-500/10', text: 'text-purple-400' },
  VENDOR_DOCUMENT: { label: 'Vendor Doc', bg: 'bg-amber-500/10', text: 'text-amber-400' },
  COMPLIANCE: { label: 'Compliance', bg: 'bg-rose-500/10', text: 'text-rose-400' },
  INVOICE: { label: 'Invoice/Quote', bg: 'bg-teal-500/10', text: 'text-brand-teal' },
  SHIPPING: { label: 'Shipping', bg: 'bg-zinc-500/10', text: 'text-zinc-400' },
  REVISION_SNAPSHOT: { label: 'Revision Snapshot', bg: 'bg-indigo-500/10', text: 'text-indigo-400' },
  OTHER: { label: 'Other', bg: 'bg-navy-955', text: 'text-text-muted' }
};

const visibilityConfig = {
  INTERNAL: { label: 'Internal Only', icon: Lock, bg: 'bg-zinc-500/10 border-zinc-500/20 text-zinc-400' },
  CLIENT_VISIBLE: { label: 'Client Portal', icon: Globe, bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' },
  VENDOR_VISIBLE: { label: 'Vendor Portal', icon: Shield, bg: 'bg-amber-500/10 border-amber-500/20 text-amber-500' }
};

const statusConfig = {
  ACTIVE: { label: 'Active', bg: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
  LOCKED: { label: 'Locked', bg: 'bg-zinc-500/10 text-zinc-400 border border-white/5' },
  PENDING_APPROVAL: { label: 'Pending Approval', bg: 'bg-amber-500/10 text-amber-500 border border-amber-500/20' },
  ARCHIVED: { label: 'Archived', bg: 'bg-rose-500/10 text-rose-400 border border-rose-500/20' }
};

export default function DocumentsPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [visibilityFilter, setVisibilityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ACTIVE');
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Form states
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState('SPEC_SHEET');
  const [docVisibility, setDocVisibility] = useState('INTERNAL');
  const [sampleId, setSampleId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [approvalId, setApprovalId] = useState('');

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents', statusFilter],
    queryFn: () => documentsService.getAll(statusFilter)
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => documentsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      addToast('Document registered successfully.', 'success');
      setShowUploadModal(false);
      // Reset Form
      setDocName('');
      setSampleId('');
      setProjectId('');
      setVendorId('');
      setApprovalId('');
    },
    onError: () => {
      addToast('Failed to upload document.', 'error');
    }
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => documentsService.archive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      addToast('Document archived.', 'success');
    }
  });

  if (isLoading) {
    return <TableSkeleton />;
  }

  const handleDownload = (doc: any) => {
    try {
      const pdfBuffer = generateSpecSheetPDF({
        sampleName: doc.name,
        type: doc.type.replace('_', ' '),
        composition: 'Document Control Copy',
        color: doc.visibility,
        gsm: 0,
        width: 'Immutable Version',
        finish: `v${doc.version}`,
        vendorName: doc.uploadedBy?.name || 'System Generated',
        date: new Date(doc.createdAt).toLocaleDateString()
      });

      const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${doc.name.replace(/\s+/g, '_')}_v${doc.version}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast(`Downloaded ${doc.name}`, 'success');
    } catch (error) {
      addToast('Failed to export PDF copy', 'error');
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) return;
    createMutation.mutate({
      name: docName,
      type: docType,
      visibility: docVisibility,
      sampleId: sampleId || undefined,
      projectId: projectId || undefined,
      vendorId: vendorId || undefined,
      approvalId: approvalId || undefined
    });
  };

  const filtered = documents.filter((doc: any) => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          doc.uploadedBy?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'ALL' || doc.type === typeFilter;
    const matchesVisibility = visibilityFilter === 'ALL' || doc.visibility === visibilityFilter;
    return matchesSearch && matchesType && matchesVisibility;
  });

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in pb-20">
      <title>Document Control Center | TextileOps</title>
      <meta name="description" content="Central archive for CAD files, spec sheets, origin certificates, and version history logs." />
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight mb-2">Document Control Workspace</h1>
          <p className="text-text-muted text-sm font-bold">Traceable version control for manufacturing specifications, certifications, and compliance logs.</p>
        </div>
        <button 
          onClick={() => setShowUploadModal(true)}
          className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all"
        >
          <Plus className="w-5 h-5" /> Register Document
        </button>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-navy-900 p-4 rounded-2xl border border-white/5 space-y-4">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by file name or uploader..." 
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none font-bold" 
            />
          </div>
          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11"
            >
              <option value="ALL">All Document Types</option>
              {Object.keys(typeConfig).map(t => (
                <option key={t} value={t}>{typeConfig[t].label}</option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value)}
              className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-brand-teal font-bold h-11"
            >
              <option value="ALL">All Visibility Levels</option>
              <option value="INTERNAL">Internal Only</option>
              <option value="CLIENT_VISIBLE">Client Visible</option>
              <option value="VENDOR_VISIBLE">Vendor Visible</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
          {[
            { key: 'ACTIVE', label: 'Active Specs' },
            { key: 'PENDING_APPROVAL', label: 'Pending Approvals' },
            { key: 'LOCKED', label: 'Historical Archives' },
            { key: 'ARCHIVED', label: 'Soft Archived' }
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all border",
                statusFilter === f.key 
                  ? "bg-brand-teal/10 border-brand-teal/20 text-brand-teal" 
                  : "bg-navy-955 text-text-muted hover:text-white border-white/5"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* GRID LIST */}
      {filtered.length > 0 ? (
        <div className="bg-navy-900 rounded-2xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/[0.02] border-b border-white/5 text-[10px] uppercase tracking-widest text-text-muted">
                  <th className="px-6 py-4 font-black">Document Name</th>
                  <th className="px-6 py-4 font-black">Type</th>
                  <th className="px-6 py-4 font-black">Linked Entity</th>
                  <th className="px-6 py-4 font-black">Uploaded By</th>
                  <th className="px-6 py-4 font-black">Visibility</th>
                  <th className="px-6 py-4 font-black">Status</th>
                  <th className="px-6 py-4 font-black text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((doc: any) => {
                  const type = typeConfig[doc.type as keyof typeof typeConfig] || typeConfig.OTHER;
                  const vis = visibilityConfig[doc.visibility as keyof typeof visibilityConfig] || visibilityConfig.INTERNAL;
                  const status = statusConfig[doc.status as keyof typeof statusConfig] || statusConfig.ACTIVE;
                  const VisIcon = vis.icon;

                  // Resolve linked entity metadata
                  let entityLabel = 'Internal General';
                  let entityLink = '#';
                  if (doc.sample) {
                    entityLabel = `Sample #${doc.sample.id.slice(-4)}`;
                    entityLink = `/samples/${doc.sample.id}`;
                  } else if (doc.project) {
                    entityLabel = `Project: ${doc.project.name}`;
                    entityLink = `/projects/${doc.project.id}`;
                  } else if (doc.approval) {
                    entityLabel = `Approval #${doc.approval.id.slice(-4)}`;
                    entityLink = `/approvals/${doc.approval.id}`;
                  } else if (doc.vendor) {
                    entityLabel = `Vendor: ${doc.vendor.name}`;
                    entityLink = `/vendors/${doc.vendor.id}`;
                  } else if (doc.revision) {
                    entityLabel = `Revision v${doc.revision.versionNumber}`;
                    entityLink = `/samples/${doc.revision.sampleId}`;
                  }

                  return (
                    <tr key={doc.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4.5">
                        <Link href={`/documents/${doc.id}`} className="block group-hover:text-brand-teal transition-all">
                          <p className="font-bold text-sm text-white flex items-center gap-2">
                            <FileText className="w-4 h-4 text-brand-teal" />
                            {doc.name}
                          </p>
                          <p className="text-[10px] text-text-muted mt-0.5 font-bold uppercase tracking-wider">
                            v{doc.version} • {Math.round(doc.sizeBytes / 1024)} KB • Modified {new Date(doc.createdAt).toLocaleDateString()}
                          </p>
                        </Link>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className={cn("px-2.5 py-1 rounded text-xs font-bold", type.bg, type.text)}>
                          {type.label}
                        </span>
                      </td>
                      <td className="px-6 py-4.5">
                        {entityLink !== '#' ? (
                          <Link href={entityLink} className="text-xs text-text-muted hover:text-white font-bold flex items-center gap-1.5 underline decoration-white/20">
                            <Layers className="w-3.5 h-3.5" />
                            {entityLabel}
                          </Link>
                        ) : (
                          <span className="text-xs text-text-muted/50 font-bold">{entityLabel}</span>
                        )}
                      </td>
                      <td className="px-6 py-4.5 text-xs font-bold text-white">
                        {doc.uploadedBy?.name || 'System Generated'}
                      </td>
                      <td className="px-6 py-4.5">
                        <span className={cn("px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest flex items-center gap-1 w-fit border", vis.bg)}>
                          <VisIcon className="w-3 h-3" />
                          {vis.label}
                        </span>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className={cn("px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border", status.bg)}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 text-right">
                        <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link 
                            href={`/documents/${doc.id}`}
                            className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all"
                            title="Control Workspace"
                          >
                            <Eye className="w-4 h-4 text-text-secondary" />
                          </Link>
                          <button 
                            onClick={() => handleDownload(doc)}
                            className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all"
                            title="Download Copy"
                          >
                            <Download className="w-4 h-4 text-text-secondary" />
                          </button>
                          {doc.status !== 'ARCHIVED' && (
                            <button 
                              onClick={() => archiveMutation.mutate(doc.id)}
                              className="p-2 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-all"
                              title="Archive Document"
                            >
                              <Archive className="w-4 h-4 text-rose-400" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-navy-900 border border-white/5 rounded-2xl p-16 text-center">
          <FileText className="w-12 h-12 text-text-muted mx-auto mb-4 animate-pulse" />
          <h3 className="font-black text-white text-lg mb-1">No controlled assets found</h3>
          <p className="text-sm text-text-muted mb-6">Register a specification sheet or QA document checklist to establish workflow context.</p>
          <button 
            onClick={() => setShowUploadModal(true)}
            className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl font-bold inline-flex items-center gap-2 hover:bg-brand-teal-hover transition-all"
          >
            <Plus className="w-4 h-4" /> Register File
          </button>
        </div>
      )}

      {/* REGISTER DOCUMENT DIALOG */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-navy-900 border border-white/10 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-white/[0.02] border-b border-white/5 flex justify-between items-center">
              <h3 className="font-black text-white uppercase tracking-wider text-sm flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-brand-teal" /> Register Controlled Document
              </h3>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="text-text-muted hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Document Control Name</label>
                <input 
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="e.g. Linen Blend SL-240 Spec Sheet" 
                  className="w-full bg-navy-955 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Document Type</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                  >
                    {Object.keys(typeConfig).map(t => (
                      <option key={t} value={t}>{typeConfig[t].label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Visibility Layer</label>
                  <select
                    value={docVisibility}
                    onChange={(e) => setDocVisibility(e.target.value)}
                    className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                  >
                    <option value="INTERNAL">Internal Only</option>
                    <option value="CLIENT_VISIBLE">Client Visible</option>
                    <option value="VENDOR_VISIBLE">Vendor Visible</option>
                  </select>
                </div>
              </div>

              <hr className="border-white/5 my-2" />
              <p className="text-[9px] font-black tracking-widest text-brand-teal uppercase">Workflow Integrity Connections (Optional)</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Sample ID Link</label>
                  <input 
                    value={sampleId}
                    onChange={(e) => setSampleId(e.target.value)}
                    placeholder="e.g. cl01xyz" 
                    className="w-full bg-navy-955 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Project ID Link</label>
                  <input 
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    placeholder="e.g. cl02abc" 
                    className="w-full bg-navy-955 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Vendor ID Link</label>
                  <input 
                    value={vendorId}
                    onChange={(e) => setVendorId(e.target.value)}
                    placeholder="e.g. cl03vendor" 
                    className="w-full bg-navy-955 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Approval ID Link</label>
                  <input 
                    value={approvalId}
                    onChange={(e) => setApprovalId(e.target.value)}
                    placeholder="e.g. cl04approval" 
                    className="w-full bg-navy-955 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 py-3 bg-navy-955 text-xs text-text-muted hover:text-white rounded-xl font-black uppercase tracking-wider border border-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex-1 py-3 bg-brand-teal hover:bg-brand-teal-hover text-navy-900 text-xs rounded-xl font-black uppercase tracking-wider transition-all disabled:opacity-50"
                >
                  {createMutation.isPending ? 'Registering...' : 'Register Spec'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
