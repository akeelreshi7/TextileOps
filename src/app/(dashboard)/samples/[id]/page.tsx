"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { 
  ChevronLeft, 
  ChevronRight,
  Download, 
  CheckCircle2, 
  Tag as TagIcon, 
  Image as ImageIcon, 
  Users, 
  Clock, 
  Copy, 
  Edit3, 
  FileText, 
  Send, 
  Eye, 
  AlertTriangle,
  Lock,
  Globe,
  Plus,
  Trash2,
  MessageSquare,
  SlidersHorizontal
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { LockedButton } from '@/components/ui/locked-button';

// Services
import { samplesService } from '@/services/samples';
import { clientsService } from '@/services/clients';
import { projectsService } from '@/services/projects';
import { vendorsService } from '@/services/vendors';
import { inviteClientUser } from '@/app/actions/clients';

// Modals
import { ProductionOrderModal } from './production-order-modal';


const statusColors: Record<string, string> = {
  draft: 'bg-slate-400/10 text-slate-400 border border-slate-500/25',
  internal_review: 'bg-blue-400/10 text-blue-400 border border-blue-500/25',
  qa_review: 'bg-purple-400/10 text-purple-400 border border-purple-500/25',
  ready_to_send: 'bg-indigo-400/10 text-indigo-400 border border-indigo-500/25',
  client_review: 'bg-amber-400/10 text-amber-400 border border-amber-500/25',
  revision_requested: 'bg-orange-400/10 text-orange-400 border border-orange-500/25',
  approved: 'bg-emerald-400/10 text-emerald-400 border border-emerald-500/25',
  production_ready: 'bg-teal-400/10 text-brand-teal border border-brand-teal/25',
  rejected: 'bg-rose-400/10 text-rose-400 border border-rose-500/25',
  archived: 'bg-gray-400/10 text-gray-500 border border-gray-600/25',
};

const statusLabels: Record<string, string> = {
  draft: 'Spec Draft',
  internal_review: 'Internal QC Review',
  qa_review: 'Fabric QA Inspection',
  ready_to_send: 'Ready to Send',
  client_review: 'Buyer Approval Pending',
  revision_requested: 'Fabric Revision Required',
  approved: 'Buyer Approved',
  production_ready: 'Production Cleared',
  rejected: 'Buyer Rejected',
  archived: 'Archived',
};

// Sample Type Config
const sampleTypeConfig: Record<string, { label: string; icon: string }> = {
  proto: { label: 'Proto Sample', icon: '🧪' },
  fit: { label: 'Fit Sample', icon: '📐' },
  pp: { label: 'PP Sample', icon: '🏭' },
  lab_dip: { label: 'Lab Dip', icon: '🎨' },
  strike_off: { label: 'Strike Off', icon: '🖨️' },
  salesman: { label: 'Salesman Sample', icon: '💼' },
  top: { label: 'TOP Sample', icon: '✅' },
  size_set: { label: 'Size Set', icon: '📏' },
  production: { label: 'Production', icon: '🧵' },
};

// Explicit status steps
const statusSteps = [
  { value: 'draft', label: 'Spec Draft' },
  { value: 'internal_review', label: 'Internal QC' },
  { value: 'qa_review', label: 'Fabric QA' },
  { value: 'ready_to_send', label: 'Ready to Send' },
  { value: 'client_review', label: 'Buyer Pending' },
  { value: 'revision_requested', label: 'Revision Required' },
  { value: 'approved', label: 'Buyer Approved' },
  { value: 'production_ready', label: 'Production Cleared' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'archived', label: 'Archived' },
];

