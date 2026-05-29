"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ChevronLeft, 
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
  MessageSquare
} from 'lucide-react';
import Link from 'next/link';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Services
import { samplesService } from '@/services/samples';
import { clientsService } from '@/services/clients';
import { projectsService } from '@/services/projects';
import { vendorsService } from '@/services/vendors';

const statusColors: Record<string, string> = {
  draft: 'bg-slate-400/10 text-slate-400 border border-slate-500/25',
  internal_review: 'bg-blue-400/10 text-blue-400 border border-blue-500/25',
  qa_review: 'bg-purple-400/10 text-purple-400 border border-purple-500/25',
  client_review: 'bg-amber-400/10 text-amber-400 border border-amber-500/25',
  revision_requested: 'bg-orange-400/10 text-orange-400 border border-orange-500/25',
  approved: 'bg-emerald-400/10 text-emerald-400 border border-emerald-500/25',
  production_ready: 'bg-teal-400/10 text-brand-teal border border-brand-teal/25',
  archived: 'bg-gray-400/10 text-gray-500 border border-gray-600/25',
};

const statusLabels: Record<string, string> = {
  draft: 'Spec Draft',
  internal_review: 'Internal QC Review',
  qa_review: 'Fabric QA Inspection',
  client_review: 'Buyer Approval Pending',
  revision_requested: 'Fabric Revision Required',
  approved: 'Buyer Approved',
  production_ready: 'Production Cleared',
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
  { value: 'client_review', label: 'Buyer Pending' },
  { value: 'revision_requested', label: 'Revision Required' },
  { value: 'approved', label: 'Buyer Approved' },
  { value: 'production_ready', label: 'Production Cleared' },
  { value: 'archived', label: 'Archived' },
];

export default function SampleDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<'overview' | 'revisions' | 'approvals' | 'documents' | 'activity' | 'comments' | 'audit'>('overview');
  const [isExporting, setIsExporting] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isInternalComment, setIsInternalComment] = useState(true);

  // Edit Mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});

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

  const updateSpecMutation = useMutation({
    mutationFn: (updates: any) => samplesService.update(id as string, updates),
    onSuccess: () => {
      addToast('Specifications updated successfully.', 'success');
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ['sample', id] });
      queryClient.invalidateQueries({ queryKey: ['samples'] });
    },
    onError: () => {
      addToast('Failed to update specifications.', 'error');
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
    if (!sample) return;
    if (window.confirm(`WARNING: Deleting sample "${sample.name}" will completely hard-delete it and all its revisions, approvals, tasks, comments, and files from both the database and Cloudflare R2 storage.\n\nAre you sure you want to proceed?`)) {
      deleteMutation.mutate();
    }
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
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="px-4 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-lg text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50"
            title="Delete this sample spec sheet"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Spec
          </button>
          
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
                  <img src={sample.images[0]} alt={sample.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-6 text-text-muted">
                    <ImageIcon className="w-8 h-8 text-white/5 mx-auto mb-2" />
                    <p className="text-[10px]">No fabric images uploaded.</p>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2 justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
                <span className="w-1.5 h-1.5 rounded-full bg-white/10" />
                <span className="w-1.5 h-1.5 rounded-full bg-white/10" />
              </div>

              {/* Relations Pills */}
              <div className="pt-2 divide-y divide-white/5 text-[11px] space-y-1.5 font-medium text-text-secondary">
                <div className="flex justify-between py-1">
                  <span>Client Partner</span>
                  <span className="text-white font-bold">{clients?.find(c => c.id === sample.client_id)?.name || 'Internal Dev'}</span>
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
                      <input type="text" value={editForm.yarnCount} onChange={(e) => setEditForm({ ...editForm, yarnCount: e.target.value })} placeholder="e.g., 30s/1, Ne 20" className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white placeholder:text-white/15" />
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
                      <input type="text" value={editForm.fabricConstruction} onChange={(e) => setEditForm({ ...editForm, fabricConstruction: e.target.value })} placeholder="e.g., 144 x 76" className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white placeholder:text-white/15" />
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
                      <input type="text" value={editForm.pantoneRef} onChange={(e) => setEditForm({ ...editForm, pantoneRef: e.target.value })} placeholder="e.g., 19-4052 TCX" className="w-full bg-navy-900 border border-white/10 rounded px-2.5 py-1.5 text-white placeholder:text-white/15" />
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

          {/* INTERACTIVE TIMELINE: Status Pipeline */}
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
                  <button
                    key={step.value}
                    onClick={() => {
                      if (window.confirm(`Transition this sample to ${step.label} stage?`)) {
                        updateStatusMutation.mutate(step.value);
                      }
                    }}
                    className="flex flex-col items-center focus:outline-none flex-1 group min-w-[70px]"
                  >
                    {/* Ring and line indicator */}
                    <div className="flex items-center w-full justify-center relative">
                      <div className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center text-[8px] font-black z-10 transition-all shadow-md",
                        isActive && "bg-brand-teal text-navy-900 border-brand-teal scale-110 ring-4 ring-brand-teal/10",
                        isCompleted && "bg-navy-900 border-emerald-500 text-emerald-400",
                        isFuture && "bg-navy-900 border-white/10 text-text-muted hover:border-white/20"
                      )}>
                        {isCompleted ? '✓' : (idx + 1)}
                      </div>
                    </div>

                    <span className={cn(
                      "text-[9px] font-bold mt-2 text-center truncate max-w-[80px] block transition-colors",
                      isActive && "text-brand-teal font-black",
                      isCompleted && "text-emerald-400",
                      isFuture && "text-text-muted group-hover:text-white"
                    )}>
                      {step.label}
                    </span>
                  </button>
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
            </div>
          </div>
        </div>

        {/* Right Sidebar (Workflow, Collaboration, Quick actions) */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Quick Approval Decision Box */}
          {(sample.status === 'internal_review' || sample.status === 'qa_review' || sample.status === 'client_review') && (
            <div className="bg-navy-800 p-5 rounded-xl border border-white/5 space-y-4 shadow-xl">
              <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Action Decision Required
              </h3>
              <p className="text-[10px] text-text-secondary leading-relaxed">
                This fabric standard is currently in <span className="font-bold text-white">{statusLabels[sample.status]}</span>. Please perform the calibration review and issue your approval or revision request.
              </p>
              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => {
                    if (window.confirm("Approve these sample specifications for staging/production?")) {
                      updateStatusMutation.mutate('approved');
                    }
                  }}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-navy-950 rounded-lg text-xs font-black transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve Specification
                </button>
                <button
                  onClick={() => {
                    if (window.confirm("Request revision details from coordinators?")) {
                      updateStatusMutation.mutate('revision_requested');
                    }
                  }}
                  className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-bold border border-white/10 transition-colors"
                >
                  Request Variation/Revision
                </button>
              </div>
            </div>
          )}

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
    </div>
  );
}
