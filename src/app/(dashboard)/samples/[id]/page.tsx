"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { samplesService } from '@/services/samples';
import { 
  History, 
  Layers, 
  MessageSquare, 
  MoreVertical, 
  Share2, 
  Download,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  Info,
  Tag as TagIcon,
  Image as ImageIcon,
  Users,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { generateSpecSheetPDF } from '@/lib/pdf';

import { useToast } from '@/hooks/use-toast';

export default function SampleDetailPage() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = React.useState('Specifications');
  const [isExporting, setIsExporting] = React.useState(false);
  const { addToast } = useToast();
  
  const { data: sample, isLoading } = useQuery({
    queryKey: ['sample', id],
    queryFn: () => samplesService.getById(id as string),
  });

  const handleExportPDF = async () => {
    if (!sample) return;
    
    setIsExporting(true);
    try {
      const pdfBuffer = generateSpecSheetPDF({
        sampleName: sample.name,
        type: sample.type,
        composition: sample.composition,
        color: sample.color,
        gsm: sample.gsm,
        width: sample.width || 'N/A',
        finish: sample.finish || 'Standard',
        vendorName: 'Global Textiles Inc.', // Placeholder until vendor relation is fully implemented
        date: new Date().toLocaleDateString(),
      });

      const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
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

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center gap-4">
          <Skeleton className="w-10 h-10 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="w-48 h-8" />
            <Skeleton className="w-32 h-4" />
          </div>
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-[500px] rounded-3xl" />
          <Skeleton className="h-[500px] rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!sample) return <div>Sample not found</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <Link href="/samples" className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold tracking-tight">{sample.name}</h1>
              <span className="px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-xs font-bold uppercase">
                {sample.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-text-muted flex items-center gap-2 text-sm">
              <TagIcon className="w-4 h-4" />
              {sample.type} • ID: {sample.id.slice(0, 8)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all">
            <Share2 className="w-5 h-5 text-text-secondary" />
          </button>
          <button 
            onClick={handleExportPDF}
            disabled={isExporting}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all disabled:opacity-50"
          >
            {isExporting ? <Clock className="w-5 h-5 animate-spin text-brand-teal" /> : <Download className="w-5 h-5 text-text-secondary" />}
          </button>
          <button className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-bold hover:bg-brand-teal-hover transition-all flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            Submit for Approval
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Visuals & Versions */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main Image Gallery Placeholder */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 overflow-hidden group relative aspect-[4/3] flex items-center justify-center">
            {sample.images && sample.images.length > 0 ? (
               <img src={sample.images[0]} alt={sample.name} className="w-full h-full object-cover" />
            ) : (
              <div className="text-center">
                <ImageIcon className="w-16 h-16 text-white/10 mx-auto mb-4" />
                <p className="text-text-muted">No images uploaded</p>
              </div>
            )}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              <div className="w-2 h-2 bg-brand-teal rounded-full" />
              <div className="w-2 h-2 bg-white/20 rounded-full" />
              <div className="w-2 h-2 bg-white/20 rounded-full" />
            </div>
          </div>

          {/* Tabs: Specifications, Revisions, Internal Notes */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 overflow-hidden">
            <div className="flex border-b border-white/5">
              {['Specifications', 'Revisions', 'Internal Notes'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-8 py-6 text-sm font-bold transition-all relative ${activeTab === tab ? 'text-brand-teal' : 'text-text-muted hover:text-white'}`}
                >
                  {tab}
                  {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-teal" />}
                </button>
              ))}
            </div>
            <div className="p-8">
              {activeTab === 'Specifications' && (
                <div className="grid sm:grid-cols-2 gap-x-12 gap-y-8 animate-in fade-in duration-300">
                  <div>
                    <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4">Fabric Details</h4>
                    <div className="space-y-4">
                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-text-secondary text-sm">Composition</span>
                        <span className="font-medium text-sm">{sample.composition}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-text-secondary text-sm">GSM (Weight)</span>
                        <span className="font-medium text-sm">{sample.gsm} g/m²</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-text-secondary text-sm">Colorway</span>
                        <span className="font-medium text-sm">{sample.color}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-text-secondary text-sm">Finish</span>
                        <span className="font-medium text-sm">{sample.finish || 'Standard'}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4">Production Info</h4>
                    <div className="space-y-4">
                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-text-secondary text-sm">Vendor</span>
                        <span className="text-brand-teal font-medium text-sm hover:underline cursor-pointer">Global Textiles Inc.</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-text-secondary text-sm">Lead Time</span>
                        <span className="font-medium text-sm">4-6 weeks</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-text-secondary text-sm">MOQ</span>
                        <span className="font-medium text-sm">500 meters</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Revisions' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  {[
                    { version: 'v2.0', date: 'Oct 28, 2024', user: 'Marcus Chen', note: 'Adjusted GSM to 240 as per initial feedback.', status: 'current' },
                    { version: 'v1.1', date: 'Oct 25, 2024', user: 'Sarah Jenkins', note: 'Color correction for Natural Beige sample.', status: 'archived' },
                    { version: 'v1.0', date: 'Oct 24, 2024', user: 'Sarah Jenkins', note: 'Initial upload and specification creation.', status: 'archived' },
                  ].map((rev, i) => (
                    <div key={i} className={`p-6 rounded-2xl border ${rev.status === 'current' ? 'bg-brand-teal/5 border-brand-teal/20' : 'bg-white/[0.01] border-white/5'} flex justify-between items-center group hover:border-white/10 transition-all`}>
                      <div className="flex gap-6 items-center">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm ${rev.status === 'current' ? 'bg-brand-teal text-navy-900' : 'bg-navy-900 text-text-muted'}`}>
                          {rev.version}
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h5 className="font-bold text-white">{rev.note}</h5>
                            {rev.status === 'current' && <span className="text-[10px] font-black text-brand-teal uppercase tracking-widest">Active</span>}
                          </div>
                          <p className="text-xs text-text-muted flex items-center gap-2">
                            <Users className="w-3.5 h-3.5" />
                            {rev.user} • {rev.date}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold transition-all">Compare</button>
                        {rev.status !== 'current' && <button className="px-4 py-2 bg-brand-teal/10 hover:bg-brand-teal/20 text-brand-teal rounded-lg text-xs font-bold transition-all">Restore</button>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'Internal Notes' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="p-8 bg-amber-400/5 rounded-2xl border border-amber-400/10 text-center">
                    <Info className="w-10 h-10 text-amber-400 mx-auto mb-4" />
                    <h5 className="font-bold text-white mb-2">Internal-Only Documentation</h5>
                    <p className="text-sm text-text-muted max-w-md mx-auto">This section is for team collaboration and technical notes that are never visible to clients. Use this to track vendor issues or QA concerns.</p>
                  </div>
                  <div className="bg-navy-900/50 p-6 rounded-2xl border border-white/5">
                    <p className="text-sm text-text-secondary leading-relaxed italic italic">"Confirmed with the weaving department that we can handle up to 260 GSM without changing the loom settings."</p>
                    <div className="mt-4 flex items-center gap-2 text-xs text-text-muted">
                      <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center font-bold">M</div>
                      Marcus Chen • Oct 27
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Workflow & Collaboration */}
        <div className="space-y-8">
          {/* Approval Workflow Widget */}
          <div className="bg-navy-800 p-8 rounded-3xl border border-white/5">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Layers className="w-5 h-5 text-brand-teal" />
              Workflow Status
            </h3>
            <div className="space-y-6 relative">
              <div className="absolute left-4 top-2 bottom-2 w-px bg-white/5" />
              {[
                { label: 'Sample Created', status: 'completed', date: 'Oct 24' },
                { label: 'Internal Review', status: 'current', date: 'In Progress' },
                { label: 'Client Feedback', status: 'pending', date: '--' },
                { label: 'Final Approval', status: 'pending', date: '--' },
              ].map((step, i) => (
                <div key={i} className="flex gap-6 relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    step.status === 'completed' ? 'bg-brand-teal text-navy-900' : 
                    step.status === 'current' ? 'bg-white/10 text-brand-teal ring-4 ring-brand-teal/10' : 
                    'bg-navy-900 text-text-muted border border-white/10'
                  }`}>
                    {step.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : (i + 1)}
                  </div>
                  <div>
                    <p className={`text-sm font-bold ${step.status === 'pending' ? 'text-text-muted' : 'text-white'}`}>
                      {step.label}
                    </p>
                    <p className="text-xs text-text-muted">{step.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Internal Comments Thread */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 flex flex-col h-[400px]">
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-brand-teal" />
                Internal Thread
              </h3>
              <span className="text-[10px] bg-amber-400/10 text-amber-400 px-2 py-0.5 rounded-full font-bold">INTERNAL ONLY</span>
            </div>
            <div className="flex-1 p-6 space-y-4 overflow-y-auto">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-teal/20 flex items-center justify-center text-brand-teal text-xs font-bold">SJ</div>
                <div className="bg-white/5 p-3 rounded-2xl rounded-tl-none">
                  <p className="text-xs font-bold mb-1">Sarah Jenkins <span className="text-[10px] text-text-muted font-normal ml-2">2h ago</span></p>
                  <p className="text-sm text-text-secondary">The GSM feels slightly lower than the spec. Let's re-verify before sending to client.</p>
                </div>
              </div>
            </div>
            <div className="p-4 bg-navy-900/50">
              <div className="relative">
                <input 
                  placeholder="Type an internal note..." 
                  className="w-full bg-navy-800 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm focus:border-brand-teal outline-none transition-all"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-brand-teal hover:bg-brand-teal/10 rounded-lg">
                  <ChevronLeft className="w-5 h-5 rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