export default function SampleDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const { data: session } = useSession();
  const userRole = session?.user?.role || 'coordinator';

  const [activeTab, setActiveTab] = useState<'overview' | 'revisions' | 'approvals' | 'documents' | 'activity' | 'comments' | 'audit'>('overview');
  const [isExporting, setIsExporting] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isInternalComment, setIsInternalComment] = useState(true);
  const [transitionComment, setTransitionComment] = useState('');
  const [transitionDeadline, setTransitionDeadline] = useState('');

  // Send to Buyer modal states
  const [isSendToBuyerOpen, setIsSendToBuyerOpen] = useState(false);
  const [buyerModalTab, setBuyerModalTab] = useState<'existing' | 'new'>('existing');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientContact, setNewClientContact] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientJobTitle, setNewClientJobTitle] = useState('');
  const [expiresAtDate, setExpiresAtDate] = useState('');
  const [isEnablingPortal, setIsEnablingPortal] = useState(false);

  // Production Order Modal State
  const [isPoModalOpen, setIsPoModalOpen] = useState(false);

  // Edit Mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});

  // Image Carousel state
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Delete Modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Queries
  const { data: sample, isLoading, refetch } = useQuery({
    queryKey: ['sample', id],
    queryFn: () => samplesService.getById(id as string),
  });

  const { data: clients } = useQuery({ queryKey: ['clients'], queryFn: () => clientsService.getAll() });
  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: () => projectsService.getAll() });
  const { data: vendors } = useQuery({ queryKey: ['vendors'], queryFn: () => vendorsService.getAll() });

  // Sync edit form on sample load
  useEffect(() => {
    if (sample) {
      setEditForm({
        name: sample.name,
        sku: sample.sku || '',
        composition: sample.composition,
        gsm: sample.gsm,
        width: sample.width || '',
        finish: sample.finish || '',
        color: sample.color || '',
        weaveType: sample.weaveType || 'Plain Weave',
        finishType: sample.finishType || 'None',
        pattern: sample.pattern || 'Solid',
        priority: sample.priority || 'medium',
        clientVisible: sample.clientVisible ?? false,
        clientId: sample.client_id || '',
        // Textile-specific fields
        sampleType: sample.sampleType || 'proto',
        knitType: sample.knitType || '',
        yarnCount: sample.yarnCount || '',
        yarnType: sample.yarnType || '',
        shrinkageWarp: sample.shrinkageWarp ?? '',
        shrinkageWeft: sample.shrinkageWeft ?? '',
        stretchPercent: sample.stretchPercent ?? '',
        fabricConstruction: sample.fabricConstruction || '',
        dyeLot: sample.dyeLot || '',
        pantoneRef: sample.pantoneRef || '',
        colorRef: sample.colorRef || '',
        washTreatment: sample.washTreatment || '',
        supplierBatch: sample.supplierBatch || '',
      });
    }
  }, [sample]);

  // Mutations
  const updateStatusMutation = useMutation({
    mutationFn: (newStatus: any) => samplesService.update(id as string, { status: newStatus }),
    onSuccess: () => {
      addToast('Status updated successfully.', 'success');
      queryClient.invalidateQueries({ queryKey: ['sample', id] });
      queryClient.invalidateQueries({ queryKey: ['samples'] });
    },
    onError: () => {
      addToast('Failed to update status.', 'error');
    }
  });

  const transitionMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch(`/api/samples/${id}/transition`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Transition failed');
      }
      return res.json();
    },
    onSuccess: (data) => {
      addToast(data.timelineEvent?.action || 'Stage transitioned successfully.', 'success');
      queryClient.invalidateQueries({ queryKey: ['sample', id] });
      queryClient.invalidateQueries({ queryKey: ['samples'] });
    },
    onError: (error: any) => {
      addToast(error.message || 'Failed to transition stage.', 'error');
    }
  });

  const updateSpecMutation = useMutation({
    mutationFn: (updates: any) => samplesService.update(id as string, updates),
    onSuccess: () => {
      addToast('Specifications updated successfully.', 'success');
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ['sample', id] });
      queryClient.invalidateQueries({ queryKey: ['samples'] });
    },
    onError: (error: any) => {
      addToast(error.message || 'Failed to update specifications.', 'error');
    }
  });

  const duplicateMutation = useMutation({
    mutationFn: () => samplesService.duplicate(id as string),
    onSuccess: (data) => {
      addToast(`Sample successfully duplicated as ${data.name}`, 'success');
      queryClient.invalidateQueries({ queryKey: ['samples'] });
      router.push(`/samples/${data.id}`);
    },
    onError: () => {
      addToast('Failed to duplicate sample specification.', 'error');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: () => samplesService.delete(id as string),
    onSuccess: () => {
      addToast('Sample specification completely deleted and R2 storage freed.', 'success');
      queryClient.invalidateQueries({ queryKey: ['samples'] });
      router.push('/samples');
    },
    onError: () => {
      addToast('Failed to delete sample specification.', 'error');
    }
  });

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  const addCommentMutation = useMutation({
    mutationFn: async ({ content, isInternal }: { content: string; isInternal: boolean }) => {
      const res = await fetch(`/api/samples/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, isInternal }),
      });
      if (!res.ok) throw new Error('Comment failed');
      return res.json();
    },
    onSuccess: () => {
      setCommentText('');
      addToast('Comment posted successfully.', 'success');
      queryClient.invalidateQueries({ queryKey: ['sample', id] });
    },
    onError: () => {
      addToast('Failed to submit comment.', 'error');
    }
  });

  const handleExportPDF = async () => {
    if (!sample) return;
    setIsExporting(true);
    try {
      const response = await fetch(`/api/export/samples/${id}`);
      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${sample.name.replace(/\s+/g, '_')}_Spec_Sheet.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      addToast('Specification PDF generated and downloaded.', 'success');
    } catch (error) {
      console.error('PDF Generation failed:', error);
      addToast('Failed to generate PDF.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePostComment = () => {
    if (!commentText.trim()) return;
    addCommentMutation.mutate({ content: commentText.trim(), isInternal: isInternalComment });
  };

  const handleSaveEdits = () => {
    const payload = {
      ...editForm,
      gsm: Number(editForm.gsm),
      shrinkageWarp: editForm.shrinkageWarp === '' ? null : Number(editForm.shrinkageWarp),
      shrinkageWeft: editForm.shrinkageWeft === '' ? null : Number(editForm.shrinkageWeft),
      stretchPercent: editForm.stretchPercent === '' ? null : Number(editForm.stretchPercent),
      clientId: editForm.clientId || null,
    };
    updateSpecMutation.mutate(payload);
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!sample) return <div className="p-8 text-center text-text-muted">Sample specifications not found.</div>;

  const currentStatusIndex = statusSteps.findIndex(s => s.value === sample.status);

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      <title>Fabric Specification Sheet | TextileOps</title>
      <meta name="description" content="Full fabric specification: yarn count, GSM weight, weave structure, Pantone references, dye lots, shrinkage metrics, and buyer approval status." />
      {/* Dynamic Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center bg-navy-900/90 py-4 border-b border-white/[0.04] sticky top-12 z-20 gap-4">
        <div className="flex items-center gap-3">
          <Link href="/samples" className="p-2 hover:bg-white/5 rounded-lg transition-colors border border-white/5">
            <ChevronLeft className="w-5 h-5 text-text-secondary" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl font-bold tracking-tight text-white">{sample.name}</h1>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase border tracking-wider ${statusColors[sample.status]}`}>
                {statusLabels[sample.status]}
              </span>
            </div>
            <p className="text-xs text-text-muted flex items-center gap-2">
              <span className="font-mono text-brand-teal font-bold">{sample.sku}</span>
              •
              <span>{sampleTypeConfig[sample.sampleType || 'proto']?.icon} {sampleTypeConfig[sample.sampleType || 'proto']?.label}</span>
              •
              <span>{sample.type}</span>
            </p>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
          <button 
            onClick={() => duplicateMutation.mutate()}
            className="px-4 py-2 border border-white/10 hover:bg-white/5 rounded-lg text-xs font-bold text-white flex items-center gap-2 transition-all"
            title="Duplicate to new colorway/variation"
          >
            <Copy className="w-3.5 h-3.5" />
            Duplicate Spec
          </button>

          <button 
            onClick={() => setIsDeleteModalOpen(true)}
            disabled={deleteMutation.isPending}
            className="px-4 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-lg text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50"
            title="Delete this sample spec sheet"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Spec
          </button>
          
          {['BUYER_APPROVED', 'PRODUCTION_READY'].includes(sample.stage || '') ? (
            <div className="px-4 py-2 bg-navy-900/50 border border-white/5 rounded-lg text-xs font-bold text-text-muted flex items-center gap-2" title="Specifications are locked for production. Edit is disabled.">
              <Lock className="w-3.5 h-3.5 text-amber-500" />
              Specs Locked
            </div>
          ) : (
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className={cn(
                "px-4 py-2 border rounded-lg text-xs font-bold flex items-center gap-2 transition-all",
                isEditing ? "bg-brand-teal text-navy-900 border-brand-teal font-black" : "border-white/10 hover:bg-white/5 text-white"
              )}
            >
              <Edit3 className="w-3.5 h-3.5" />
              {isEditing ? 'Cancel Edit' : 'Edit Spec'}
            </button>
          )}

          <button 
            onClick={handleExportPDF}
            disabled={isExporting}
            className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {isExporting ? <Clock className="w-3.5 h-3.5 animate-spin text-brand-teal" /> : <Download className="w-3.5 h-3.5 text-text-secondary" />}
            Export Spec sheet PDF
          </button>
        </div>
      </div>

      {/* Main 2-Column Split Workspace */}
      <div className="grid lg:grid-cols-4 gap-6">
        
        {/* Left Column (Main specs, image carousel, timeline) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="grid md:grid-cols-5 gap-6 bg-navy-800 p-6 rounded-xl border border-white/5">
            
            {/* Visual Photo Carousel */}
            <div className="md:col-span-2 space-y-3">
              <div className="bg-navy-900 rounded-xl border border-white/5 overflow-hidden aspect-[4/3] flex items-center justify-center relative group">
                {sample.images && sample.images.length > 0 ? (
                  <>
                    <img 
                      src={sample.images[currentImageIndex].startsWith('data:image') ? sample.images[currentImageIndex] : `/api/images?key=${sample.images[currentImageIndex]}`} 
                      alt={`${sample.name} - Image ${currentImageIndex + 1}`} 
                      className="w-full h-full object-cover transition-opacity duration-300" 
                    />
                    
                    {/* Navigation Arrows */}
                    {sample.images.length > 1 && (
                      <>
                        <button 
                          onClick={() => setCurrentImageIndex(prev => prev === 0 ? sample.images.length - 1 : prev - 1)}
                          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => setCurrentImageIndex(prev => prev === sample.images.length - 1 ? 0 : prev + 1)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="text-center p-6 text-text-muted">
                    <ImageIcon className="w-8 h-8 text-white/5 mx-auto mb-2" />
                    <p className="text-[10px]">No fabric images uploaded.</p>
                  </div>
                )}
              </div>
              
              {/* Dynamic Dots */}
              {sample.images && sample.images.length > 1 && (
                <div className="flex gap-2 justify-center mt-3">
                  {sample.images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={cn(
                        "w-1.5 h-1.5 rounded-full transition-all duration-300",
                        idx === currentImageIndex ? "bg-brand-teal w-3" : "bg-white/20 hover:bg-white/40"
                      )}
                    />
                  ))}
                </div>
              )}

              {/* Relations Pills */}
              <div className="pt-2 divide-y divide-white/5 text-[11px] space-y-1.5 font-medium text-text-secondary">
                <div className="flex justify-between py-1">
                  <span>Client Partner</span>
                  <span className="text-white font-bold">{clients?.find(c => c.id === sample.client_id || c.id === sample.clientId)?.name || 'Internal Dev'}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Assigned Project</span>
                  <span className="text-white font-bold">{projects?.find(p => p.id === sample.project_id)?.name || '--'}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Material Vendor</span>
                  <span className="text-white font-bold">{vendors?.find(v => v.id === sample.vendor_id)?.name || 'Standard mill'}</span>
                </div>
              </div>

              {/* Latest Buyer Approval Summary */}
              {sample.approvals && sample.approvals.length > 0 && (() => {
                const latestApp = sample.approvals[0];
                const createdDate = new Date(latestApp.createdAt);
                const agingDays = Math.floor((Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <div className="mt-4 p-3.5 bg-navy-950/40 rounded-xl border border-white/5 text-[11px] space-y-2">
                    <span className="text-[9px] font-black uppercase text-brand-teal tracking-widest block border-b border-white/5 pb-1 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-brand-teal" /> Latest Sign-Off Details
                    </span>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Round:</span>
                      <span className="text-white font-bold">Round {latestApp.approvalRound}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Buyer Name:</span>
                      <span className="text-white font-bold truncate max-w-[120px]">{latestApp.buyerNameSnapshot || latestApp.client?.name || 'Client Buyer'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Approval Status:</span>
                      <span className={cn(
                        "font-black uppercase tracking-wider",
                        latestApp.status === 'APPROVED' && 'text-emerald-400',
                        latestApp.status === 'REVISION_REQUESTED' && 'text-orange-400',
                        latestApp.status === 'REJECTED' && 'text-rose-400',
                        latestApp.status === 'VIEWED' && 'text-blue-400',
                        latestApp.status === 'client_reviewing' && 'text-amber-400'
                      )}>
                        {latestApp.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Aging:</span>
                      <span className="text-slate-300 font-medium">{agingDays} Days</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* High-Density Specification Specs */}
            <div className="md:col-span-3 space-y-4">
              <div className="border-b border-white/5 pb-2">
                <h3 className="text-xs font-bold text-brand-teal uppercase tracking-widest font-mono">Fabric Specifications</h3>
              </div>

              {isEditing ? (
                <div className="space-y-4">
                  {/* Basic Info */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Fabric Name</label>
                      <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">SKU Code</label>
                      <input type="text" value={editForm.sku} onChange={(e) => setEditForm({ ...editForm, sku: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white font-mono" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Sample Type</label>
                      <select value={editForm.sampleType} onChange={(e) => setEditForm({ ...editForm, sampleType: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white">
                        <option value="proto">Proto Sample</option>
                        <option value="fit">Fit Sample</option>
                        <option value="pp">PP Sample</option>
                        <option value="lab_dip">Lab Dip</option>
                        <option value="strike_off">Strike Off</option>
                        <option value="salesman">Salesman Sample</option>
                        <option value="top">TOP Sample</option>
                        <option value="size_set">Size Set</option>
                        <option value="production">Production</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Composition</label>
                      <input type="text" value={editForm.composition} onChange={(e) => setEditForm({ ...editForm, composition: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white" />
                    </div>
                  </div>

                  {/* Construction */}
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest">Construction</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">GSM (g/m²)</label>
                      <input type="number" value={editForm.gsm} onChange={(e) => setEditForm({ ...editForm, gsm: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Width</label>
                      <input type="text" value={editForm.width} onChange={(e) => setEditForm({ ...editForm, width: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Weave Type</label>
                      <select value={editForm.weaveType} onChange={(e) => setEditForm({ ...editForm, weaveType: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white">
                        <option value="Plain Weave">Plain Weave</option>
                        <option value="Twill Weave">Twill Weave</option>
                        <option value="Satin Weave">Satin Weave</option>
                        <option value="Dobby">Dobby</option>
                        <option value="Jacquard">Jacquard</option>
                        <option value="Oxford">Oxford</option>
                        <option value="Herringbone">Herringbone</option>
                        <option value="Basket Weave">Basket Weave</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Knit Type</label>
                      <select value={editForm.knitType} onChange={(e) => setEditForm({ ...editForm, knitType: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white">
                        <option value="">N/A (Woven)</option>
                        <option value="Jersey">Jersey</option>
                        <option value="Rib">Rib</option>
                        <option value="Interlock">Interlock</option>
                        <option value="Pique">Pique</option>
                        <option value="Fleece">Fleece</option>
                        <option value="French Terry">French Terry</option>
                        <option value="Waffle">Waffle</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Yarn Count</label>
                      <input type="text" value={editForm.yarnCount} onChange={(e) => setEditForm({ ...editForm, yarnCount: e.target.value })} placeholder="" className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white placeholder:text-white/15" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Yarn Type</label>
                      <select value={editForm.yarnType} onChange={(e) => setEditForm({ ...editForm, yarnType: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white">
                        <option value="">Not specified</option>
                        <option value="Ring Spun">Ring Spun</option>
                        <option value="Open End">Open End</option>
                        <option value="Carded">Carded</option>
                        <option value="Combed">Combed</option>
                        <option value="Compact">Compact</option>
                        <option value="Vortex">Vortex</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Fabric Construction</label>
                      <input type="text" value={editForm.fabricConstruction} onChange={(e) => setEditForm({ ...editForm, fabricConstruction: e.target.value })} placeholder="" className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white placeholder:text-white/15" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Stretch %</label>
                      <input type="number" step="0.1" value={editForm.stretchPercent} onChange={(e) => setEditForm({ ...editForm, stretchPercent: e.target.value })} placeholder="0" className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white placeholder:text-white/15" />
                    </div>
                  </div>

                  {/* Color & Dye */}
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-[9px] font-black text-pink-400 uppercase tracking-widest">Color & Dye</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Color</label>
                      <input type="text" value={editForm.color} onChange={(e) => setEditForm({ ...editForm, color: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Pantone Reference</label>
                      <input type="text" value={editForm.pantoneRef} onChange={(e) => setEditForm({ ...editForm, pantoneRef: e.target.value })} placeholder="" className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white placeholder:text-white/15" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Buyer Color Ref</label>
                      <input type="text" value={editForm.colorRef} onChange={(e) => setEditForm({ ...editForm, colorRef: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Dye Lot</label>
                      <input type="text" value={editForm.dyeLot} onChange={(e) => setEditForm({ ...editForm, dyeLot: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Wash Treatment</label>
                      <select value={editForm.washTreatment} onChange={(e) => setEditForm({ ...editForm, washTreatment: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white">
                        <option value="">None</option>
                        <option value="Enzyme Wash">Enzyme Wash</option>
                        <option value="Stone Wash">Stone Wash</option>
                        <option value="Acid Wash">Acid Wash</option>
                        <option value="Bleach Wash">Bleach Wash</option>
                        <option value="Garment Dye">Garment Dye</option>
                        <option value="Silicone Wash">Silicone Wash</option>
                        <option value="Softener Wash">Softener Wash</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Finish Type</label>
                      <input type="text" value={editForm.finishType} onChange={(e) => setEditForm({ ...editForm, finishType: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white" />
                    </div>
                  </div>

                  {/* Dimensional */}
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Dimensional Properties</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Shrinkage Warp %</label>
                      <input type="number" step="0.1" value={editForm.shrinkageWarp} onChange={(e) => setEditForm({ ...editForm, shrinkageWarp: e.target.value })} placeholder="0" className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white placeholder:text-white/15" />
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Shrinkage Weft %</label>
                      <input type="number" step="0.1" value={editForm.shrinkageWeft} onChange={(e) => setEditForm({ ...editForm, shrinkageWeft: e.target.value })} placeholder="0" className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white placeholder:text-white/15" />
                    </div>
                  </div>

                  {/* Supply Chain */}
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Supply Chain</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Supplier Batch ID</label>
                      <input type="text" value={editForm.supplierBatch} onChange={(e) => setEditForm({ ...editForm, supplierBatch: e.target.value })} className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white" />
                    </div>
                    <div className="flex items-center gap-2 pt-4">
                      <input type="checkbox" id="clientVisibleEdit" checked={editForm.clientVisible} onChange={(e) => setEditForm({ ...editForm, clientVisible: e.target.checked })} className="rounded border-white/20 bg-navy-900 text-brand-teal" />
                      <label htmlFor="clientVisibleEdit" className="text-[10px] font-bold text-white cursor-pointer">Buyer Visible</label>
                    </div>
                    <div>
                      <label className="block text-[9px] text-text-muted uppercase font-bold mb-1">Client Partner</label>
                      <select 
                        value={editForm.clientId || ''} 
                        onChange={(e) => setEditForm({ ...editForm, clientId: e.target.value })} 
                        className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white"
                      >
                        <option value="">-- No Client Assigned --</option>
                        {clients?.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-3 flex justify-end gap-2">
                    <button onClick={() => setIsEditing(false)} className="px-3.5 py-1.5 bg-white/5 text-xs text-text-secondary rounded">Cancel</button>
                    <button onClick={handleSaveEdits} className="px-4 py-1.5 bg-brand-teal text-navy-900 text-xs font-black rounded">Save Specifications</button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Construction Group */}
                  <div className="border-b border-white/5 pb-1.5 mb-1">
                    <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest">🧱 Construction</span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                      <span className="text-text-secondary font-medium">Composition</span>
                      <span className="font-bold text-white text-right">{sample.composition}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                      <span className="text-text-secondary font-medium">GSM (Weight)</span>
                      <span className="font-bold text-white text-right">{sample.gsm} g/m²</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                      <span className="text-text-secondary font-medium">Fabric Width</span>
                      <span className="font-bold text-white text-right">{sample.width || '58 inches'}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                      <span className="text-text-secondary font-medium">Weave Structure</span>
                      <span className="font-bold text-white text-right">{sample.weaveType || 'Plain'}</span>
                    </div>
                    {sample.knitType && (
                      <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                        <span className="text-text-secondary font-medium">Knit Type</span>
                        <span className="font-bold text-white text-right">{sample.knitType}</span>
                      </div>
                    )}
                    {sample.yarnCount && (
                      <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                        <span className="text-text-secondary font-medium">Yarn Count</span>
                        <span className="font-bold text-white text-right font-mono">{sample.yarnCount}</span>
                      </div>
                    )}
                    {sample.yarnType && (
                      <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                        <span className="text-text-secondary font-medium">Yarn Type</span>
                        <span className="font-bold text-white text-right">{sample.yarnType}</span>
                      </div>
                    )}
                    {sample.fabricConstruction && (
                      <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                        <span className="text-text-secondary font-medium">Fabric Construction</span>
                        <span className="font-bold text-white text-right font-mono">{sample.fabricConstruction}</span>
                      </div>
                    )}
                  </div>

                  {/* Color & Dye Group */}
                  <div className="border-b border-white/5 pb-1.5 mb-1 pt-2">
                    <span className="text-[9px] font-black text-pink-400 uppercase tracking-widest">🎨 Color & Dye</span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                      <span className="text-text-secondary font-medium">Colorway</span>
                      <span className="font-bold text-white text-right">{sample.color || 'Natural'}</span>
                    </div>
                    {sample.pantoneRef && (
                      <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                        <span className="text-text-secondary font-medium">Pantone Ref</span>
                        <span className="font-bold text-pink-400 text-right font-mono">{sample.pantoneRef}</span>
                      </div>
                    )}
                    {sample.colorRef && (
                      <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                        <span className="text-text-secondary font-medium">Buyer Color Ref</span>
                        <span className="font-bold text-white text-right">{sample.colorRef}</span>
                      </div>
                    )}
                    {sample.dyeLot && (
                      <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                        <span className="text-text-secondary font-medium">Dye Lot</span>
                        <span className="font-bold text-white text-right font-mono">{sample.dyeLot}</span>
                      </div>
                    )}
                    <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                      <span className="text-text-secondary font-medium">Finish Application</span>
                      <span className="font-bold text-white text-right">{sample.finishType || 'None'}</span>
                    </div>
                    {sample.washTreatment && (
                      <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                        <span className="text-text-secondary font-medium">Wash Treatment</span>
                        <span className="font-bold text-white text-right">{sample.washTreatment}</span>
                      </div>
                    )}
                  </div>

                  {/* Dimensional Group */}
                  {(sample.shrinkageWarp || sample.shrinkageWeft || sample.stretchPercent) && (
                    <>
                      <div className="border-b border-white/5 pb-1.5 mb-1 pt-2">
                        <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">📏 Dimensional Properties</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                        {sample.shrinkageWarp != null && (
                          <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                            <span className="text-text-secondary font-medium">Shrinkage (Warp)</span>
                            <span className="font-bold text-white text-right">{sample.shrinkageWarp}%</span>
                          </div>
                        )}
                        {sample.shrinkageWeft != null && (
                          <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                            <span className="text-text-secondary font-medium">Shrinkage (Weft)</span>
                            <span className="font-bold text-white text-right">{sample.shrinkageWeft}%</span>
                          </div>
                        )}
                        {sample.stretchPercent != null && (
                          <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                            <span className="text-text-secondary font-medium">Stretch</span>
                            <span className="font-bold text-white text-right">{sample.stretchPercent}%</span>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {/* Supply Chain Group */}
                  {(sample.supplierBatch || sample.dyeLot) && (
                    <>
                      <div className="border-b border-white/5 pb-1.5 mb-1 pt-2">
                        <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">📦 Supply Chain</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                        {sample.supplierBatch && (
                          <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                            <span className="text-text-secondary font-medium">Supplier Batch</span>
                            <span className="font-bold text-white text-right font-mono">{sample.supplierBatch}</span>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {/* Operational Info */}
                  <div className="border-b border-white/5 pb-1.5 mb-1 pt-2">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">⚙️ Operational</span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                      <span className="text-text-secondary font-medium">Priority</span>
                      <span className={cn(
                        "font-black uppercase tracking-wider text-[10px]",
                        sample.priority === 'urgent' && 'text-red-400',
                        sample.priority === 'high' && 'text-orange-400',
                        sample.priority === 'medium' && 'text-amber-400',
                        sample.priority === 'low' && 'text-slate-400',
                      )}>{sample.priority || 'Medium'}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                      <span className="text-text-secondary font-medium">Target Deadline</span>
                      <span className="font-bold text-white text-right">
                        {sample.deadline ? new Date(sample.deadline).toLocaleDateString() : 'Unscheduled'}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                      <span className="text-text-secondary font-medium">Buyer Visibility</span>
                      <span className="font-bold text-right flex items-center gap-1">
                        {sample.clientVisible ? (
                          <>
                            <Globe className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Buyer Visible</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3 text-text-muted" />
                            <span className="text-text-muted">Internal Only</span>
                          </>
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5 border-dashed">
                      <span className="text-text-secondary font-medium">Pattern</span>
                      <span className="font-bold text-white text-right">{sample.pattern || 'Solid'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* INTERACTIVE TIMELINE: Status Pipeline (Read-Only) */}
          <div className="bg-navy-800 p-6 rounded-xl border border-white/5">
            <h3 className="text-xs font-bold text-brand-teal uppercase tracking-widest font-mono mb-4">
              Operational Manufacturing Timeline
            </h3>
            
            <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-2 relative pt-2">
              {statusSteps.map((step, idx) => {
                const isActive = step.value === sample.status;
                const isCompleted = idx < currentStatusIndex;
                const isFuture = idx > currentStatusIndex;

                return (
                  <div
                    key={step.value}
                    className="flex flex-col items-center flex-1 group min-w-[70px]"
                  >
                    {/* Ring and line indicator */}
                    <div className="flex items-center w-full justify-center relative">
                      <div className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center text-[8px] font-black z-10 transition-all shadow-md",
                        isActive && "bg-brand-teal text-navy-900 border-brand-teal scale-110 ring-4 ring-brand-teal/10",
                        isCompleted && "bg-navy-900 border-emerald-500 text-emerald-400",
                        isFuture && "bg-navy-900 border-white/10 text-text-muted"
                      )}>
                        {isCompleted ? '✓' : (idx + 1)}
                      </div>
                    </div>

                    <span className={cn(
                      "text-[9px] font-bold mt-2 text-center truncate max-w-[80px] block transition-colors",
                      isActive && "text-brand-teal font-black",
                      isCompleted && "text-emerald-400",
                      isFuture && "text-text-muted"
                    )}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* BOTTOM SECTION TABS */}
          <div className="bg-navy-800 rounded-xl border border-white/5 overflow-hidden">
            <div className="flex border-b border-white/5 overflow-x-auto whitespace-nowrap scrollbar-thin">
              {[
                { key: 'overview', label: 'Overview' },
                { key: 'revisions', label: 'Revisions' },
                { key: 'approvals', label: 'Approvals' },
                { key: 'documents', label: 'Documents' },
                { key: 'activity', label: 'Activity Logs' },
                { key: 'comments', label: 'Full Discussion' },
                { key: 'audit', label: 'Audit Trail' },
              ].map(tb => (
                <button
                  key={tb.key}
                  onClick={() => setActiveTab(tb.key as any)}
                  className={cn(
                    "px-5 py-4 text-xs font-bold transition-all relative",
                    activeTab === tb.key ? "text-brand-teal" : "text-text-muted hover:text-white"
                  )}
                >
                  {tb.label}
                  {activeTab === tb.key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-teal" />}
                </button>
              ))}
            </div>

            <div className="p-6">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="space-y-4 text-xs leading-relaxed text-text-secondary animate-fade-in">
                  <div>
                    <h4 className="text-[10px] font-black uppercase text-white tracking-wider mb-2">Technical Description & Instructions</h4>
                    <p className="p-4 bg-navy-900/60 rounded-lg border border-white/5 text-white/80">
                      {sample.internal_notes || "No technical comments or fabrication rules recorded for this spec sheet."}
                    </p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 bg-white/[0.01] border border-white/5 rounded-lg">
                      <h5 className="font-bold text-white mb-1.5">Fabric GSM Weight Category</h5>
                      <p className="text-[10px] text-text-muted leading-relaxed">
                        This spec sheet belongs to the {sample.gsm > 200 ? 'Heavy-weight' : 'Medium-weight'} weaving division. Proper loom calibrations are required on the primary warping beams to minimize thread snaps.
                      </p>
                    </div>
                    <div className="p-4 bg-white/[0.01] border border-white/5 rounded-lg">
                      <h5 className="font-bold text-white mb-1.5">Lead Time & Processing</h5>
                      <p className="text-[10px] text-text-muted leading-relaxed">
                        Standard manufacturing lead times are 4-6 weeks from approved spec sign-off. Colorways must undergo QA color fastness checks before fabric lot replication.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Revisions Tab */}
              {activeTab === 'revisions' && (
                <div className="space-y-3 animate-fade-in">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-bold text-text-muted uppercase">Version Iterations Ledger</span>
                    <button className="text-[10px] font-bold text-brand-teal hover:underline flex items-center gap-1">
                      <Plus className="w-3 h-3" /> Add Iteration Note
                    </button>
                  </div>
                  {sample.revisions && sample.revisions.length > 0 ? (
                    sample.revisions.map((rev: any) => (
                      <div key={rev.id} className="p-4 bg-navy-900/50 rounded-lg border border-white/5 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded bg-brand-teal/20 text-brand-teal flex items-center justify-center font-bold text-xs">
                            v{rev.version || '1.0'}
                          </div>
                          <div>
                            <p className="font-bold text-white">{rev.notes || 'No description notes recorded.'}</p>
                            <p className="text-[10px] text-text-muted mt-1">
                              Registered on {new Date(rev.createdAt).toLocaleDateString()} by {rev.user?.name || 'System Staff'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 bg-navy-900/40 border border-dashed border-white/5 rounded text-center text-text-muted">
                      No version iterations registered. Creating new drafts updates the versions array.
                    </div>
                  )}
                </div>
              )}

              {/* Approvals Tab */}
              {activeTab === 'approvals' && (
                <div className="space-y-4 animate-fade-in text-xs">
                  {sample.approvals && sample.approvals.length > 0 ? (
                    sample.approvals.map((app: any) => (
                      <div key={app.id} className="bg-navy-900/40 p-4 rounded-xl border border-white/5 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white">Approval ID: {app.id.slice(0, 8)}</span>
                          <span className="text-[10px] uppercase font-black text-brand-teal">{app.status}</span>
                        </div>
                        <div className="divide-y divide-white/5 text-[11px] text-text-secondary space-y-1">
                          <div className="flex justify-between py-1">
                            <span>Assigned Client</span>
                            <span className="text-white font-bold">{app.client?.name || 'Standard Client'}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center bg-navy-900/40 border border-dashed border-white/5 rounded-xl text-text-muted">
                      <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-white/5" />
                      <p className="font-bold text-white text-xs">No approvals launched.</p>
                      <p className="text-[10px] mt-1">Transition this spec sheet status to trigger automated review queues.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Documents Tab */}
              {activeTab === 'documents' && (
                <div className="space-y-3 animate-fade-in text-xs">
                  {sample.documents && sample.documents.length > 0 ? (
                    sample.documents.map((doc: any) => (
                      <div key={doc.id} className="p-3 bg-navy-900/60 border border-white/5 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-brand-teal" />
                          <div>
                            <p className="font-bold text-white">{doc.name}</p>
                            <p className="text-[9px] text-text-muted mt-0.5">{doc.type} • {new Date(doc.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <a 
                          href={doc.url || '#'} 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-[10px] font-bold text-brand-teal hover:underline flex items-center gap-1"
                        >
                          Download File
                        </a>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 bg-navy-900/40 border border-dashed border-white/5 rounded text-center text-text-muted">
                      No attached CADs, spec PDFs, or laboratory sheets in document records.
                    </div>
                  )}
                </div>
              )}

              {/* Activity Tab */}
              {activeTab === 'activity' && (
                <div className="space-y-4 animate-fade-in text-xs">
                  <div className="border-l border-white/5 pl-4 ml-2 space-y-4 relative">
                    <div className="flex gap-4 relative">
                      <div className="w-2.5 h-2.5 rounded-full bg-brand-teal -ml-[21.5px] border-2 border-navy-800" />
                      <div>
                        <p className="font-bold text-white">Fabric Spec sheet initialized</p>
                        <p className="text-[10px] text-text-muted mt-0.5">Created on {new Date(sample.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-4 relative">
                      <div className="w-2.5 h-2.5 rounded-full bg-brand-teal -ml-[21.5px] border-2 border-navy-800" />
                      <div>
                        <p className="font-bold text-white">Loom calibration metrics locked</p>
                        <p className="text-[10px] text-text-muted mt-0.5">System validated {sample.gsm} g/m²</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Full Discussion Tab */}
              {activeTab === 'comments' && (
                <div className="space-y-4 animate-fade-in text-xs">
                  <div className="divide-y divide-white/5 space-y-4 max-h-[300px] overflow-y-auto">
                    {sample.comments && sample.comments.length > 0 ? (
                      sample.comments.map((comm: any) => (
                        <div key={comm.id} className="pt-4 first:pt-0 flex gap-3">
                          <div className="w-7 h-7 rounded-full bg-brand-teal/20 text-brand-teal flex items-center justify-center font-bold text-[9px] uppercase">
                            {comm.user?.name?.slice(0, 2) || 'US'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white text-[11px]">{comm.user?.name || 'Staff User'}</span>
                              <span className="text-[9px] text-text-muted font-normal">{new Date(comm.createdAt).toLocaleDateString()}</span>
                              {comm.isInternal && <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[8px] font-black uppercase px-1.5 rounded">Team Only</span>}
                            </div>
                            <p className="text-text-secondary mt-1 leading-relaxed">{comm.content}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-text-muted py-4">No comments posted.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Audit Trail Tab */}
              {activeTab === 'audit' && (
                <div className="space-y-4 animate-fade-in text-xs">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold text-text-muted uppercase">Timeline Transition Audit Trail</span>
                  </div>
                  {sample.timelineEvents && sample.timelineEvents.length > 0 ? (
                    <div className="relative border-l border-white/10 pl-6 ml-3 space-y-6">
                      {sample.timelineEvents.map((evt: any) => {
                        const actorTypeColor: Record<string, string> = {
                          USER: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
                          BUYER: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                          SYSTEM: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
                        };

                        return (
                          <div key={evt.id} className="relative group">
                            {/* Dot indicator */}
                            <div className="absolute -left-[31px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand-teal border-2 border-navy-800 ring-4 ring-navy-800" />
                            
                            <div className="bg-navy-900/60 p-4 rounded-xl border border-white/5 space-y-2">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-white text-[12px]">{evt.action}</span>
                                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border tracking-wider ${actorTypeColor[evt.actorType] || 'bg-slate-500/10 text-slate-400 border-white/5'}`}>
                                    {evt.actorName} ({evt.actorType})
                                  </span>
                                </div>
                                <span className="text-[10px] text-text-muted font-medium">
                                  {new Date(evt.createdAt).toLocaleString()}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-[10px] text-text-secondary font-mono bg-navy-950 px-2 py-1.5 rounded border border-white/5 w-fit">
                                <span className="text-slate-400">{evt.previousStage || 'DRAFT'}</span>
                                <span className="text-text-muted">➔</span>
                                <span className="text-brand-teal font-bold">{evt.newStage}</span>
                              </div>

                              {evt.comment && (
                                <p className="text-[11px] text-text-secondary italic leading-relaxed pl-2 border-l border-white/10 mt-2">
                                  "{evt.comment}"
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-8 text-center bg-navy-900/40 border border-dashed border-white/5 rounded-xl text-text-muted">
                      <Clock className="w-8 h-8 mx-auto mb-2 text-white/5" />
                      <p className="font-bold text-white text-xs">No audit logs registered.</p>
                      <p className="text-[10px] mt-1">Actions performed on the sample will generate detailed transition logs.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar (Workflow, Collaboration, Quick actions) */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* System-Controlled Workflow Controls Panel */}
          <div className="bg-navy-800 p-5 rounded-xl border border-white/5 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-brand-teal" />
                Workflow Actions
              </h3>
              <span className="text-[8px] bg-brand-teal/20 text-brand-teal border border-brand-teal/20 px-2 py-0.5 rounded font-black">SYSTEM</span>
            </div>

            {/* Current Stage Display */}
            <div className="bg-navy-950 p-3 rounded-lg border border-white/5 flex flex-col gap-1">
              <span className="text-[9px] uppercase font-bold text-text-muted font-mono">Current Stage</span>
              <span className={cn(
                "text-xs font-black uppercase tracking-wider",
                sample.stage === 'DRAFT' && 'text-slate-400',
                sample.stage === 'INTERNAL_QC' && 'text-blue-400',
                sample.stage === 'QA_REVIEW' && 'text-purple-400',
                sample.stage === 'READY_TO_SEND' && 'text-indigo-400',
                sample.stage === 'BUYER_PENDING' && 'text-amber-400',
                sample.stage === 'REVISION_REQUIRED' && 'text-orange-400',
                sample.stage === 'BUYER_APPROVED' && 'text-emerald-400',
                sample.stage === 'PRODUCTION_READY' && 'text-brand-teal',
                sample.stage === 'REJECTED' && 'text-rose-400',
                sample.stage === 'ARCHIVED' && 'text-gray-400',
              )}>
                {sample.stage ? sample.stage.replace('_', ' ') : 'DRAFT'}
              </span>
            </div>

            {/* Transition UI based on current stage */}
            <div className="space-y-3 pt-2">
              {/* Draft stage */}
              {(!sample.stage || sample.stage === 'DRAFT') && (
                <div className="space-y-2">
                  <p className="text-[10px] text-text-secondary leading-relaxed">
                    Submit specification sheet for internal check. Only coordinator / QA can authorize approval.
                  </p>
                  <button
                    onClick={() => transitionMutation.mutate({ action: 'SUBMIT_TO_INTERNAL_QC' })}
                    disabled={transitionMutation.isPending}
                    className="w-full py-2.5 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-lg text-xs font-black transition-colors"
                  >
                    Submit to Internal QC
                  </button>
                </div>
              )}

              {/* Internal QC stage */}
              {sample.stage === 'INTERNAL_QC' && (
                <div className="space-y-2">
                  <p className="text-[10px] text-text-secondary leading-relaxed">
                    Verify physical fabric specs. Approved specs advance to QA Lab Inspection.
                  </p>
                  
                  {/* Coordinator check */}
                  {['coordinator', 'qa', 'admin'].includes(userRole.toLowerCase()) ? (
                    <div className="flex flex-col gap-2">
                      <input 
                        type="text" 
                        placeholder="Optional review notes..." 
                        value={transitionComment}
                        onChange={(e) => setTransitionComment(e.target.value)}
                        className="w-full bg-navy-950 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none"
                      />
                      <button
                        onClick={() => {
                          transitionMutation.mutate({ action: 'APPROVE_QC', comment: transitionComment });
                          setTransitionComment('');
                        }}
                        disabled={transitionMutation.isPending}
                        className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-navy-950 rounded-lg text-xs font-black transition-colors"
                      >
                        Approve QC
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm("Send back to Draft for corrections?")) {
                            transitionMutation.mutate({ action: 'REQUEST_CORRECTIONS', comment: transitionComment });
                            setTransitionComment('');
                          }
                        }}
                        disabled={transitionMutation.isPending}
                        className="w-full py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 rounded-lg text-xs font-bold transition-colors"
                      >
                        Request Corrections
                      </button>
                    </div>
                  ) : (
                    <div className="p-3 bg-white/[0.02] border border-white/5 rounded text-[10px] text-text-muted text-center italic">
                      Awaiting coordinator or Admin QC verification.
                    </div>
                  )}
                </div>
              )}

              {/* QA Review stage */}
              {sample.stage === 'QA_REVIEW' && (
                <div className="space-y-2">
                  <p className="text-[10px] text-text-secondary leading-relaxed">
                    Perform shade inspection and fabric fastness test.
                  </p>
                  {['qa', 'admin'].includes(userRole.toLowerCase()) ? (
                    <div className="flex flex-col gap-2">
                      <input 
                        type="text" 
                        placeholder="Optional QA comments..." 
                        value={transitionComment}
                        onChange={(e) => setTransitionComment(e.target.value)}
                        className="w-full bg-navy-950 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white focus:border-brand-teal outline-none"
                      />
                      <button
                        onClick={() => {
                          transitionMutation.mutate({ action: 'PASS_QA', comment: transitionComment });
                          setTransitionComment('');
                        }}
                        disabled={transitionMutation.isPending}
                        className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-navy-950 rounded-lg text-xs font-black transition-colors"
                      >
                        Pass QA Inspection
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm("Fail QA inspection and return specifications to Draft?")) {
                            transitionMutation.mutate({ action: 'FAIL_QA', comment: transitionComment });
                            setTransitionComment('');
                          }
                        }}
                        disabled={transitionMutation.isPending}
                        className="w-full py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 rounded-lg text-xs font-bold transition-colors"
                      >
                        Fail QA (Reset Spec)
                      </button>
                    </div>
                  ) : (
                    <div className="p-3 bg-white/[0.02] border border-white/5 rounded text-[10px] text-text-muted text-center italic">
                      Awaiting QA or Admin inspection.
                    </div>
                  )}
                </div>
              )}

              {/* Ready to Send stage */}
              {sample.stage === 'READY_TO_SEND' && (
                <div className="space-y-3">
                  <p className="text-[10px] text-text-secondary leading-relaxed">
                    Fabric specifications are approved internally. Open selection to route this request to the client buyer portal.
                  </p>
                  <button
                    onClick={() => setIsSendToBuyerOpen(true)}
                    className="w-full py-2.5 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-lg text-xs font-black transition-colors"
                  >
                    Send to Buyer Portal
                  </button>
                </div>
              )}

              {/* Buyer Pending stage */}
              {sample.stage === 'BUYER_PENDING' && (
                <div className="space-y-3">
                  <p className="text-[10px] text-text-secondary leading-relaxed">
                    Awaiting decision signature from external client buyer.
                  </p>
                  {(() => {
                    // Find active client portal approval record
                    const activeApp = sample.approvals?.find((a: any) => a.status === 'client_reviewing');
                    if (activeApp) {
                      const clientDomain = window.location.origin.replace("app.", "clients.");
                      const secureUrl = `${clientDomain}/client/approvals/${activeApp.id}?token=${activeApp.clientToken}`;
                      return (
                        <div className="space-y-2">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(secureUrl);
                              addToast("Secure sign-off link copied to clipboard!", "success");
                            }}
                            className="w-full py-2 bg-navy-900 hover:bg-navy-950 text-white rounded-lg text-[11px] font-bold border border-white/5 transition-colors flex items-center justify-center gap-1.5"
                          >
                            <Copy className="w-3.5 h-3.5 text-brand-teal" />
                            Copy Portal Link
                          </button>
                          <div className="text-[8px] text-text-muted font-mono break-all bg-navy-950 p-2 rounded border border-white/5">
                            {secureUrl}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              )}

              {/* Revision Required stage */}
              {sample.stage === 'REVISION_REQUIRED' && (
                <div className="space-y-2">
                  <p className="text-[10px] text-text-secondary leading-relaxed">
                    Buyer requested modifications. Edit the specifications card above to draft updates, then click resubmit.
                  </p>
                  <button
                    onClick={() => transitionMutation.mutate({ action: 'RESUBMIT_REVISION' })}
                    disabled={transitionMutation.isPending}
                    className="w-full py-2.5 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-lg text-xs font-black transition-colors"
                  >
                    Resubmit Revision Specs
                  </button>
                </div>
              )}

              {/* Buyer Approved stage */}
              {sample.stage === 'BUYER_APPROVED' && (
                <div className="space-y-2">
                  <p className="text-[10px] text-text-secondary leading-relaxed">
                    Buyer signed off! Cost sheets and loom locks should be cleared.
                  </p>
                  {['coordinator', 'admin'].includes(userRole.toLowerCase()) ? (
                    <LockedButton
                      onClick={() => setIsPoModalOpen(true)}
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-navy-950 rounded-lg text-xs font-black transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Create Production Order
                    </LockedButton>
                  ) : (
                    <div className="p-3 bg-white/[0.02] border border-white/5 rounded text-[10px] text-text-muted text-center italic">
                      Awaiting coordinator to create PO.
                    </div>
                  )}
                </div>
              )}

              {/* Production Ready stage */}
              {sample.stage === 'PRODUCTION_READY' && (
                <div className="space-y-3">
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-[10px] text-emerald-400 text-center leading-relaxed">
                    ✓ Specifications are cleared and locked for production.
                  </div>
                  {['coordinator', 'admin'].includes(userRole.toLowerCase()) && (
                    <button
                      onClick={() => transitionMutation.mutate({ action: 'RELEASE_TO_VENDOR' })}
                      disabled={transitionMutation.isPending}
                      className="w-full py-2.5 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-lg text-xs font-black transition-colors flex items-center justify-center gap-2"
                    >
                      Release To Vendor
                    </button>
                  )}
                </div>
              )}

              {/* Rejected stage */}
              {sample.stage === 'REJECTED' && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/25 rounded-lg text-[10px] text-rose-400 text-center leading-relaxed">
                  ⚠ Buyer rejected these specifications. You can duplicate this spec sheet to create a new layout run.
                </div>
              )}
            </div>
          </div>

          {/* Color Approval Workflow Card */}
          <div className="bg-navy-800 p-5 rounded-xl border border-white/5 space-y-4 shadow-xl">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
              <span role="img" aria-label="dye" className="text-sm">🎨</span>
              Color & Shade Approval
            </h3>
            
            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-text-secondary">Pantone Reference</span>
                <span className="font-bold font-mono text-pink-400">{sample.pantoneRef || 'Not Specified'}</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-text-secondary">Buyer Color Ref</span>
                <span className="font-bold text-white">{sample.colorRef || 'Not Specified'}</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-text-secondary">Dye Lot / Lab Dip Ref</span>
                <span className="font-bold font-mono text-white">{sample.dyeLot || 'Not Specified'}</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-text-secondary">Shade Status</span>
                <span className={cn(
                  "px-2 py-0.5 rounded text-[9px] font-black uppercase border tracking-wider",
                  sample.colorApprovalStatus === 'shade_approved' && 'bg-emerald-400/10 text-emerald-400 border-emerald-500/25',
                  sample.colorApprovalStatus === 'shade_rejected' && 'bg-red-400/10 text-red-400 border-red-500/25',
                  sample.colorApprovalStatus === 'lab_dip_submitted' && 'bg-blue-400/10 text-blue-400 border-blue-500/25',
                  (!sample.colorApprovalStatus || sample.colorApprovalStatus === 'pending_lab_dip') && 'bg-slate-400/10 text-slate-400 border-slate-500/25'
                )}>
                  {sample.colorApprovalStatus === 'shade_approved' && 'Shade Approved'}
                  {sample.colorApprovalStatus === 'shade_rejected' && 'Shade Rejected'}
                  {sample.colorApprovalStatus === 'lab_dip_submitted' && 'Lab Dip Submitted'}
                  {(!sample.colorApprovalStatus || sample.colorApprovalStatus === 'pending_lab_dip') && 'Pending Lab Dip'}
                </span>
              </div>
            </div>

            {/* Action Buttons for shade workflow */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              {(!sample.colorApprovalStatus || sample.colorApprovalStatus === 'pending_lab_dip') && (
                <button
                  onClick={() => {
                    if (window.confirm("Submit Lab Dip shade sample for QA calibration and buyer review?")) {
                      updateSpecMutation.mutate({ colorApprovalStatus: 'lab_dip_submitted' });
                    }
                  }}
                  className="w-full py-2 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-lg text-xs font-black transition-colors flex items-center justify-center gap-2"
                >
                  Submit Lab Dip
                </button>
              )}

              {sample.colorApprovalStatus === 'lab_dip_submitted' && (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => {
                      if (window.confirm("Approve this dye shade color swatch?")) {
                        updateSpecMutation.mutate({ colorApprovalStatus: 'shade_approved' });
                      }
                    }}
                    className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-navy-950 rounded-lg text-xs font-black transition-colors flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve Shade
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm("Reject this dye shade color swatch and request a new lab dip/strike off?")) {
                        updateSpecMutation.mutate({ colorApprovalStatus: 'shade_rejected' });
                      }
                    }}
                    className="w-full py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-xs font-bold transition-colors border border-red-500/30 flex items-center justify-center gap-1.5"
                  >
                    Reject Shade (Request revision)
                  </button>
                </div>
              )}

              {sample.colorApprovalStatus === 'shade_approved' && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-lg text-[10px] text-emerald-400 text-center leading-relaxed">
                  ✓ Dye lot is approved for bulk knitting/weaving and shade matching. No further actions needed.
                </div>
              )}

              {sample.colorApprovalStatus === 'shade_rejected' && (
                <div className="space-y-2">
                  <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-lg text-[10px] text-red-400 text-center leading-relaxed">
                    ⚠ Shade has been rejected by buyer. Please submit a new lab dip revision.
                  </div>
                  <button
                    onClick={() => {
                      updateSpecMutation.mutate({ colorApprovalStatus: 'pending_lab_dip' });
                    }}
                    className="w-full py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-bold transition-colors border border-white/10"
                  >
                    Re-open for new Lab Dip
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Comments Sidebar thread */}
          <div className="bg-navy-800 rounded-xl border border-white/5 flex flex-col h-[480px] shadow-xl overflow-hidden">
            <div className="p-4 border-b border-white/5 flex justify-between items-center">
              <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-brand-teal" />
                Collaboration Thread
              </h3>
              <span className="text-[8px] bg-amber-400/10 text-amber-400 border border-amber-400/20 px-2 py-0.5 rounded font-black">SECURE</span>
            </div>

            {/* Conversation list */}
            <div className="flex-1 p-4 space-y-4 overflow-y-auto min-h-0">
              {sample.comments && sample.comments.length > 0 ? (
                sample.comments.map((comm: any) => (
                  <div key={comm.id} className="flex gap-2.5 items-start">
                    <div className="w-6 h-6 rounded-full bg-brand-teal/20 text-brand-teal flex items-center justify-center font-bold text-[8px] uppercase shrink-0">
                      {comm.user?.name?.slice(0, 2) || 'US'}
                    </div>
                    <div className={cn(
                      "p-3 rounded-xl max-w-[85%] text-xs",
                      comm.isInternal 
                        ? "bg-amber-400/5 border border-amber-400/10" 
                        : "bg-white/5 border border-white/5"
                    )}>
                      <div className="flex justify-between items-center gap-2 mb-1">
                        <span className="font-bold text-white text-[10px]">{comm.user?.name?.split(' ')[0] || 'User'}</span>
                        <span className="text-[8px] text-text-muted font-normal">{new Date(comm.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                      <p className="text-text-secondary leading-relaxed text-[11px]">{comm.content}</p>
                      {comm.isInternal && (
                        <span className="inline-flex items-center gap-1 text-[8px] text-amber-400 font-bold uppercase tracking-wider mt-1.5 font-mono">
                          <Lock className="w-2 h-2" /> Team Note
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 text-text-muted">
                  <ImageIcon className="w-6 h-6 text-white/5 mx-auto mb-2" />
                  <p className="text-[10px]">No discussion thread launched.</p>
                </div>
              )}
            </div>

            {/* Post comment inputs */}
            <div className="p-3 bg-navy-900/60 border-t border-white/5 space-y-2">
              <div className="flex gap-1.5 items-center select-none bg-navy-950 p-1 rounded-lg border border-white/5 w-fit">
                <button
                  type="button"
                  onClick={() => setIsInternalComment(true)}
                  className={cn(
                    "px-2.5 py-1 rounded text-[9px] font-bold transition-all flex items-center gap-1",
                    isInternalComment ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "text-text-muted hover:text-white"
                  )}
                >
                  <Lock className="w-2.5 h-2.5" />
                  Internal Note
                </button>
                <button
                  type="button"
                  onClick={() => setIsInternalComment(false)}
                  className={cn(
                    "px-2.5 py-1 rounded text-[9px] font-bold transition-all flex items-center gap-1",
                    !isInternalComment ? "bg-brand-teal/20 text-brand-teal border border-brand-teal/20" : "text-text-muted hover:text-white"
                  )}
                >
                  <Globe className="w-2.5 h-2.5" />
                  Client Visible
                </button>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handlePostComment()}
                  placeholder={isInternalComment ? "Post internal team note..." : "Post client-facing feedback..."}
                  className="w-full bg-navy-800 border border-white/10 rounded-lg py-2.5 pl-3 pr-10 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                />
                <button
                  onClick={handlePostComment}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-brand-teal hover:bg-brand-teal/10 rounded"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isSendToBuyerOpen} onClose={() => setIsSendToBuyerOpen(false)} title="Send Specifications to Buyer Portal">
        <div className="space-y-4 text-xs">
          {/* Tabs */}
          <div className="flex bg-navy-955 p-1 rounded-xl border border-white/5">
            <button
              type="button"
              onClick={() => setBuyerModalTab('existing')}
              className={cn(
                "flex-1 py-2 text-center rounded-lg font-bold transition-all text-xs cursor-pointer",
                buyerModalTab === 'existing' ? "bg-brand-teal/15 text-brand-teal border border-brand-teal/10" : "text-slate-400 hover:text-white"
              )}
            >
              Select Existing Client
            </button>
            <button
              type="button"
              onClick={() => setBuyerModalTab('new')}
              className={cn(
                "flex-1 py-2 text-center rounded-lg font-bold transition-all text-xs cursor-pointer",
                buyerModalTab === 'new' ? "bg-brand-teal/15 text-brand-teal border border-brand-teal/10" : "text-slate-400 hover:text-white"
              )}
            >
              Create New Client
            </button>
          </div>

          {buyerModalTab === 'existing' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Select Client</label>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 focus:border-brand-teal outline-none text-white text-xs"
                >
                  <option value="">-- Choose Client Company --</option>
                  {clients?.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {selectedClientId && (() => {
                const selectedClient = clients?.find((c: any) => c.id === selectedClientId);
                if (!selectedClient) return null;
                const portalEnabled = selectedClient.portalEnabled;
                return (
                  <div className="space-y-3">
                    <div className="bg-navy-950 p-3 rounded-lg border border-white/5 space-y-2 text-xs">
                      <div className="flex justify-between border-b border-white/5 pb-1.5">
                        <span className="text-slate-400">Company Name:</span>
                        <span className="font-bold text-white">{selectedClient.name}</span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-1.5">
                        <span className="text-slate-400">Primary Contact:</span>
                        <span className="font-bold text-white">{selectedClient.contactName || '--'}</span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-1.5">
                        <span className="text-slate-400">Email:</span>
                        <span className="font-bold text-white">{selectedClient.email || '--'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Portal Access:</span>
                        <span className={cn("font-bold", portalEnabled ? "text-emerald-400" : "text-amber-400")}>
                          {portalEnabled ? "🟢 Enabled" : "⚪ Disabled (Contact Only)"}
                        </span>
                      </div>
                    </div>

                    {!portalEnabled && (
                      <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 space-y-2">
                        <p className="text-xs text-amber-200">
                          This client does not have portal access enabled. Enable portal access before requesting sample reviews.
                        </p>
                        <button
                          type="button"
                          disabled={isEnablingPortal}
                          onClick={async () => {
                            if (!selectedClient.email || !selectedClient.contactName) {
                              addToast("Client contact name and email are required to enable portal access.", "error");
                              return;
                            }
                            setIsEnablingPortal(true);
                            try {
                              await inviteClientUser({
                                email: selectedClient.email,
                                name: selectedClient.contactName,
                                clientId: selectedClient.id
                              });
                              addToast("Portal access enabled and invitation sent.", "success");
                              queryClient.invalidateQueries({ queryKey: ['clients'] });
                            } catch (err: any) {
                              addToast(err.message || "Failed to enable portal access.", "error");
                            } finally {
                              setIsEnablingPortal(false);
                            }
                          }}
                          className="w-full bg-amber-500 hover:bg-amber-600 text-navy-950 font-bold py-1.5 px-3 rounded text-xs transition-colors"
                        >
                          {isEnablingPortal ? "Enabling..." : "Enable Portal Access"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-[9px] uppercase font-bold text-text-muted mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nordstrom Inc."
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-2 text-white outline-none focus:border-brand-teal text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] uppercase font-bold text-text-muted mb-1">Contact Name</label>
                  <input
                    type="text"
                    required
                    placeholder="John Smith"
                    value={newClientContact}
                    onChange={(e) => setNewClientContact(e.target.value)}
                    className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-2 text-white outline-none focus:border-brand-teal text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[9px] uppercase font-bold text-text-muted mb-1">Job Title</label>
                  <input
                    type="text"
                    placeholder="Sr. Buyer"
                    value={newClientJobTitle}
                    onChange={(e) => setNewClientJobTitle(e.target.value)}
                    className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-2 text-white outline-none focus:border-brand-teal text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[9px] uppercase font-bold text-text-muted mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="john.smith@nordstrom.com"
                  value={newClientEmail}
                  onChange={(e) => setNewClientEmail(e.target.value)}
                  className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-2 text-white outline-none focus:border-brand-teal text-xs"
                />
              </div>
            </div>
          )}

          {/* Common Fields */}
          <div className="border-t border-white/5 pt-3 space-y-3">
            <div>
              <label className="block text-[9px] uppercase font-bold text-text-muted mb-1">Response Expiration Date (Default 14 days)</label>
              <input
                type="date"
                value={expiresAtDate}
                onChange={(e) => setExpiresAtDate(e.target.value)}
                className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-2 text-white outline-none focus:border-brand-teal text-xs"
              />
            </div>
            <div>
              <label className="block text-[9px] uppercase font-bold text-text-muted mb-1">Message to Buyer / Instructions</label>
              <textarea
                placeholder="e.g. Please review composition and GSM fastness and sign off..."
                value={transitionComment}
                onChange={(e) => setTransitionComment(e.target.value)}
                className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-2 text-white outline-none focus:border-brand-teal min-h-[70px] resize-none text-xs"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsSendToBuyerOpen(false)}
              className="flex-1 py-2.5 bg-white/5 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white rounded-lg font-bold text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={
                transitionMutation.isPending || 
                (buyerModalTab === 'existing' 
                  ? (!selectedClientId || !clients?.find((c: any) => c.id === selectedClientId)?.portalEnabled) 
                  : (!newClientName || !newClientContact || !newClientEmail))
              }
              onClick={() => {
                const payload: any = {
                  action: 'SEND_TO_BUYER',
                  comment: transitionComment,
                  expiresAt: expiresAtDate || undefined
                };
                if (buyerModalTab === 'existing') {
                  payload.clientId = selectedClientId;
                } else {
                  payload.newClientName = newClientName;
                  payload.contactName = newClientContact;
                  payload.email = newClientEmail;
                  payload.jobTitle = newClientJobTitle;
                }
                transitionMutation.mutate(payload, {
                  onSuccess: () => {
                    setIsSendToBuyerOpen(false);
                    setSelectedClientId('');
                    setNewClientName('');
                    setNewClientContact('');
                    setNewClientEmail('');
                    setNewClientJobTitle('');
                    setTransitionComment('');
                    setExpiresAtDate('');
                  }
                });
              }}
              className="flex-1 py-2.5 bg-brand-teal hover:bg-brand-teal-hover text-navy-950 rounded-lg font-black text-xs cursor-pointer"
            >
              {transitionMutation.isPending ? 'Sending...' : 'Send to Buyer'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Sample" size="sm">
        <div className="space-y-4">
          <p className="text-text-secondary text-sm">
            Are you sure you want to delete this sample? This action cannot be undone.
          </p>
          <div className="flex gap-3 justify-end pt-4">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>

      {/* Modals */}
      <ProductionOrderModal
        isOpen={isPoModalOpen}
        onClose={() => setIsPoModalOpen(false)}
        sampleId={sample.id}
        sampleName={sample.name}
        vendors={vendors || []}
      />

    </div>
  );
}
