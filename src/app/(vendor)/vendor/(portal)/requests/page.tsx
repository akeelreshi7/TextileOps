"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { FileCheck, Clock, CheckCircle2, AlertCircle, Loader2, UploadCloud, MessageSquare, Send, ChevronRight, FileText, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createVendorComment } from '@/app/actions/vendors';
import { documentsService } from '@/services/documents';

export default function VendorRequestsPage() {
  const { data: session } = useSession();
  const { addToast } = useToast();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  
  // Form states
  const [responseNotes, setResponseNotes] = useState('');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitProgress, setSubmitProgress] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchRequests = async () => {
    try {
      const res = await fetch('/api/tasks');
      if (res.ok) {
        const data = await res.json();
        if (session?.user?.vendorId) {
          // Filter tasks of type QA, APPROVAL, or DOCUMENTATION assigned to this vendor
          const filtered = data.filter((t: any) => 
            t.vendorId === session.user.vendorId && 
            t.status !== 'COMPLETED' && 
            t.status !== 'ARCHIVED' &&
            (t.type === 'QA' || t.type === 'APPROVAL' || t.type === 'DOCUMENTATION')
          );
          setRequests(filtered);
        } else {
          setRequests([]);
        }
      }
    } catch (err) {
      console.error(err);
      addToast('Failed to load pending requests.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.vendorId) {
      fetchRequests();
    }
  }, [session]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_SIZE = 20 * 1024 * 1024; // 20MB
    if (file.size > MAX_SIZE) {
      addToast('File too large. Maximum size is 20MB.', 'error');
      return;
    }
    setEvidenceFile(file);
  };

  const handleCloseDetails = () => {
    setSelectedRequest(null);
    setResponseNotes('');
    setEvidenceFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmitResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;
    if (!responseNotes.trim() && !evidenceFile) {
      addToast('Please provide a comment or upload a file as response.', 'error');
      return;
    }

    setSubmitting(true);
    setSubmitProgress('Initiating response submission...');

    try {
      const vendorId = session?.user?.vendorId;
      const companyId = session?.user?.companyId;
      if (!vendorId || !companyId) throw new Error('Supplier context missing.');

      let fileUploadedRecord = null;

      // 1. Upload evidence file if selected
      if (evidenceFile) {
        setSubmitProgress('Uploading verification file...');
        fileUploadedRecord = await documentsService.upload(evidenceFile, {
          vendorId,
          visibility: 'VENDOR_VISIBLE',
          sampleId: selectedRequest.sampleId || undefined,
          type: selectedRequest.type === 'QA' ? 'QA_REPORT' : 'VENDOR_DOCUMENT'
        });
      }

      // 2. Format comment content
      setSubmitProgress('Posting response notes...');
      let commentContent = `Response to [${selectedRequest.type} Request] "${selectedRequest.title}":\n${responseNotes.trim()}`;
      if (fileUploadedRecord) {
        commentContent += `\n\n[Attached Verification Document: ${fileUploadedRecord.name}]`;
      }

      // 3. Save the response as a shared coordinator comment
      await createVendorComment(vendorId, commentContent, false);

      // 4. Update the task status to COMPLETED
      setSubmitProgress('Completing information request...');
      const patchRes = await fetch(`/api/tasks/${selectedRequest.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'COMPLETED' })
      });

      if (!patchRes.ok) throw new Error('Failed to resolve request status.');

      addToast('Response submitted successfully. Request resolved.', 'success');
      handleCloseDetails();
      fetchRequests();
    } catch (err: any) {
      console.error(err);
      addToast(err.message || 'An error occurred while submitting your response.', 'error');
    } finally {
      setSubmitting(false);
      setSubmitProgress('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-brand-teal" />
          Pending Quality & Approval Requests
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Review information, documentation, and QA audit requests sent by coordinators.
        </p>
      </div>

      {loading ? (
        <div className="bg-navy-800 rounded-2xl border border-white/5 p-12 flex justify-center items-center">
          <Loader2 className="w-8 h-8 text-brand-teal animate-spin" />
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-navy-800 rounded-2xl border border-white/5 p-12 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-white">All Requests Answered</h3>
          <p className="text-slate-500 text-xs mt-1">There are no outstanding QA audits or approval requests.</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Requests List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-navy-800 border border-white/5 rounded-2xl p-6">
              <h3 className="font-bold text-sm text-slate-300 mb-4">Outstanding Coordinator Requests</h3>
              <div className="space-y-3">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    onClick={() => setSelectedRequest(req)}
                    className={`p-4 border rounded-xl cursor-pointer transition-all flex justify-between items-start ${
                      selectedRequest?.id === req.id 
                        ? 'bg-brand-teal/[0.04] border-brand-teal'
                        : 'bg-white/[0.01] border-white/5 hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0 pr-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase bg-brand-teal/10 text-brand-teal">
                          {req.type}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                          req.priority === 'URGENT' || req.priority === 'HIGH' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-500/10 text-slate-400'
                        }`}>
                          {req.priority}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white truncate">{req.title}</h4>
                      <p className="text-xs text-slate-400 line-clamp-1">{req.description || 'No description provided.'}</p>
                      <div className="flex items-center gap-4 text-[10px] text-slate-500">
                        {req.dueDate && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-600" />
                            Due: {new Date(req.dueDate).toLocaleDateString()}
                          </span>
                        )}
                        {req.sample && <span>Fabric: {req.sample.name}</span>}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Details & Response Panel */}
          <div className="bg-navy-800 border border-white/5 rounded-2xl p-6">
            {selectedRequest ? (
              <div className="space-y-6">
                <div className="flex justify-between items-start border-b border-white/5 pb-4">
                  <div>
                    <span className="px-2 py-0.5 bg-brand-teal/10 text-brand-teal text-[9px] font-black uppercase rounded">
                      {selectedRequest.type} Request
                    </span>
                    <h3 className="font-bold text-base text-white mt-1">{selectedRequest.title}</h3>
                  </div>
                  <button onClick={handleCloseDetails} className="text-slate-500 hover:text-white transition-colors cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  {selectedRequest.description && (
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Instructions</span>
                      <p className="text-xs text-slate-300 leading-relaxed font-light">{selectedRequest.description}</p>
                    </div>
                  )}

                  {selectedRequest.sample && (
                    <div className="p-3 bg-navy-900/40 rounded-xl border border-white/5 flex items-center gap-3">
                      <FileText className="w-5 h-5 text-brand-teal shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[9px] uppercase font-bold text-slate-500">Linked Fabric</p>
                        <p className="text-xs font-bold text-white truncate">{selectedRequest.sample.name}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmitResponse} className="space-y-4 pt-4 border-t border-white/5">
                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Response Comment
                    </label>
                    <textarea
                      value={responseNotes}
                      onChange={(e) => setResponseNotes(e.target.value)}
                      placeholder="Input fabric specifications, test results, or feedback..."
                      required={!evidenceFile}
                      disabled={submitting}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl p-3 text-xs outline-none focus:border-brand-teal min-h-[100px] text-white resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Attach Evidence (Optional)
                    </label>
                    {evidenceFile ? (
                      <div className="p-3 bg-brand-teal/5 border border-brand-teal/20 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="w-4 h-4 text-brand-teal shrink-0" />
                          <span className="text-xs text-brand-teal truncate font-bold">{evidenceFile.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEvidenceFile(null)}
                          className="text-slate-500 hover:text-rose-400 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="border border-dashed border-white/10 hover:border-brand-teal/30 bg-white/[0.01] hover:bg-brand-teal/[0.02] p-4 rounded-xl text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition-all">
                        <UploadCloud className="w-6 h-6 text-slate-500 hover:text-brand-teal" />
                        <span className="text-[10px] text-slate-400">Click to upload report / sheet (Max 20MB)</span>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          className="hidden"
                          accept=".pdf,.png,.jpg,.jpeg,.zip,.docx,.xlsx"
                        />
                      </label>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || (!responseNotes.trim() && !evidenceFile)}
                    className="w-full py-3 bg-brand-teal hover:bg-brand-teal/90 text-navy-950 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {submitProgress}
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Submit Response
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center py-16">
                <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 text-xs">Select a request from the list to view instructions and submit evidence.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
