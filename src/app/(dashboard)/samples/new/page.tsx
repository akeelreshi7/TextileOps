"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { 
  ChevronLeft, 
  Upload, 
  FileText, 
  Image as ImageIcon, 
  User, 
  Calendar, 
  Check, 
  Save, 
  Send, 
  Plus, 
  Trash2, 
  FileSpreadsheet, 
  Info,
  Clock
} from 'lucide-react';
import Link from 'next/link';

// Services
import { samplesService } from '@/services/samples';
import { clientsService } from '@/services/clients';
import { projectsService } from '@/services/projects';
import { vendorsService } from '@/services/vendors';
import { teamService } from '@/services/team';
import { documentsService } from '@/services/documents';
import { useToast } from '@/hooks/use-toast';

// Types
import { SampleStatus } from '@/types';



export default function NewSamplePage() {
  const router = useRouter();
  const { addToast } = useToast();

  // Queries
  const { data: clients } = useQuery({ queryKey: ['clients'], queryFn: () => clientsService.getAll() });
  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: () => projectsService.getAll() });
  const { data: vendors } = useQuery({ queryKey: ['vendors'], queryFn: () => vendorsService.getAll() });
  const { data: teamMembers = [] } = useQuery({ queryKey: ['teamMembers'], queryFn: () => teamService.getAll() });

  // Section Tracking Ref
  const sectionsRef = {
    basic: useRef<HTMLDivElement>(null),
    technical: useRef<HTMLDivElement>(null),
    files: useRef<HTMLDivElement>(null),
    workflow: useRef<HTMLDivElement>(null),
    comments: useRef<HTMLDivElement>(null),
  };

  const [activeSection, setActiveSection] = useState('basic');

  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    skuType: 'auto', // auto | manual
    sku: '',
    clientId: '',
    projectId: '',
    type: 'Woven', // Category
    tags: [] as string[],
    priority: 'medium',

    // New Fields
    sampleCategory: 'Development',
    buyerStyleCode: '',
    buyerReference: '',
    season: '',
    collection: '',

    // Technical
    gsm: '',
    composition: '',
    width: '',
    weaveType: 'Plain Weave',
    finishType: 'None',
    color: '',
    pattern: 'Solid',
    vendorId: '',

    // Textile-Specific Fabric Specifications
    sampleType: 'proto',
    knitType: '',
    yarnCount: '',
    yarnType: '',
    shrinkageWarp: '',
    shrinkageWeft: '',
    stretchPercent: '',
    fabricConstruction: '',
    dyeLot: '',
    pantoneRef: '',
    washTreatment: '',
    supplierBatch: '',

    // Workflow
    deadline: '',
    clientVisible: false,
    internalNotes: '',

    // Initial Comment
    initialComment: '',
  });

  // Tag Input State
  const [tagInput, setTagInput] = useState('');
  
  // Drag Drop / Upload Simulation State
  const [uploadedFiles, setUploadedFiles] = useState<Array<{
    id: string;
    name: string;
    size: string;
    progress: number;
    type: 'pdf' | 'csv' | 'image' | 'sheet';
    url: string;
    r2Key?: string;
  }>>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Autosave status
  const [lastAutosaved, setLastAutosaved] = useState<string>('');
  const [isDirty, setIsDirty] = useState(false);

  // Load draft from localStorage on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem('textileops_sample_draft');
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft);
        setFormData(prev => ({ ...prev, ...(parsed.formData || parsed) }));
        if (parsed.uploadedFiles) setUploadedFiles(parsed.uploadedFiles);
        addToast('Restored draft from last session.', 'success');
      } catch (e) {
        console.error('Failed to parse draft', e);
      }
    }
  }, []);

  // Autosave engine
  useEffect(() => {
    if (!isDirty) return;
    const interval = setTimeout(() => {
      localStorage.setItem('textileops_sample_draft', JSON.stringify({ formData, uploadedFiles }));
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLastAutosaved(time);
    }, 3000);

    return () => clearTimeout(interval);
  }, [formData, uploadedFiles, isDirty]);

  // Unsaved changes warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to exit?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  // Scroll spy
  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 200;
      for (const [key, ref] of Object.entries(sectionsRef)) {
        if (ref.current) {
          const offsetTop = ref.current.offsetTop;
          const offsetHeight = ref.current.offsetHeight;
          if (scrollPos >= offsetTop && scrollPos < offsetTop + offsetHeight) {
            setActiveSection(key);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setIsDirty(true);
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setIsDirty(true);
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setIsDirty(true);
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const scrollToSection = (section: string) => {
    const ref = sectionsRef[section as keyof typeof sectionsRef];
    if (ref && ref.current) {
      window.scrollTo({
        top: ref.current.offsetTop - 100,
        behavior: 'smooth'
      });
      setActiveSection(section);
    }
  };

  // Handle file uploads by directly uploading to R2
  const handleFileUpload = async (files: FileList) => {
    setIsDirty(true);
    Array.from(files).forEach(async (file) => {
      const id = Math.random().toString(36).substring(2, 9);
      const isImg = file.type.startsWith('image/');
      const isPdf = file.type === 'application/pdf';
      const isCsv = file.name.endsWith('.csv') || file.name.endsWith('.xlsx');

      let type: 'pdf' | 'csv' | 'image' | 'sheet' = 'pdf';
      if (isImg) type = 'image';
      else if (isCsv) type = 'csv';
      else if (isPdf) type = 'pdf';

      const localUrl = isImg ? URL.createObjectURL(file) : '/spec_sheet_placeholder.pdf';
      
      const newFile = {
        id,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        progress: 10,
        type,
        url: localUrl,
      };

      setUploadedFiles(prev => [...prev, newFile]);

      try {
        const doc = await documentsService.upload(file, { type: 'OTHER' });
        setUploadedFiles(prev => prev.map(f => 
          f.id === id 
            ? { ...f, progress: 100, r2Key: doc.s3Key, url: isImg ? `/api/images?key=${doc.s3Key}` : f.url } 
            : f
        ));
      } catch (err: any) {
        addToast(err.message || 'Failed to upload file to storage', 'error');
        setUploadedFiles(prev => prev.filter(f => f.id !== id));
      }
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const handleRemoveFile = (id: string) => {
    setIsDirty(true);
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  // Submit Handler
  const handleSubmit = async (submitStatus?: SampleStatus) => {
    if (!formData.name) {
      addToast('Sample Name is required.', 'error');
      return;
    }
    if (!formData.gsm) {
      addToast('GSM is required.', 'error');
      return;
    }
    if (!formData.composition) {
      addToast('Composition is required.', 'error');
      return;
    }

    const payload: any = {
      name: formData.name,
      type: 'FABRIC', // Maps to valid SampleType enum value in Postgres
      composition: formData.composition,
      color: formData.color || 'Pending',
      gsm: Number(formData.gsm),
      width: formData.width || null,
      finish: formData.finishType !== 'None' ? formData.finishType : null,
      stage: 'DRAFT', // Changed from status: submitStatus || 'draft'
      
      // New DB Columns
      sku: formData.skuType === 'auto' ? `SAM-${Math.random().toString(36).substring(2, 6).toUpperCase()}` : formData.sku,
      priority: formData.priority,
      weaveType: formData.weaveType,
      finishType: formData.finishType,
      pattern: formData.pattern,
      deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
      clientVisible: formData.clientVisible,

      // New Fields
      sampleCategory: formData.sampleCategory,
      buyerStyleCode: formData.buyerStyleCode || null,
      buyerReference: formData.buyerReference || null,
      season: formData.season || null,
      collection: formData.collection || null,

      // Textile-Specific Fabric Specifications
      sampleType: formData.sampleType,
      knitType: formData.knitType || null,
      yarnCount: formData.yarnCount || null,
      yarnType: formData.yarnType || null,
      shrinkageWarp: formData.shrinkageWarp ? Number(formData.shrinkageWarp) : null,
      shrinkageWeft: formData.shrinkageWeft ? Number(formData.shrinkageWeft) : null,
      stretchPercent: formData.stretchPercent ? Number(formData.stretchPercent) : null,
      fabricConstruction: formData.fabricConstruction || null,
      dyeLot: formData.dyeLot || null,
      pantoneRef: formData.pantoneRef || null,
      colorRef: formData.buyerReference || null,
      washTreatment: formData.washTreatment || null,
      supplierBatch: formData.supplierBatch || null,
      colorApprovalStatus: 'pending_lab_dip',

      // Relations
      projectId: formData.projectId || null,
      vendorId: formData.vendorId || null,
      clientId: formData.clientId || null,
      userId: null, // Assigned Team Member removed
      internalNotes: formData.internalNotes || null,
      tags: formData.tags,
      images: uploadedFiles.filter(f => f.type === 'image' && f.r2Key).map(f => f.r2Key as string),
    };

    try {
      const created = await samplesService.create(payload);
      addToast('Sample successfully created!', 'success');
      localStorage.removeItem('textileops_sample_draft');
      setIsDirty(false);
      
      // If client Visible and we sent for approval, or if there's an initial comment, trigger notifications or tasks
      if (formData.initialComment) {
        // Send optional initial comment - in a production system, we'd trigger a comment creation endpoint
        console.log("Initial comment submitted:", formData.initialComment);
      }

      router.push(`/samples/${created.id}`);
    } catch (error: any) {
      console.error(error);
      addToast(error.message || 'Failed to create sample specification.', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-[1280px] mx-auto pb-24">
      <title>Initiate Fabric Specification | TextileOps</title>
      <meta name="description" content="Create a new textile spec sheet. Register fiber composition, weight, weave pattern, and vendor constraints." />
      {/* Sticky Top Header */}
      <div className="flex justify-between items-center bg-navy-900/90 backdrop-blur-md py-4 border-b border-white/[0.04] sticky top-12 z-20">
        <div className="flex items-center gap-3">
          <Link href="/samples" className="p-2 hover:bg-white/5 rounded-lg transition-colors border border-white/5">
            <ChevronLeft className="w-5 h-5 text-text-secondary" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              New Manufacturing Sample Spec
            </h1>
            <p className="text-xs text-text-muted">Initialize high-density technical and structural fabric details.</p>
          </div>
        </div>

        {/* Autosave Status */}
        <div className="flex items-center gap-4">
          {lastAutosaved && (
            <span className="flex items-center gap-1.5 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 font-mono">
              <Clock className="w-3 h-3 animate-pulse" />
              Draft Autosaved {lastAutosaved}
            </span>
          )}
          <button 
            onClick={() => {
              localStorage.removeItem('textileops_sample_draft');
              setFormData({
                name: '', skuType: 'auto', sku: '', clientId: '', projectId: '', type: 'Woven',
                tags: [], priority: 'medium', gsm: '', composition: '', width: '',
                weaveType: 'Plain Weave', finishType: 'None', color: '', pattern: 'Solid', vendorId: '',
                sampleType: 'proto', knitType: '', yarnCount: '', yarnType: '', shrinkageWarp: '',
                shrinkageWeft: '', stretchPercent: '', fabricConstruction: '', dyeLot: '', pantoneRef: '',
                washTreatment: '', supplierBatch: '',
                deadline: '', clientVisible: false,
                internalNotes: '', initialComment: '', sampleCategory: 'Development', buyerStyleCode: '', buyerReference: '', season: '', collection: ''
              });
              setUploadedFiles([]);
              setIsDirty(false);
              addToast('Draft cleared.', 'info');
            }} 
            className="text-xs text-text-muted hover:text-white px-3 py-1.5 rounded transition-all"
          >
            Clear Draft
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Left Column Sticky Stepper */}
        <div className="lg:col-span-1 hidden lg:block">
          <div className="sticky top-32 space-y-1.5 border-l border-white/5 pl-4">
            {[
              { id: 'basic', label: '1. Basic Information' },
              { id: 'technical', label: '2. Technical Details' },
              { id: 'files', label: '3. Visuals & Files' },
              { id: 'workflow', label: '4. Workflow Setup' },
              { id: 'comments', label: '5. Comments' },
            ].map(sec => (
              <button
                key={sec.id}
                onClick={() => scrollToSection(sec.id)}
                className={`w-full text-left py-2 text-xs font-bold transition-all relative block ${
                  activeSection === sec.id 
                    ? 'text-brand-teal pl-2 border-l-2 border-brand-teal -ml-[18px]' 
                    : 'text-text-muted hover:text-white'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Column Form Sections */}
        <div className="lg:col-span-3 space-y-8">
          {/* SECTION 1: Basic Information */}
          <div ref={sectionsRef.basic} className="bg-navy-800 p-8 rounded-2xl border border-white/5 space-y-6">
            <div className="border-b border-white/5 pb-4">
              <h2 className="text-base font-bold text-white uppercase tracking-wider">Section 1 — Basic Information</h2>
              <p className="text-xs text-text-muted">Primary identifier, alignment context, and business details.</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Sample Name *</label>
                <input 
                  required
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleChange}
                  placeholder="" 
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                />
              </div>

              {/* SKU Section */}
              <div className="col-span-2 bg-navy-900/60 p-4 rounded-xl border border-white/5 grid sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">SKU / Sample Code</label>
                  <div className="flex gap-2 bg-navy-800 p-1 rounded-lg border border-white/5 w-fit">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, skuType: 'auto' }))}
                      className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${
                        formData.skuType === 'auto' ? 'bg-brand-teal text-navy-900' : 'text-text-muted hover:text-white'
                      }`}
                    >
                      Auto-Generate
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, skuType: 'manual' }))}
                      className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${
                        formData.skuType === 'manual' ? 'bg-brand-teal text-navy-900' : 'text-text-muted hover:text-white'
                      }`}
                    >
                      Manual Entry
                    </button>
                  </div>
                </div>

                <div>
                  {formData.skuType === 'auto' ? (
                    <div className="p-3 bg-white/[0.02] border border-dashed border-white/10 rounded-lg">
                      <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Preview Code</p>
                      <p className="text-xs font-mono text-brand-teal mt-0.5 font-bold">SAM-[SYSTEM-GENERATED-HASH]</p>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Enter Code / SKU</label>
                      <input 
                        type="text" 
                        name="sku" 
                        value={formData.sku} 
                        onChange={handleChange}
                        placeholder="" 
                        className="w-full bg-navy-850 border border-white/15 rounded-lg py-2 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white font-mono"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Client Context</label>
                <select 
                  name="clientId" 
                  value={formData.clientId} 
                  onChange={handleChange}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white transition-all"
                >
                  <option value="">-- Select Client --</option>
                  {clients?.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Project Assignment</label>
                <select 
                  name="projectId" 
                  value={formData.projectId} 
                  onChange={handleChange}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white transition-all"
                >
                  <option value="">-- Select Project --</option>
                  {projects?.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.client_name})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Fabric Category</label>
                <select 
                  name="type" 
                  value={formData.type} 
                  onChange={handleChange}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white transition-all"
                >
                  <option>Woven</option>
                  <option>Knit</option>
                  <option>Twill</option>
                  <option>Velvet</option>
                  <option>Satin</option>
                  <option>Canvas</option>
                  <option>Jacquard</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Sample Type (Textile Taxonomy)</label>
                <select 
                  name="sampleType" 
                  value={formData.sampleType} 
                  onChange={handleChange}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white transition-all"
                >
                  <option value="proto">🧪 Proto Sample</option>
                  <option value="fit">📐 Fit Sample</option>
                  <option value="pp">🏭 PP Sample</option>
                  <option value="lab_dip">🎨 Lab Dip</option>
                  <option value="strike_off">🖨️ Strike Off</option>
                  <option value="salesman">💼 Salesman Sample</option>
                  <option value="top">✅ TOP Sample</option>
                  <option value="size_set">📏 Size Set</option>
                  <option value="production">🧵 Production Run</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Sample Category</label>
                <select 
                  name="sampleCategory" 
                  value={formData.sampleCategory} 
                  onChange={handleChange}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white transition-all"
                >
                  <option value="Development">Development</option>
                  <option value="Approval Sample">Approval Sample</option>
                  <option value="Lab Dip">Lab Dip</option>
                  <option value="Strike Off">Strike Off</option>
                  <option value="Fit Sample">Fit Sample</option>
                  <option value="Production Sample">Production Sample</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Buyer Style Code</label>
                <input 
                  type="text" 
                  name="buyerStyleCode" 
                  value={formData.buyerStyleCode} 
                  onChange={handleChange}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none transition-all text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Buyer Reference</label>
                <input 
                  type="text" 
                  name="buyerReference" 
                  value={formData.buyerReference} 
                  onChange={handleChange}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none transition-all text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Season</label>
                <input 
                  type="text" 
                  name="season" 
                  value={formData.season} 
                  onChange={handleChange}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none transition-all text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Collection</label>
                <input 
                  type="text" 
                  name="collection" 
                  value={formData.collection} 
                  onChange={handleChange}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none transition-all text-white"
                />
              </div>


              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Operational Priority</label>
                <select 
                  name="priority" 
                  value={formData.priority} 
                  onChange={handleChange}
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none text-white transition-all"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Tags (Press Enter)</label>
                <input 
                  type="text" 
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder=""
                  className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {formData.tags.map(t => (
                    <span key={t} className="bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] font-bold text-text-secondary flex items-center gap-1">
                      {t}
                      <button type="button" onClick={() => handleRemoveTag(t)} className="text-text-muted hover:text-red-400 font-bold ml-0.5">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: Technical & Fabric Specifications */}
          <div ref={sectionsRef.technical} className="bg-navy-800 p-8 rounded-2xl border border-white/5 space-y-8">
            <div className="border-b border-white/5 pb-4">
              <h2 className="text-base font-bold text-white uppercase tracking-wider">Section 2 — Technical Details</h2>
              <p className="text-xs text-text-muted">Primary specifications and technical properties.</p>
            </div>

            {/* Normal / Required Technical Specs */}
            <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Fiber Composition *</label>
                  <input 
                    required
                    type="text" 
                    name="composition" 
                    value={formData.composition} 
                    onChange={handleChange}
                    placeholder="" 
                    className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">GSM (Weight in g/m²) *</label>
                  <input 
                    required
                    type="number" 
                    name="gsm" 
                    value={formData.gsm} 
                    onChange={handleChange}
                    placeholder="" 
                    className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Color Description</label>
                  <input 
                    type="text" 
                    name="color" 
                    value={formData.color} 
                    onChange={handleChange}
                    placeholder="" 
                    className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Pantone Reference</label>
                  <input 
                    type="text" 
                    name="pantoneRef" 
                    value={formData.pantoneRef} 
                    onChange={handleChange}
                    placeholder="" 
                    className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Material Supplier (Vendor)</label>
                  <select 
                    name="vendorId" 
                    value={formData.vendorId} 
                    onChange={handleChange}
                    className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none text-white transition-all"
                  >
                    <option value="">-- Select Supplier --</option>
                    {vendors?.map(v => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Technical Notes</label>
              <textarea 
                name="internalNotes" 
                value={formData.internalNotes} 
                onChange={handleChange}
                rows={3}
                placeholder=""
                className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none transition-all text-white placeholder-white/20 font-sans"
              />
            </div>

            <div className="mt-8 pt-6 border-t border-white/5">
              <button 
                type="button"
                onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                className="flex items-center gap-2 text-brand-teal text-xs font-bold uppercase tracking-widest mb-6 hover:text-white transition-colors"
              >
                {isAdvancedOpen ? '▼ Hide' : '▶ Show'} Advanced Technical Specifications
              </button>
              
              {isAdvancedOpen && (
                <div className="space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
                  {/* Advanced: Construction */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-mono uppercase tracking-widest text-brand-teal font-black border-b border-white/5 pb-1">Construction & Structure</h3>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Weave Type</label>
                        <select 
                          name="weaveType" 
                          value={formData.weaveType} 
                          onChange={handleChange}
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none text-white transition-all"
                        >
                          <option value="">-- None / N/A --</option>
                          <option>Plain Weave</option>
                          <option>Twill</option>
                          <option>Satin</option>
                          <option>Jacquard</option>
                          <option>Dobby</option>
                          <option>Canvas</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Knit Type</label>
                        <select 
                          name="knitType" 
                          value={formData.knitType} 
                          onChange={handleChange}
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none text-white transition-all"
                        >
                          <option value="">-- None / N/A --</option>
                          <option>Jersey</option>
                          <option>Rib</option>
                          <option>Interlock</option>
                          <option>Pique</option>
                          <option>Fleece</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Yarn Count (e.g. 30s/1)</label>
                        <input 
                          type="text" 
                          name="yarnCount" 
                          value={formData.yarnCount} 
                          onChange={handleChange}
                          placeholder="" 
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Yarn Type</label>
                        <select 
                          name="yarnType" 
                          value={formData.yarnType} 
                          onChange={handleChange}
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none text-white transition-all"
                        >
                          <option value="">-- Select --</option>
                          <option>Ring Spun</option>
                          <option>Open End</option>
                          <option>Carded</option>
                          <option>Combed</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Fabric Construction (Ends x Picks)</label>
                        <input 
                          type="text" 
                          name="fabricConstruction" 
                          value={formData.fabricConstruction} 
                          onChange={handleChange}
                          placeholder="" 
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Pattern / Structure</label>
                        <input 
                          type="text" 
                          name="pattern" 
                          value={formData.pattern} 
                          onChange={handleChange}
                          placeholder="" 
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Finish / Finish Type</label>
                        <select 
                          name="finishType" 
                          value={formData.finishType} 
                          onChange={handleChange}
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none text-white transition-all"
                        >
                          <option>None</option>
                          <option>Softened</option>
                          <option>Mercerized</option>
                          <option>Brushed</option>
                          <option>Anti-Shrink</option>
                          <option>Water Repellent</option>
                          <option>Flame Retardant</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Advanced: Color & Dye */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-mono uppercase tracking-widest text-brand-teal font-black border-b border-white/5 pb-1">Color & Dye</h3>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Wash Treatment</label>
                        <input 
                          type="text" 
                          name="washTreatment" 
                          value={formData.washTreatment} 
                          onChange={handleChange}
                          placeholder="" 
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Dye Lot Number</label>
                        <input 
                          type="text" 
                          name="dyeLot" 
                          value={formData.dyeLot} 
                          onChange={handleChange}
                          placeholder="" 
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Advanced: Dimensions */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-mono uppercase tracking-widest text-brand-teal font-black border-b border-white/5 pb-1">Dimensions</h3>
                    <div className="grid sm:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Fabric Width</label>
                        <input 
                          type="text" 
                          name="width" 
                          value={formData.width} 
                          onChange={handleChange}
                          placeholder="" 
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Shrinkage Warp (%)</label>
                        <input 
                          type="number" 
                          step="0.1"
                          name="shrinkageWarp" 
                          value={formData.shrinkageWarp} 
                          onChange={handleChange}
                          placeholder="" 
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Shrinkage Weft (%)</label>
                        <input 
                          type="number" 
                          step="0.1"
                          name="shrinkageWeft" 
                          value={formData.shrinkageWeft} 
                          onChange={handleChange}
                          placeholder="" 
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Stretch Percent (%)</label>
                        <input 
                          type="number" 
                          step="0.1"
                          name="stretchPercent" 
                          value={formData.stretchPercent} 
                          onChange={handleChange}
                          placeholder="" 
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Advanced: Supply Chain */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-mono uppercase tracking-widest text-brand-teal font-black border-b border-white/5 pb-1">Supply Chain</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 font-mono">Supplier Batch Info / Lot ID</label>
                        <input 
                          type="text" 
                          name="supplierBatch" 
                          value={formData.supplierBatch} 
                          onChange={handleChange}
                          placeholder="" 
                          className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-xs focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* SECTION 3: Images & Files */}
          <div ref={sectionsRef.files} className="bg-navy-800 p-8 rounded-2xl border border-white/5 space-y-6">
            <div className="border-b border-white/5 pb-4">
              <h2 className="text-base font-bold text-white uppercase tracking-wider">Section 3 — Images & Files</h2>
              <p className="text-xs text-text-muted">Drag-and-drop visuals, specification sheets, CAD designs, or CSV listings.</p>
            </div>

            {/* Drag & Drop Area */}
            <div 
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById('file-upload')?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer group flex flex-col items-center justify-center ${
                isDragging 
                  ? 'border-brand-teal bg-brand-teal/5 text-brand-teal' 
                  : 'border-white/10 hover:border-brand-teal/50 hover:bg-white/[0.01]'
              }`}
            >
              <input 
                id="file-upload"
                type="file" 
                multiple 
                onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                className="hidden" 
              />
              <Upload className={`w-8 h-8 mx-auto mb-2 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-brand-teal ${
                isDragging && 'text-brand-teal scale-105'
              }`} />
              <p className="text-xs font-bold text-white mb-0.5">Click to browse or drag & drop files here</p>
              <p className="text-[10px] text-text-muted">Supports photos (JPEG, PNG), spec sheet PDFs, CADs, and CSV attachments</p>
            </div>

            {/* Upload Progress Queue */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-3 bg-navy-900/60 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Attached Specifications Queue ({uploadedFiles.length})</p>
                <div className="divide-y divide-white/5 space-y-2">
                  {uploadedFiles.map(file => (
                    <div key={file.id} className="flex items-center justify-between py-2 text-xs gap-4 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {file.type === 'image' ? (
                          <div className="w-8 h-8 rounded bg-navy-800 border border-white/5 overflow-hidden flex-shrink-0">
                            <img src={file.url} alt="" className="w-full h-full object-cover" />
                          </div>
                        ) : file.type === 'csv' ? (
                          <div className="w-8 h-8 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                            <FileSpreadsheet className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded bg-brand-teal/10 border border-brand-teal/20 text-brand-teal flex items-center justify-center flex-shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-bold truncate text-[11px] leading-tight text-white">{file.name}</p>
                          <p className="text-[9px] text-text-muted mt-0.5 leading-none">{file.size}</p>
                          {file.progress < 100 && (
                            <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden mt-1.5">
                              <div className="bg-brand-teal h-full transition-all duration-300" style={{ width: `${file.progress}%` }} />
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-mono text-text-muted font-bold">
                          {file.progress < 100 ? `${file.progress}%` : 'Uploaded'}
                        </span>
                        <button 
                          type="button"
                          onClick={() => handleRemoveFile(file.id)}
                          className="p-1 hover:bg-red-500/10 rounded text-text-muted hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* SECTION 4: Workflow Setup */}
          <div ref={sectionsRef.workflow} className="bg-navy-800 p-8 rounded-2xl border border-white/5 space-y-6">
            <div className="border-b border-white/5 pb-4">
              <h2 className="text-base font-bold text-white uppercase tracking-wider">Section 4 — Workflow Setup</h2>
              <p className="text-xs text-text-muted">Accountability, approvals, schedule management, and internal team documentation.</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              

              

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Target Deadline</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input 
                    type="date" 
                    name="deadline" 
                    value={formData.deadline} 
                    onChange={handleChange}
                    className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 pl-10 pr-3 text-sm focus:border-brand-teal outline-none text-white transition-all"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 bg-navy-900/60 p-4 rounded-xl border border-white/5 select-none">
                <input 
                  type="checkbox" 
                  id="clientVisible" 
                  name="clientVisible" 
                  checked={formData.clientVisible} 
                  onChange={handleChange}
                  className="w-4 h-4 border border-white/20 bg-navy-800 rounded checked:bg-brand-teal outline-none cursor-pointer"
                />
                <div>
                  <label htmlFor="clientVisible" className="block text-xs font-bold text-white cursor-pointer mb-0.5">Client Visible</label>
                  <p className="text-[10px] text-text-muted leading-none">Toggle visibility of this sample sheet inside the Client Portal.</p>
                </div>
              </div>

              </div>
          </div>

          {/* SECTION 5: Initial Comments */}
          <div ref={sectionsRef.comments} className="bg-navy-800 p-8 rounded-2xl border border-white/5 space-y-6">
            <div className="border-b border-white/5 pb-4">
              <h2 className="text-base font-bold text-white uppercase tracking-wider">Section 5 — Initial Comments</h2>
              <p className="text-xs text-text-muted">Optional starting remarks or timeline launch comment.</p>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Launch Comment</label>
              <input 
                type="text" 
                name="initialComment" 
                value={formData.initialComment} 
                onChange={handleChange}
                placeholder="" 
                className="w-full bg-navy-900 border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:border-brand-teal outline-none transition-all text-white placeholder-white/20"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Actions Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-35 bg-navy-950/90 backdrop-blur-md border-t border-white/[0.04] py-4">
        <div className="max-w-[1280px] mx-auto px-6 flex justify-between items-center">
          <button 
            type="button" 
            onClick={() => {
              if (isDirty) {
                if (window.confirm("You have unsaved changes. Cancel and lose all progress?")) {
                  localStorage.removeItem('textileops_sample_draft');
                  router.push('/samples');
                }
              } else {
                router.push('/samples');
              }
            }}
            className="px-5 py-2.5 border border-white/10 rounded-lg text-xs font-bold text-text-secondary hover:text-white hover:bg-white/5 transition-all"
          >
            Cancel
          </button>

          <div className="flex gap-2">
            <button 
              type="button"
              onClick={() => handleSubmit('draft')}
              className="px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold text-white transition-all flex items-center gap-2 border border-white/5"
            >
              <Save className="w-4 h-4 text-text-secondary" />
              Save Draft
            </button>

            <button 
              type="button"
              onClick={() => handleSubmit('internal_review')}
              className="px-5 py-2.5 bg-brand-teal/20 hover:bg-brand-teal/30 text-brand-teal rounded-lg text-xs font-bold transition-all flex items-center gap-2 border border-brand-teal/20"
            >
              <Send className="w-4 h-4" />
              Create & Submit for Approval
            </button>

            <button 
              type="button"
              onClick={() => handleSubmit('draft')}
              className="px-6 py-2.5 bg-brand-teal text-navy-900 hover:bg-brand-teal-hover rounded-lg text-xs font-black transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Create Sample
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
