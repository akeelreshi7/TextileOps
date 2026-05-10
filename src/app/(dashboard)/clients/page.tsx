"use client";

import { 
  Users, 
  Search, 
  Plus, 
  MoreHorizontal, 
  ExternalLink,
  MessageSquare,
  Briefcase,
  Building2,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { clientsService } from '@/services/clients';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';

export default function ClientsPage() {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: () => clientsService.getAll(),
  });

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsModalOpen(false);
    }, 1500);
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-64" />
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-[300px] rounded-2xl" />
          <Skeleton className="h-[300px] rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Client Directory</h1>
          <p className="text-text-muted">Maintain relationships and track interactions with your global clients.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-teal text-navy-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all"
        >
          <Plus className="w-5 h-5" />
          Add New Client
        </button>
      </div>

      {/* Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Register New Client"
      >
        <form onSubmit={handleAddClient} className="space-y-5">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Company Name</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input required placeholder="e.g. Zara Home" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Primary Contact</label>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input required placeholder="Contact Name" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Industry / Sector</label>
              <input required placeholder="e.g. Fashion, Interior Decor" className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none" />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full bg-brand-teal text-navy-900 py-4 rounded-xl font-bold hover:bg-brand-teal-hover transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'Registering...' : 'Create Client Profile'}
          </button>
        </form>
      </Modal>

      <div className="bg-navy-800 p-4 rounded-2xl border border-white/5 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input 
            placeholder="Search clients by name, contact or industry..." 
            className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-brand-teal outline-none"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {clients?.map((client: any) => (
          <div key={client.id} className="bg-navy-800 p-8 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className="flex gap-4">
                <div className={`w-14 h-14 rounded-2xl ${client.avatarColor}/10 flex items-center justify-center text-white border border-white/5 font-bold text-xl`}>
                  {client.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold">{client.name}</h3>
                  <span className="text-xs font-bold text-brand-teal uppercase tracking-widest">{client.industry}</span>
                </div>
              </div>
              <button className="text-text-muted hover:text-white transition-colors">
                <MoreHorizontal className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <Users className="w-4 h-4" />
                  {client.contact}
                </div>
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <Clock className="w-4 h-4" />
                  Last: {client.lastActivity}
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <Briefcase className="w-4 h-4" />
                  {client.projectsCount} Active Projects
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className={`w-2 h-2 rounded-full ${client.status === 'Active' ? 'bg-brand-teal' : 'bg-amber-400'}`} />
                  <span className="text-text-secondary font-bold text-xs uppercase tracking-tighter">{client.status}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Link 
                href={`/clients/${client.id}`}
                className="flex-1 bg-white/5 text-sm font-bold py-3 rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2 text-white"
              >
                Open Portal
              </Link>
              <Link 
                href={`/clients/${client.id}`}
                className="flex-1 bg-white/5 text-sm font-bold py-3 rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2 text-white"
              >
                <ExternalLink className="w-4 h-4" />
                Project Details
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
