"use client";

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getVendorComments, createVendorComment } from '@/app/actions/vendors';
import { MessageSquare, Send, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useSession } from 'next-auth/react';

export default function VendorMessagesPage() {
  const { data: session } = useSession();
  const { addToast } = useToast();
  const [commentInput, setCommentInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const vendorId = session?.user?.vendorId;

  const { data: comments = [], isLoading, refetch } = useQuery({
    queryKey: ['vendor-portal-comments', vendorId],
    queryFn: () => getVendorComments(vendorId as string),
    enabled: !!vendorId
  });

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !vendorId) return;
    setSubmitting(true);

    try {
      // Vendor portal messages are always non-internal (visible to both sides)
      await createVendorComment(vendorId, commentInput, false);
      setCommentInput('');
      addToast('Message sent to coordinator.', 'success');
      refetch();
    } catch (err: any) {
      addToast(err.message || 'Failed to send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!vendorId) {
    return (
      <div className="bg-navy-800 rounded-2xl p-8 border border-white/5 text-center">
        <h3 className="text-lg font-bold text-white mb-2">Workspace Configuration Missing</h3>
        <p className="text-sm text-slate-400">Your vendor profile is not linked to a supplier workspace. Please contact support.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <title>Coordinator Messages | TextileOps Supplier Portal</title>

      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-brand-teal" />
          Coordinator Messages
        </h2>
        <p className="text-xs text-slate-400 mt-1">Communication channel with your account coordinator</p>
      </div>

      <div className="bg-navy-800 border border-white/5 rounded-3xl p-6 flex flex-col h-[600px] justify-between">
        {/* Message feed */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 custom-scrollbar">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-brand-teal animate-spin" />
            </div>
          ) : comments.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 p-8">
              <MessageSquare className="w-12 h-12 text-slate-600" />
              <p className="text-sm font-bold text-slate-400">No messages yet</p>
              <p className="text-xs text-slate-500 max-w-xs">Type a message below to start communicating with your assigned coordinator.</p>
            </div>
          ) : (
            comments.map((comm: any) => {
              const isMe = comm.userId === session?.user?.id || comm.user?.role?.toUpperCase() === 'VENDOR_USER';
              return (
                <div
                  key={comm.id}
                  className={`flex gap-3 max-w-[80%] ${isMe ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                    isMe ? 'bg-orange-500 text-navy-950' : 'bg-slate-700 text-white'
                  }`}>
                    {comm.user?.name ? comm.user.name[0].toUpperCase() : 'U'}
                  </div>
                  <div className={`p-4 rounded-2xl border ${
                    isMe
                      ? 'bg-orange-500/5 border-orange-500/20 rounded-tr-none text-slate-100'
                      : 'bg-navy-950 border-white/5 rounded-tl-none text-slate-200'
                  }`}>
                    <div className="flex justify-between items-center gap-6 mb-1 text-[10px] text-slate-500">
                      <span className="font-extrabold">{isMe ? 'You' : comm.user?.name || 'Coordinator'}</span>
                      <span>{new Date(comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-xs leading-relaxed font-light whitespace-pre-wrap">{comm.content}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input box */}
        <form onSubmit={handleSendMessage} className="border-t border-white/5 pt-4 flex gap-3">
          <input
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            disabled={submitting}
            placeholder="Type your message to the coordinator..."
            className="flex-1 bg-navy-950 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-brand-teal/50 outline-none"
          />
          <button
            type="submit"
            disabled={submitting || !commentInput.trim()}
            className="p-3 bg-orange-500 hover:bg-orange-600 text-navy-950 rounded-xl transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center shrink-0"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
