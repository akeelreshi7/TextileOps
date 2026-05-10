"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { clientsService } from '@/services/clients';
import { 
  Building2, 
  Mail, 
  MapPin, 
  Users, 
  Briefcase, 
  ExternalLink,
  ChevronLeft,
  Plus,
  MoreVertical,
  CheckCircle2,
  Clock,
  Edit3,
  Save
} from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

export default function ClientDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);

  const { data: client, isLoading } = useQuery({
    queryKey: ['client', id],
    queryFn: () => clientsService.getById(id as string),
  });

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSaving(false);
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <Skeleton className="h-10 w-64" />
        <div className="grid lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-[600px] rounded-3xl" />
          <Skeleton className="h-[600px] rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!client) return <div className="p-20 text-center">Client profile not found</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          <Link href="/clients" className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all group">
            <ChevronLeft className="w-6 h-6 text-text-muted group-hover:text-white" />
          </Link>
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl ${client.avatarColor}/10 flex items-center justify-center text-white border border-white/5 font-bold text-2xl shadow-xl`}>
              {client.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-bold tracking-tight">{client.name}</h1>
                <span className="px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-black uppercase tracking-widest">
                  {client.status}
                </span>
              </div>
              <p className="text-text-muted text-sm font-medium">{client.industry}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            disabled={isSaving}
            className="bg-white/5 hover:bg-white/10 text-white px-6 py-3.5 rounded-xl font-bold transition-all flex items-center gap-2 border border-white/5 disabled:opacity-50"
          >
            {isSaving ? <Clock className="w-5 h-5 animate-spin" /> : isEditing ? <Save className="w-5 h-5 text-brand-teal" /> : <Edit3 className="w-5 h-5 text-text-muted" />}
            {isEditing ? 'Save Changes' : 'Edit Profile'}
          </button>
          <button className="bg-brand-teal text-navy-900 px-8 py-3.5 rounded-xl font-bold hover:bg-brand-teal-hover transition-all flex items-center gap-2 shadow-[0_4px_20px_rgba(0,209,193,0.3)]">
            <Plus className="w-5 h-5" />
            New Project
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Projects & Activity */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Projects */}
          <div className="bg-navy-800 rounded-3xl border border-white/5 overflow-hidden">
            <div className="p-8 border-b border-white/5 flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-3">
                <Briefcase className="w-5 h-5 text-brand-teal" />
                Active Projects
              </h2>
              <button className="text-text-muted hover:text-white text-sm font-bold">View All</button>
            </div>
            <div className="p-8">
              {client.projects.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-6">
                  {client.projects.map((project: any) => (
                    <div key={project.id} className="bg-navy-900/50 p-6 rounded-2xl border border-white/5 hover:border-brand-teal/20 transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-2.5 bg-brand-teal/10 rounded-lg text-brand-teal">
                          <Briefcase className="w-5 h-5" />
                        </div>
                        <button className="text-text-muted group-hover:text-white transition-colors">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </div>
                      <h4 className="font-bold text-lg mb-1">{project.name}</h4>
                      <p className="text-xs text-text-muted mb-6 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Due {project.deadline}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                          project.status === 'Approved' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-blue-400/10 text-blue-400'
                        }`}>
                          {project.status}
                        </span>
                        <button className="text-brand-teal text-sm font-bold flex items-center gap-1 hover:underline">
                          Open Details
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white/[0.01] rounded-2xl border border-dashed border-white/5">
                  <Briefcase className="w-12 h-12 text-white/5 mx-auto mb-4" />
                  <p className="text-text-muted">No active projects found for this client.</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Insights */}
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { label: 'Total Samples', value: '42', icon: CheckCircle2, color: 'text-brand-teal' },
              { label: 'Pending Approvals', value: '3', icon: Clock, color: 'text-amber-400' },
              { label: 'Average Turnaround', value: '1.8d', icon: Briefcase, color: 'text-blue-400' },
            ].map((insight, i) => (
              <div key={i} className="bg-navy-800 p-6 rounded-2xl border border-white/5">
                <insight.icon className={`w-5 h-5 ${insight.color} mb-4`} />
                <p className="text-xs font-black text-text-muted uppercase tracking-widest mb-1">{insight.label}</p>
                <p className="text-2xl font-bold text-white">{insight.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Contact & Metadata */}
        <div className="space-y-8">
          <div className="bg-navy-800 p-8 rounded-3xl border border-white/5">
            <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
              <Building2 className="w-5 h-5 text-brand-teal" />
              Company Details
            </h3>
            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="p-2.5 bg-white/5 rounded-xl text-text-muted">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-0.5">Primary Contact</label>
                  <p className="font-bold text-white">{client.contact}</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="p-2.5 bg-white/5 rounded-xl text-text-muted">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-0.5">Email Address</label>
                  <p className="font-bold text-white">{client.email || 'n/a'}</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="p-2.5 bg-white/5 rounded-xl text-text-muted">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-0.5">Location</label>
                  <p className="font-bold text-white">{client.location || 'n/a'}</p>
                </div>
              </div>
            </div>
            
            <hr className="my-8 border-white/5" />
            
            <div className="space-y-4">
              <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-2">Internal Notes</label>
              <textarea 
                placeholder="Add private team notes about this client..." 
                className="w-full bg-navy-900 border border-white/10 rounded-2xl p-4 text-sm focus:border-brand-teal outline-none min-h-[120px] resize-none"
              />
              <p className="text-[10px] text-text-muted flex items-center gap-1.5 italic">
                <CheckCircle2 className="w-3 h-3" />
                Internal only. Clients will never see these notes.
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-brand-teal/20 to-navy-800 p-8 rounded-3xl border border-brand-teal/10">
            <h3 className="text-xl font-bold mb-3">Client Portal Link</h3>
            <p className="text-sm text-text-secondary mb-6 leading-relaxed">Send this secure link to the client to give them access to their approval dashboard.</p>
            <button className="w-full bg-white text-navy-900 py-3.5 rounded-xl font-bold text-sm hover:bg-brand-teal transition-all flex items-center justify-center gap-2">
              Copy Portal Link
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
