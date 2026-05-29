"use client";

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function VendorUploadsPage() {
  const { data: session } = useSession();
  const { addToast } = useToast();
  const router = useRouter();

  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState('VENDOR_DOCUMENT');
  const [sampleId, setSampleId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) return;
    setIsSubmitting(true);
    setSuccess(false);

    try {
      const payload = {
        name: docName,
        type: docType,
        visibility: 'VENDOR_VISIBLE',
        sampleId: sampleId || undefined,
        projectId: projectId || undefined,
        vendorId: session?.user?.vendorId || undefined,
        mimeType: 'application/pdf',
        sizeBytes: 150 * 1024 // Mock 150KB
      };

      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        addToast('Document registered successfully.', 'success');
        setSuccess(true);
        setDocName('');
        setSampleId('');
        setProjectId('');
        router.refresh();
      } else {
        addToast('Failed to register document.', 'error');
      }
    } catch (err) {
      addToast('An error occurred during submission.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <UploadCloud className="w-5 h-5 text-orange-400" />
          Controlled Uploads Manager
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Upload and submit production logs, test certificates, and cargo shipping files
        </p>
      </div>

      <div className="bg-navy-800 border border-white/5 rounded-2xl p-6">
        {success && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3 animate-fade-in">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            Document registered and attached successfully to current workflow.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
              Document Display Name
            </label>
            <input
              type="text"
              required
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              placeholder="e.g. Batch 490 Dye Lot Test Certificate"
              className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-orange-400 outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                Document Classification
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-3 text-sm focus:border-orange-400 outline-none text-white font-medium h-12"
              >
                <option value="VENDOR_DOCUMENT">Vendor Document</option>
                <option value="QA_REPORT">QA Lab Report</option>
                <option value="SHIPPING">Shipping Manifest</option>
                <option value="COMPLIANCE">Compliance Certificate</option>
                <option value="OTHER">Other Spec Document</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                Visibility Layer
              </label>
              <div className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm text-orange-400 font-bold flex items-center gap-2 h-12">
                <FileText className="w-4 h-4" />
                Vendor Portal Visible
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 my-6 pt-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-orange-400 mb-4">
              Link to Production Context (Optional)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Sample ID
                </label>
                <input
                  type="text"
                  value={sampleId}
                  onChange={(e) => setSampleId(e.target.value)}
                  placeholder="e.g. cl01xyz"
                  className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-orange-400 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Project ID
                </label>
                <input
                  type="text"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  placeholder="e.g. cl02abc"
                  className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-orange-400 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-orange-500 hover:bg-orange-600 text-navy-950 py-4 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-4 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Registering document...
              </>
            ) : (
              <>
                <UploadCloud className="w-5 h-5" />
                Register Document
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
