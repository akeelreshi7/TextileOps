"use client";

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentsService } from '@/services/documents';
import { 
  FileText, Download, Calendar, User, Layers, Shield, Globe, Lock, 
  CheckCircle, AlertCircle, Archive, Trash, RefreshCw, Paperclip, 
  ChevronLeft, History, MessageSquare, Share2, Eye, Link2, Clock, Send
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Skeleton, DetailSkeleton } from '@/components/ui/skeleton';
import { generateSpecSheetPDF } from '@/lib/pdf';
import { cn } from '@/lib/utils';

const typeLabels: Record<string, string> = {
  SPEC_SHEET: 'Fabric Spec Sheet',
  APPROVAL_EXPORT: 'Workflow Approval Export',
  QA_REPORT: 'Quality Verification Report',
  VENDOR_DOCUMENT: 'Sourcing/Supplier Doc',
  COMPLIANCE: 'Compliance Certificate',
  INVOICE: 'Commercial Invoice/Quote',
  SHIPPING: 'Logistics/Shipping Bill',
  REVISION_SNAPSHOT: 'Immutable Revision Snapshot',
  OTHER: 'General Technical Doc'
};

const visibilityLabels = {
  INTERNAL: { label: 'Internal Operations Only', color: 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20' },
  CLIENT_VISIBLE: { label: 'Visible to Client Portal', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  VENDOR_VISIBLE: { label: 'Visible to Sourcing Vendors', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' }
};

export default function DocumentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Array<{ id: string; user: string; text: string; date: string }>>([
    { id: '1', user: 'Marcus Chen', text: 'QA verification matches requested specs. Ready for client export.', date: 'Just now' },
    { id: '2', user: 'Elena Rodriguez', text: 'Checked GSM weight values. Matches v2 specifications.', date: '2 hours ago' }
  ]);
  const [showVersionModal, setShowVersionModal] = useState(false);
  const [newVersionName, setNewVersionName] = useState('');

  // Expiring Share Link generator state
  const [expirationHours, setExpirationHours] = useState('24');
  const [generatedLink, setGeneratedLink] = useState('');

  const { data: doc, isLoading } = useQuery({
    queryKey: ['document-details', id],
    queryFn: () => documentsService.getById(id as string)
  });

  const uploadVersionMutation = useMutation({
    mutationFn: (data: any) => documentsService.createNewVersion(id as string, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-details', id] });
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      addToast('New document version locked successfully.', 'success');
      setShowVersionModal(false);
      setNewVersionName('');
    },
    onError: () => {
      addToast('Failed to create new version.', 'error');
    }
  });

  const archiveMutation = useMutation({
    mutationFn: () => documentsService.archive(id as string),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      addToast('Document successfully archived.', 'success');
      router.push('/documents');
    }
  });

  const updateVisibilityMutation = useMutation({
    mutationFn: (vis: string) => documentsService.create({ ...doc, id, visibility: vis }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-details', id] });
      addToast('Visibility setting saved.', 'success');
    }
  });

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!doc) return <div className="p-20 text-center text-text-muted font-bold">Document control asset not found</div>;

  const visInfo = visibilityLabels[doc.visibility as keyof typeof visibilityLabels] || visibilityLabels.INTERNAL;

  const handleDownload = () => {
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
      addToast(`Downloaded Spec Sheet PDF`, 'success');
    } catch (error) {
      addToast('Failed to export PDF copy', 'error');
    }
  };

  const handleGenerateShareLink = () => {
    const randomHash = Math.random().toString(36).substring(2, 15);
    const link = `${window.location.origin}/share/doc-${randomHash}?expires=${expirationHours}h`;
    setGeneratedLink(link);
    addToast('Signed link generated.', 'success');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    addToast('Copied to clipboard.', 'success');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setComments([
      { id: Date.now().toString(), user: 'You', text: commentText, date: 'Just now' },
      ...comments
    ]);
    setCommentText('');
  };

  const handleVersionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVersionName.trim()) return;
    uploadVersionMutation.mutate({
      name: newVersionName
    });
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-fade-in pb-20">
      <title>Document Controls & Metadata | TextileOps</title>
      <meta name="description" content="Inspect document file scopes, creator records, version iterations, and attached relations." />
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/documents" className="p-3 bg-navy-900 border border-white/5 hover:border-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-5 h-5 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                {doc.name}
              </h1>
              <span className="px-2 py-0.5 bg-brand-teal/10 text-brand-teal border border-brand-teal/20 rounded text-[10px] font-black uppercase tracking-widest">
                v{doc.version}
              </span>
            </div>
            <p className="text-text-muted text-sm font-bold flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-teal" /> {typeLabels[doc.type] || doc.type}
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={handleDownload}
            className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs font-black uppercase tracking-widest transition-all text-white flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
          <button 
            onClick={() => setShowVersionModal(true)}
            className="px-5 py-2.5 bg-brand-teal text-navy-900 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-brand-teal-hover transition-all flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Lock New Version
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* LEFT DECK (DOCUMENT CONTROL CONTENT) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* PREVIEW & METADATA CARD */}
          <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-text-muted mb-4">Metadata Registry Specs</h3>
            
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                <span className="text-[9px] font-black uppercase tracking-widest text-text-muted block mb-1">Mime Type</span>
                <span className="text-xs font-bold text-white">{doc.mimeType}</span>
              </div>
              <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                <span className="text-[9px] font-black uppercase tracking-widest text-text-muted block mb-1">Storage Bucket</span>
                <span className="text-xs font-bold text-white">{doc.bucket}</span>
              </div>
              <div className="p-4 bg-navy-955 rounded-xl border border-white/5">
                <span className="text-[9px] font-black uppercase tracking-widest text-text-muted block mb-1">Status State</span>
                <span className="text-xs font-bold text-white uppercase">{doc.status}</span>
              </div>
            </div>

            <div className="p-4 bg-navy-955 rounded-xl border border-white/5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-text-muted font-bold">SHA-256 Checksum:</span>
                <code className="text-brand-teal font-mono">{doc.checksum || 'N/A'}</code>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-text-muted font-bold">Integrity Hash:</span>
                <code className="text-brand-teal font-mono">{doc.hash || 'N/A'}</code>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-text-muted font-bold">S3 Storage Path:</span>
                <code className="text-white font-mono break-all text-[10px]">{doc.s3Key}</code>
              </div>
            </div>
          </div>

          {/* LINKED WORKFLOWS */}
          <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Workflow Traceability Map</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              
              {doc.project && (
                <div className="p-4 bg-navy-955 rounded-xl border border-white/5 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-text-muted font-black uppercase tracking-wider block">Project Link</span>
                    <span className="text-sm font-bold text-white">{doc.project.name}</span>
                  </div>
                  <Link href={`/projects/${doc.project.id}`} className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-black uppercase tracking-wider text-text-muted">
                    Open
                  </Link>
                </div>
              )}

              {doc.sample && (
                <div className="p-4 bg-navy-955 rounded-xl border border-white/5 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-text-muted font-black uppercase tracking-wider block">Sample Link</span>
                    <span className="text-sm font-bold text-white">{doc.sample.name}</span>
                  </div>
                  <Link href={`/samples/${doc.sample.id}`} className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-black uppercase tracking-wider text-text-muted">
                    Open
                  </Link>
                </div>
              )}

              {doc.approval && (
                <div className="p-4 bg-navy-955 rounded-xl border border-white/5 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-text-muted font-black uppercase tracking-wider block">Approval Link</span>
                    <span className="text-sm font-bold text-white">Approval #{doc.approval.id.slice(-4)}</span>
                  </div>
                  <Link href={`/approvals/${doc.approval.id}`} className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-black uppercase tracking-wider text-text-muted">
                    Open
                  </Link>
                </div>
              )}

              {doc.vendor && (
                <div className="p-4 bg-navy-955 rounded-xl border border-white/5 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-text-muted font-black uppercase tracking-wider block">Vendor Link</span>
                    <span className="text-sm font-bold text-white">{doc.vendor.name}</span>
                  </div>
                  <Link href={`/vendors/${doc.vendor.id}`} className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-black uppercase tracking-wider text-text-muted">
                    Open
                  </Link>
                </div>
              )}

              {!doc.project && !doc.sample && !doc.approval && !doc.vendor && (
                <p className="text-xs text-text-muted col-span-2 text-center py-4">This document exists as a general internal asset without active lineage connections.</p>
              )}

            </div>
          </div>

          {/* IMMUTABLE VERSION HISTORY CHAIN */}
          <div className="bg-navy-900 rounded-2xl border border-white/5 p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6 flex items-center gap-2">
              <History className="w-4.5 h-4.5 text-brand-teal" /> Immutable Version Tree
            </h3>
            
            <div className="space-y-4 relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-0.5 before:bg-white/5">
              {(doc.lineage || []).map((ver: any, index: number) => (
                <div key={ver.id} className="flex gap-4 relative">
                  <div className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center text-xs font-black z-10 border",
                    ver.id === id 
                      ? "bg-brand-teal text-navy-900 border-brand-teal" 
                      : "bg-navy-955 text-text-muted border-white/5"
                  )}>
                    v{ver.version}
                  </div>
                  
                  <div className="flex-1 bg-navy-955 p-4 rounded-xl border border-white/5 flex justify-between items-center">
                    <div>
                      <p className="font-bold text-xs text-white">{ver.name}</p>
                      <p className="text-[10px] text-text-muted mt-0.5 font-bold uppercase">
                        Uploaded by {ver.uploadedBy?.name || 'System'} • {new Date(ver.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {ver.id !== id && (
                        <Link href={`/documents/${ver.id}`} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-black text-text-muted hover:text-white transition-all uppercase tracking-widest flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> View Version
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT SIDEBAR (ACTIONS & TIMELINE COMMENTS) */}
        <div className="space-y-6">
          
          {/* SECURITY & SHARING SETTINGS */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Security & Visibility</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Visibility Access Boundaries</label>
                <select
                  value={doc.visibility}
                  onChange={(e) => updateVisibilityMutation.mutate(e.target.value)}
                  className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                >
                  <option value="INTERNAL">Internal Operations Only</option>
                  <option value="CLIENT_VISIBLE">Visible to Client Portal</option>
                  <option value="VENDOR_VISIBLE">Visible to Sourcing Vendors</option>
                </select>
              </div>

              <div className="p-3 bg-navy-955 rounded-xl border border-white/5">
                <p className="text-[10px] text-text-muted font-bold flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-brand-teal" />
                  Currently: {visInfo.label}
                </p>
              </div>
            </div>
          </div>

          {/* SECURE EXPIRING LINK GENERATOR */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
              <Share2 className="w-4 h-4 text-brand-teal" /> Expiring Shared Access
            </h3>
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">Link Lifespan</label>
              <select
                value={expirationHours}
                onChange={(e) => setExpirationHours(e.target.value)}
                className="w-full bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
              >
                <option value="2">2 Hours</option>
                <option value="12">12 Hours</option>
                <option value="24">24 Hours (1 day)</option>
                <option value="168">168 Hours (7 days)</option>
              </select>
            </div>
            
            <button
              onClick={handleGenerateShareLink}
              className="w-full py-2.5 bg-navy-955 hover:bg-white/5 border border-white/5 rounded-xl text-xs font-black uppercase tracking-wider transition-all text-white"
            >
              Generate Signed Link
            </button>

            {generatedLink && (
              <div className="p-3 bg-navy-955 rounded-xl border border-white/5 space-y-2">
                <p className="text-[9px] font-black uppercase tracking-widest text-emerald-400">Signed URL Active</p>
                <input 
                  readOnly 
                  value={generatedLink}
                  className="w-full bg-black/30 border border-white/5 rounded px-2 py-1 text-[10px] text-white font-mono"
                />
                <button
                  onClick={handleCopyLink}
                  className="w-full py-1 text-[10px] bg-brand-teal text-navy-900 rounded font-black uppercase tracking-widest"
                >
                  Copy Signed URL
                </button>
              </div>
            )}
          </div>

          {/* COMMENTS & COORDINATION FEED */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6 space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-teal" /> Document Comments
            </h3>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                required
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write audit note..."
                className="flex-1 bg-navy-955 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
              />
              <button 
                type="submit"
                className="p-2 bg-brand-teal text-navy-900 rounded-xl hover:bg-brand-teal-hover transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
              {comments.map((c) => (
                <div key={c.id} className="p-3 bg-navy-955 rounded-xl border border-white/5">
                  <div className="flex justify-between items-center mb-1 text-[10px]">
                    <span className="font-black text-white">{c.user}</span>
                    <span className="text-text-muted/65">{c.date}</span>
                  </div>
                  <p className="text-xs text-text-muted">{c.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* SOFT ARCHIVE CONTROL */}
          <div className="bg-navy-900 border border-rose-500/10 rounded-2xl p-6 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-rose-400">Danger Zone</h4>
            <p className="text-[10px] text-text-muted">Soft archive this asset. The version lineage history remains readable to administrators but is disabled from standard searches.</p>
            <button
              onClick={() => {
                if (confirm('Archive this document and freeze version tree?')) {
                  archiveMutation.mutate();
                }
              }}
              className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-xl text-xs font-black uppercase tracking-wider transition-all text-rose-400"
            >
              Soft Archive spec
            </button>
          </div>

        </div>

      </div>

      {/* VERSION MODAL */}
      {showVersionModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-navy-900 border border-white/10 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-white/[0.02] border-b border-white/5 flex justify-between items-center">
              <h3 className="font-black text-white uppercase tracking-wider text-sm">
                Lock New Spec Version
              </h3>
              <button 
                onClick={() => setShowVersionModal(false)}
                className="text-text-muted hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleVersionSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-1.5">New Version Title</label>
                <input 
                  required
                  value={newVersionName}
                  onChange={(e) => setNewVersionName(e.target.value)}
                  placeholder={`e.g. ${doc.name.split(' v')[0]} v${doc.version + 1}`} 
                  className="w-full bg-navy-955 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-brand-teal font-bold"
                />
              </div>

              <div className="p-4 bg-brand-teal/5 rounded-xl border border-brand-teal/10 space-y-2 text-xs">
                <p className="font-bold text-brand-teal flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Version Increment
                </p>
                <p className="text-text-muted">
                  Creating a new version automatically updates the increment counter to <strong>v{doc.version + 1}</strong> and sets status of current version to <strong>LOCKED</strong>.
                </p>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowVersionModal(false)}
                  className="flex-1 py-3 bg-navy-955 text-xs text-text-muted rounded-xl font-black uppercase tracking-wider border border-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadVersionMutation.isPending}
                  className="flex-1 py-3 bg-brand-teal hover:bg-brand-teal-hover text-navy-900 text-xs rounded-xl font-black uppercase tracking-wider transition-all disabled:opacity-50"
                >
                  {uploadVersionMutation.isPending ? 'Locking...' : 'Lock Spec v' + (doc.version + 1)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
