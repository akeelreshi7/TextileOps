"use client";

import React from 'react';

import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { approvalsService } from '@/services/approvals';
import { 
  History, 
  MessageSquare, 
  ChevronLeft,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Calendar,
  FileText,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

export default function ApprovalDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  
  const { data: approval, isLoading } = useQuery({
    queryKey: ['approval', id],
    queryFn: () => approvalsService.getById(id as string),
  });

  const [status, setStatus] = React.useState<string | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);

  React.useEffect(() => {
    if (approval) setStatus(approval.status);
  }, [approval]);

  const handleAction = async (newStatus: string) => {
    setIsProcessing(true);
    try {
      await approvalsService.updateStatus(id as string, newStatus);
      setStatus(newStatus);
      // Invalidate queries to force re-fetch
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['approval', id] });
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setIsProcessing(false);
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
          <Skeleton className="lg:col-span-2 h-[600px] rounded-3xl" />
          <Skeleton className="h-[600px] rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!approval) return <div className="p-20 text-center">Approval request not found</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/approvals" className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-6 h-6 text-text-muted group-hover:text-white" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold tracking-tight">{approval.id}</h1>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                status === 'Pending' ? 'bg-amber-400/10 text-amber-400' :
                status === 'In Review' ? 'bg-blue-400/10 text-blue-400' :
                status === 'Approved' ? 'bg-emerald-400/10 text-emerald-400' :
                status === 'Revision Requested' ? 'bg-rose-400/10 text-rose-400' :
                'bg-brand-teal/10 text-brand-teal'
              }`}>
                {status || approval.status}
              </span>
            </div>
            <p className="text-text-muted flex items-center gap-2 text-sm font-medium">
              <User className="w-4 h-4" />
              {approval.client} • Requested on {approval.date}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            disabled={isProcessing || status === 'Revision Requested'}
            onClick={() => handleAction('Revision Requested')}
            className="bg-white/5 hover:bg-white/10 text-white px-6 py-3.5 rounded-xl font-bold transition-all flex items-center gap-2 border border-white/5 disabled:opacity-50"
          >
            {isProcessing ? <Clock className="w-5 h-5 animate-spin" /> : <XCircle className="w-5 h-5 text-rose-400" />}
            Request Revision
          </button>
          <button 
            disabled={isProcessing || status === 'Approved'}
            onClick={() => handleAction('Approved')}
            className="bg-brand-teal text-navy-900 px-8 py-3.5 rounded-xl font-bold hover:bg-brand-teal-hover transition-all flex items-center gap-2 shadow-[0_4px_20px_rgba(0,209,193,0.3)] disabled:opacity-50"
          >
            {isProcessing ? <Clock className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
            {status === 'Approved' ? 'Approved' : 'Approve Sample'}
          </button>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Details & History */}
        <div className="lg:col-span-2 space-y-8">
          {/* Sample Overview Card */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 overflow-hidden">
            <div className="p-8 border-b border-white/5 flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-3">
                <FileText className="w-5 h-5 text-brand-teal" />
                Sample Overview
              </h2>
              <button className="text-brand-teal text-sm font-bold flex items-center gap-2 hover:underline">
                View Technical Spec
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
            <div className="p-8 grid sm:grid-cols-2 gap-12">
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-2">Sample Name</label>
                  <p className="text-lg font-bold text-white">{approval.sample}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-2">Composition</label>
                  <p className="text-lg font-bold text-white">{approval.composition}</p>
                </div>
              </div>
              <div className="space-y-6">
                <div className="flex gap-12">
                  <div>
                    <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-2">GSM</label>
                    <p className="text-lg font-bold text-white">{approval.gsm}</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-2">Color</label>
                    <p className="text-lg font-bold text-white">{approval.color}</p>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-2">Lead Time</label>
                  <p className="text-lg font-bold text-white">4-6 Weeks</p>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline / History */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 p-8">
            <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
              <History className="w-5 h-5 text-brand-teal" />
              Activity Timeline
            </h2>
            <div className="space-y-8 relative">
              <div className="absolute left-[15px] top-2 bottom-2 w-px bg-white/5" />
              {approval.history.map((item: any, i: number) => (
                <div key={i} className="flex gap-6 relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    i === 0 ? 'bg-brand-teal text-navy-900 shadow-[0_0_15px_rgba(0,209,193,0.4)]' : 'bg-navy-900 border border-white/10 text-text-muted'
                  }`}>
                    {i === 0 ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 bg-white/[0.02] p-5 rounded-2xl border border-white/5">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-white">{item.action}</h4>
                      <span className="text-[10px] font-bold text-text-muted">{item.date}</span>
                    </div>
                    <p className="text-sm text-text-secondary leading-relaxed mb-3">{item.note}</p>
                    <div className="flex items-center gap-2 text-xs text-text-muted">
                      <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold">
                        {item.user.charAt(0)}
                      </div>
                      {item.user}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Communication */}
        <div className="space-y-8">
          <div className="bg-navy-800 rounded-3xl border border-white/5 flex flex-col h-[600px] shadow-2xl">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
              <h3 className="font-bold flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-brand-teal" />
                Feedback Thread
              </h3>
              <span className="text-[10px] bg-brand-teal/10 text-brand-teal px-3 py-1 rounded-full font-black tracking-widest uppercase">Active</span>
            </div>
            
            <div className="flex-1 p-6 space-y-6 overflow-y-auto custom-scrollbar">
              {approval.commentsList && approval.commentsList.length > 0 ? (
                approval.commentsList.map((comment: any, i: number) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-teal to-blue-500 flex items-center justify-center text-navy-900 text-xs font-black shrink-0">
                      {comment.user.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none border border-white/5 flex-1">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-xs font-black text-white">{comment.user}</span>
                        <span className="text-[10px] text-text-muted font-bold">{comment.time}</span>
                      </div>
                      <p className="text-sm text-text-secondary leading-relaxed">{comment.text}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-10">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                    <MessageSquare className="w-8 h-8 text-white/10" />
                  </div>
                  <p className="text-text-muted text-sm">No comments yet. Start the conversation with the client.</p>
                </div>
              )}
            </div>

            <div className="p-6 bg-navy-900/50 border-t border-white/5">
              <div className="relative group">
                <textarea 
                  placeholder="Type your message..." 
                  className="w-full bg-navy-800 border border-white/10 rounded-2xl py-4 pl-5 pr-14 text-sm focus:border-brand-teal outline-none transition-all min-h-[100px] resize-none group-hover:border-white/20"
                />
                <button className="absolute right-3 bottom-3 p-2.5 bg-brand-teal text-navy-900 rounded-xl hover:bg-brand-teal-hover transition-all shadow-lg">
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[10px] text-text-muted mt-3 text-center font-medium">Press Shift + Enter for new line</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
