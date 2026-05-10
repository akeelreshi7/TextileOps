"use client";

import React from 'react';
import {
  FileText,
  Download,
  Search,
  Filter,
  Eye,
  File,
  Image as ImageIcon,
  Calendar,
  User,
  Layers,
  MoreHorizontal
} from 'lucide-react';
import type { DocumentFile } from '@/types';
import { generateSpecSheetPDF } from '@/lib/pdf';

const mockDocuments: DocumentFile[] = [
  { id: 'DOC-001', name: 'Linen Blend SL-240 — Spec Sheet v2.0', type: 'spec_sheet', size: '2.4 MB', sample_id: 'SAM-001', sample_name: 'Linen Blend SL-240', generated_at: 'Oct 28, 2024', generated_by: 'Marcus Chen', version: 2 },
  { id: 'DOC-002', name: 'Organic Cotton Twill — Technical Data', type: 'spec_sheet', size: '1.8 MB', sample_id: 'SAM-002', sample_name: 'Organic Cotton Twill', generated_at: 'Oct 27, 2024', generated_by: 'Anders Holm', version: 3 },
  { id: 'DOC-003', name: 'REQ-101 Approval Summary — Zara Home', type: 'approval_summary', size: '3.1 MB', generated_at: 'Oct 26, 2024', generated_by: 'Sarah Jenkins', version: 1 },
  { id: 'DOC-004', name: 'Velvet Soft-Touch — Revision Report', type: 'revision_report', size: '1.2 MB', sample_id: 'SAM-004', sample_name: 'Velvet Soft-Touch', generated_at: 'Oct 24, 2024', generated_by: 'Marcus Chen', version: 1 },
  { id: 'DOC-005', name: 'Silk Satin Prime — Spec Sheet v1.0', type: 'spec_sheet', size: '2.0 MB', sample_id: 'SAM-006', sample_name: 'Silk Satin Prime', project_id: 'PRJ-004', project_name: 'Silk Table Linens', generated_at: 'Oct 22, 2024', generated_by: 'Elena Rodriguez', version: 1 },
  { id: 'DOC-006', name: 'Holiday Velvet Collection — Project Brief', type: 'other', size: '4.5 MB', project_id: 'PRJ-003', project_name: 'Holiday Velvet Collection', generated_at: 'Oct 15, 2024', generated_by: 'Marcus Chen', version: 1 },
];

const typeIcons: Record<string, { icon: React.ElementType; color: string }> = {
  spec_sheet: { icon: FileText, color: 'text-brand-teal' },
  approval_summary: { icon: File, color: 'text-blue-400' },
  revision_report: { icon: FileText, color: 'text-amber-400' },
  image: { icon: ImageIcon, color: 'text-purple-400' },
  other: { icon: File, color: 'text-text-muted' },
};

import { useToast } from '@/hooks/use-toast';

export default function DocumentsPage() {
  const [filter, setFilter] = React.useState('all');
  const [isGenerating, setIsGenerating] = React.useState(false);
  const { addToast } = useToast();

  const handleGenerateGeneralPDF = async () => {
    setIsGenerating(true);
    try {
      // For the general documents page, we'll generate a summary report 
      // or a spec sheet for the most recent sample as a demonstration.
      const pdfBuffer = generateSpecSheetPDF({
        sampleName: 'Batch Specification Summary',
        type: 'Report',
        composition: 'Multiple',
        color: 'Mixed',
        gsm: 0,
        width: 'Various',
        finish: 'Various',
        vendorName: 'TextileOps System',
        date: new Date().toLocaleDateString(),
      });

      const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Document_Export_${new Date().getTime()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast('Batch report generated.', 'success');
    } catch (error) {
      console.error('PDF Generation failed:', error);
      addToast('Failed to generate PDF.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (doc: DocumentFile) => {
    try {
      // Use the generic PDF generator with the document's specific name
      const pdfBuffer = generateSpecSheetPDF({
        sampleName: doc.name,
        type: doc.type.replace('_', ' ').toUpperCase(),
        composition: 'See technical specs',
        color: 'N/A',
        gsm: 0,
        width: 'Standard',
        finish: 'Standard',
        vendorName: doc.generated_by,
        date: doc.generated_at,
      });

      const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${doc.name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast(`${doc.name} downloaded.`, 'success');
    } catch (error) {
      console.error('Download failed:', error);
      addToast('Failed to download document.', 'error');
    }
  };

  const handleView = (doc: DocumentFile) => {
    try {
      const pdfBuffer = generateSpecSheetPDF({
        sampleName: doc.name,
        type: doc.type.replace('_', ' ').toUpperCase(),
        composition: 'See technical specs',
        color: 'N/A',
        gsm: 0,
        width: 'Standard',
        finish: 'Standard',
        vendorName: doc.generated_by,
        date: doc.generated_at,
      });

      const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      addToast(`Opening ${doc.name}...`, 'info');
    } catch (error) {
      console.error('View failed:', error);
      addToast('Failed to open document.', 'error');
    }
  };

  const filtered = filter === 'all'
    ? mockDocuments
    : mockDocuments.filter(d => d.type === filter);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Documents</h1>
          <p className="text-text-muted">Generated spec sheets, reports, and project files.</p>
        </div>
        <button 
          onClick={handleGenerateGeneralPDF}
          disabled={isGenerating}
          className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all disabled:opacity-50"
        >
          <FileText className="w-5 h-5" />
          {isGenerating ? 'Generating...' : 'Generate PDF'}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-navy-800 p-4 rounded-2xl border border-white/5">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input placeholder="Search documents..." className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none" />
        </div>
        <div className="flex gap-2">
          {[
            { key: 'all', label: 'All' },
            { key: 'spec_sheet', label: 'Spec Sheets' },
            { key: 'approval_summary', label: 'Approvals' },
            { key: 'revision_report', label: 'Revisions' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === f.key ? 'bg-brand-teal text-navy-900' : 'bg-navy-900 text-text-muted hover:text-white border border-white/10'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-navy-800 rounded-2xl border border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.02] border-b border-white/5">
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">Document</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">Type</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">Linked To</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">Generated</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">Size</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map((doc) => {
              const tConfig = typeIcons[doc.type] || typeIcons.other;
              const TIcon = tConfig.icon;
              return (
                <tr key={doc.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className={`p-2.5 rounded-xl bg-white/5 ${tConfig.color}`}>
                        <TIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-sm">{doc.name}</p>
                        <p className="text-xs text-text-muted">v{doc.version} • by {doc.generated_by}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs font-bold text-text-muted uppercase tracking-widest">
                      {doc.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    {doc.sample_name && (
                      <div className="flex items-center gap-1.5 text-xs text-text-muted">
                        <Layers className="w-3 h-3" />
                        {doc.sample_name}
                      </div>
                    )}
                    {doc.project_name && (
                      <div className="flex items-center gap-1.5 text-xs text-text-muted mt-1">
                        <File className="w-3 h-3" />
                        {doc.project_name}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-5 text-sm text-text-muted">{doc.generated_at}</td>
                  <td className="px-6 py-5 text-sm text-text-muted">{doc.size}</td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleView(doc)}
                        className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all"
                      >
                        <Eye className="w-4 h-4 text-text-secondary" />
                      </button>
                      <button 
                        onClick={() => handleDownload(doc)}
                        className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all"
                      >
                        <Download className="w-4 h-4 text-text-secondary" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
