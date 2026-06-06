"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { FileText, Download, Calendar, HardDrive, UploadCloud, Loader2, AlertCircle, FileUp, CheckCircle } from 'lucide-react';
import { documentsService } from '@/services/documents';
import { useToast } from '@/hooks/use-toast';

export default function VendorDocumentsPage() {
  const { data: session } = useSession();
  const { addToast } = useToast();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = async () => {
    try {
      const res = await fetch('/api/documents?status=ACTIVE');
      if (res.ok) {
        const data = await res.json();
        setDocuments(data);
      } else {
        addToast('Failed to load shared documents.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred loading documents.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.vendorId) {
      fetchDocuments();
    }
  }, [session]);

  const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  const handleDownload = async (docId: string, filename: string) => {
    try {
      addToast('Generating secure download link...', 'info');
      const downloadData = await documentsService.getDownloadUrl(docId);
      
      // Trigger browser download using the temporary signed URL
      const link = window.document.createElement('a');
      link.href = downloadData.url;
      link.download = filename;
      link.target = '_blank';
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
      
      addToast('Download started successfully.', 'success');
    } catch (error: any) {
      addToast(error.message || 'Failed to download file.', 'error');
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Enforce max file size: 20MB
    const MAX_SIZE = 20 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      addToast('File is too large. Maximum allowed size is 20MB.', 'error');
      return;
    }

    setUploading(true);
    setUploadProgress('Requesting upload authorization...');
    setErrorMsg('');

    try {
      const vendorId = session?.user?.vendorId;
      if (!vendorId) throw new Error('Supplier profile is not configured on your user.');

      setUploadProgress('Uploading file to secure cloud...');
      await documentsService.upload(file, {
        vendorId,
        visibility: 'VENDOR_VISIBLE',
        type: 'VENDOR_DOCUMENT'
      });

      addToast('File uploaded successfully.', 'success');
      setUploadProgress('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      fetchDocuments();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to upload document.');
      addToast('Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const [errorMsg, setErrorMsg] = useState('');

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-brand-teal" />
          Technical Specs & Document Center
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Access shared fabric tech packs, spec sheets, and upload your compliance or inspection files.
        </p>
      </div>

      {/* Main Grid layout */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Documents Table - Span 2 */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6">
            <h3 className="font-bold text-sm text-slate-300 mb-6">Shared File Registry</h3>

            {loading ? (
              <div className="py-12 flex justify-center items-center">
                <Loader2 className="w-8 h-8 text-brand-teal animate-spin" />
              </div>
            ) : documents.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-white/5 rounded-xl">
                <AlertCircle className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No files are currently shared with your account.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.02] text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-white/5">
                    <tr>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Size</th>
                      <th className="py-3 px-4">Date Shared</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {documents.map((doc) => (
                      <tr key={doc.id} className="hover:bg-white/[0.01] transition-colors">
                        <td className="py-4 px-4 font-bold text-white max-w-xs truncate flex items-center gap-2">
                          <FileText className="w-4 h-4 text-brand-teal shrink-0" />
                          <span className="truncate">{doc.name}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="px-2 py-0.5 bg-brand-teal/10 border border-brand-teal/20 text-[9px] font-bold text-brand-teal rounded">
                            {doc.type.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-400 text-xs">
                          {formatBytes(doc.sizeBytes)}
                        </td>
                        <td className="py-4 px-4 text-slate-400 text-xs">
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => handleDownload(doc.id, doc.name)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-teal hover:underline cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Upload Form - Span 1 */}
        <div className="space-y-6">
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6 space-y-6">
            <h3 className="font-bold text-sm text-slate-300 flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-brand-teal" />
              Upload Files
            </h3>
            
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload compliance records, test lab certifications, packaging specifications, or production updates. Uploaded files will be shared with the operations team immediately.
            </p>

            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {uploading ? (
              <div className="border-2 border-dashed border-brand-teal/30 bg-brand-teal/[0.02] rounded-xl p-8 text-center space-y-4">
                <Loader2 className="w-8 h-8 text-brand-teal animate-spin mx-auto" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-white">Uploading File...</p>
                  <p className="text-[10px] text-slate-400">{uploadProgress}</p>
                </div>
              </div>
            ) : (
              <label className="border-2 border-dashed border-white/10 hover:border-brand-teal/40 bg-white/[0.01] hover:bg-brand-teal/[0.02] rounded-xl p-8 text-center flex flex-col items-center justify-center gap-3 cursor-pointer group transition-all">
                <FileUp className="w-8 h-8 text-slate-500 group-hover:text-brand-teal transition-colors" />
                <div>
                  <p className="text-xs font-bold text-slate-300 group-hover:text-white">Click to upload file</p>
                  <p className="text-[10px] text-slate-500 mt-1">Maximum file size: 20MB</p>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleUpload}
                  className="hidden"
                  accept=".pdf,.png,.jpg,.jpeg,.zip,.docx,.xlsx"
                />
              </label>
            )}

            <div className="bg-navy-900/40 p-4 rounded-xl border border-white/5 space-y-3">
              <h4 className="text-xs font-bold text-slate-400">Accepted Formats</h4>
              <ul className="text-[10px] text-slate-500 space-y-1.5 list-disc list-inside">
                <li>PDF Spec Sheets / Invoices</li>
                <li>ZIP Archives / Tech Packages</li>
                <li>PNG / JPG Fabric Images</li>
                <li>Word / Excel compliance templates</li>
              </ul>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
