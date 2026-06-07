"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teamService } from '@/services/team';
import { clientsService } from '@/services/clients';
import { 
  Building2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldAlert, 
  Star, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Loader2,
  Sparkles,
  Settings,
  Heart
} from 'lucide-react';
import { sanitizeErrorMessage } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface ClientOnboardingWizardProps {
  onClose: () => void;
}

export function ClientOnboardingWizard({ onClose }: ClientOnboardingWizardProps) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: '',
    industry: 'Apparel & Fashion',
    location: '',
    isPriorityAccount: false,
    contactName: '',
    email: '',
    phone: '',
    jobTitle: '',
    portalEnabled: true,
    coordinatorId: '',
    status: 'ACTIVE',
    health: 'HEALTHY',
    notes: '',
  });

  // Query coordinators / team members
  const { data: teamMembers, isLoading: isLoadingTeam } = useQuery({
    queryKey: ['team'],
    queryFn: () => teamService.getAll(),
  });

  // Mutation to create client
  const createClientMutation = useMutation({
    mutationFn: (newClient: typeof formData) => clientsService.create(newClient),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      // Transition to final success step
      setStep(5);
      setTimeout(() => {
        onClose();
      }, 2000);
    },
    onError: (error: any) => {
      setErrors({ submit: sanitizeErrorMessage(error.message, 'Failed to create client. Please try again.') });
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for field
    if (errors[name]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleTogglePriority = () => {
    setFormData(prev => ({
      ...prev,
      isPriorityAccount: !prev.isPriorityAccount
    }));
  };

  const validateStep = (currentStep: number) => {
    const stepErrors: Record<string, string> = {};
    if (currentStep === 1) {
      if (!formData.name.trim()) {
        stepErrors.name = 'Company name is required';
      }
      if (!formData.location.trim()) {
        stepErrors.location = 'Location is required';
      }
    } else if (currentStep === 2) {
      if (!formData.contactName.trim()) {
        stepErrors.contactName = 'Primary contact name is required';
      }
      if (!formData.email.trim()) {
        stepErrors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        stepErrors.email = 'Please enter a valid email address';
      }
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  const handleSubmit = () => {
    if (validateStep(3)) {
      // Map form state to server schema format
      const payload = {
        name: formData.name,
        industry: formData.industry,
        contactName: formData.contactName,
        email: formData.email,
        phone: formData.phone || undefined,
        location: formData.location || undefined,
        status: formData.status,
        isPriorityAccount: formData.isPriorityAccount,
        coordinatorId: formData.coordinatorId || undefined,
        health: formData.health,
        notes: formData.notes || undefined,
        portalEnabled: formData.portalEnabled,
        jobTitle: formData.jobTitle || undefined,
      };
      createClientMutation.mutate(payload as any);
    }
  };

  const stepsList = [
    { number: 1, label: 'Company Profile' },
    { number: 2, label: 'Stakeholder' },
    { number: 3, label: 'Operations' },
    { number: 4, label: 'Review' },
  ];

  return (
    <div className="w-full flex flex-col min-h-[480px]">
      
      {/* STEP PROGRESS TRACKER */}
      {step <= 4 && (
        <div className="mb-8 select-none">
          <div className="flex justify-between items-center relative">
            {/* Line in background */}
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-white/5 z-0" />
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-brand-teal transition-all duration-300 z-0" 
              style={{ width: `${((step - 1) / 3) * 100}%` }}
            />

            {stepsList.map((s) => {
              const isActive = step === s.number;
              const isCompleted = step > s.number;
              return (
                <div key={s.number} className="flex flex-col items-center relative z-10">
                  <div 
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border transition-all duration-300",
                      isCompleted && "bg-brand-teal text-navy-950 border-brand-teal shadow-lg shadow-brand-teal/20",
                      isActive && "bg-navy-900 text-brand-teal border-brand-teal ring-4 ring-brand-teal/20",
                      !isActive && !isCompleted && "bg-navy-950 text-text-muted border-white/5"
                    )}
                  >
                    {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : s.number}
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-wider mt-2 transition-colors",
                    isActive ? "text-brand-teal" : isCompleted ? "text-text-secondary" : "text-text-muted"
                  )}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FORM CONTENTS */}
      <div className="flex-1 flex flex-col justify-center">
        {step === 1 && (
          <div className="space-y-5 animate-fade-in">
            <div className="border-b border-white/5 pb-3">
              <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                <Building2 className="w-5 h-5 text-brand-teal" />
                Company Identity
              </h3>
              <p className="text-xs text-text-muted mt-1">Provide the name, core industry focus, and location of the client organization.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">
                  Company Name <span className="text-brand-teal">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  className={cn(
                    "w-full bg-navy-950 border rounded-xl py-3 px-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50",
                    errors.name ? "border-rose-500/50 focus:border-rose-500/50" : "border-white/5"
                  )}
                />
                {errors.name && (
                  <p className="text-[11px] text-rose-400 mt-1.5 flex items-center gap-1 font-medium">
                    <ShieldAlert className="w-3.5 h-3.5" /> {errors.name}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Industry Focus</label>
                  <select
                    name="industry"
                    value={formData.industry}
                    onChange={handleChange}
                    className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all focus:outline-none focus:border-brand-teal/50"
                  >
                    <option value="Apparel & Fashion">Apparel & Fashion</option>
                    <option value="Home Textiles">Home Textiles</option>
                    <option value="Technical Textiles">Technical Textiles</option>
                    <option value="Logistics & Supply Chain">Logistics & Supply Chain</option>
                    <option value="Retail & E-commerce">Retail & E-commerce</option>
                    <option value="Workwear & Corporate">Workwear & Corporate</option>
                    <option value="Other">Other Sector</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">
                    Region/Location <span className="text-brand-teal">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Enter location"
                      className={cn(
                        "w-full bg-navy-950 border rounded-xl py-3 pl-10 pr-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50",
                        errors.location ? "border-rose-500/50 focus:border-rose-500/50" : "border-white/5"
                      )}
                    />
                  </div>
                  {errors.location && (
                    <p className="text-[11px] text-rose-400 mt-1.5 flex items-center gap-1 font-medium">
                      <ShieldAlert className="w-3.5 h-3.5" /> {errors.location}
                    </p>
                  )}
                </div>
              </div>

              {/* Priority Toggle Card */}
              <div 
                onClick={handleTogglePriority}
                className={cn(
                  "p-4 rounded-xl border cursor-pointer transition-all duration-300 flex items-center justify-between select-none",
                  formData.isPriorityAccount 
                    ? "bg-amber-500/[0.03] border-amber-500/30 shadow-lg shadow-amber-500/5" 
                    : "bg-navy-950 border-white/5 hover:border-white/10"
                )}
              >
                <div className="flex gap-3 items-center">
                  <div className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center transition-colors",
                    formData.isPriorityAccount ? "bg-amber-500/10 text-amber-400" : "bg-white/5 text-text-muted"
                  )}>
                    <Star className={cn("w-5 h-5", formData.isPriorityAccount && "fill-amber-400")} />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-white">Priority Account status</h4>
                    <p className="text-[10px] text-text-muted mt-0.5">Flags this client with high operational priority across production workflows.</p>
                  </div>
                </div>
                <div className={cn(
                  "w-10 h-6 rounded-full p-0.5 transition-colors duration-300 relative",
                  formData.isPriorityAccount ? "bg-amber-500" : "bg-white/10"
                )}>
                  <div className={cn(
                    "w-5 h-5 bg-navy-950 rounded-full shadow-md transform duration-300",
                    formData.isPriorityAccount ? "translate-x-4" : "translate-x-0"
                  )} />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 animate-fade-in">
            <div className="border-b border-white/5 pb-3">
              <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                <User className="w-5 h-5 text-brand-teal" />
                Primary Stakeholder Contact
              </h3>
              <p className="text-xs text-text-muted mt-1">Input the focal contact details for relationship and approval management.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">
                  Contact Person Full Name <span className="text-brand-teal">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input
                    type="text"
                    name="contactName"
                    value={formData.contactName}
                    onChange={handleChange}
                    placeholder="Enter contact name"
                    className={cn(
                      "w-full bg-navy-950 border rounded-xl py-3 pl-10 pr-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50",
                      errors.contactName ? "border-rose-500/50 focus:border-rose-500/50" : "border-white/5"
                    )}
                  />
                </div>
                {errors.contactName && (
                  <p className="text-[11px] text-rose-400 mt-1.5 flex items-center gap-1 font-medium">
                    <ShieldAlert className="w-3.5 h-3.5" /> {errors.contactName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">
                    Contact Email Address <span className="text-brand-teal">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter email address"
                      className={cn(
                        "w-full bg-navy-950 border rounded-xl py-3 pl-10 pr-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50",
                        errors.email ? "border-rose-500/50 focus:border-rose-500/50" : "border-white/5"
                      )}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-[11px] text-rose-400 mt-1.5 flex items-center gap-1 font-medium">
                      <ShieldAlert className="w-3.5 h-3.5" /> {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Job Title</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="text"
                      name="jobTitle"
                      value={formData.jobTitle}
                      onChange={handleChange}
                      placeholder="e.g. Sr. Buyer"
                      className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/5 pt-4">
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider block">Portal Access Mode</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div 
                    onClick={() => setFormData(prev => ({ ...prev, portalEnabled: true }))}
                    className={cn(
                      "p-4 rounded-xl border cursor-pointer transition-all duration-300 flex flex-col justify-between select-none",
                      formData.portalEnabled 
                        ? "bg-brand-teal/[0.03] border-brand-teal/30 shadow-lg shadow-brand-teal/5" 
                        : "bg-navy-950 border-white/5 hover:border-white/10"
                    )}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-black uppercase tracking-wider text-white">Invite to Portal</span>
                      <div className={cn(
                        "w-4 h-4 rounded-full border flex items-center justify-center transition-all",
                        formData.portalEnabled ? "border-brand-teal bg-brand-teal text-navy-950" : "border-slate-500"
                      )}>
                        {formData.portalEnabled && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </div>
                    <p className="text-[10px] text-text-muted">
                      Creates a portal account and sends an invitation email. Buyer can review, comment, and approve samples.
                    </p>
                  </div>

                  <div 
                    onClick={() => setFormData(prev => ({ ...prev, portalEnabled: false }))}
                    className={cn(
                      "p-4 rounded-xl border cursor-pointer transition-all duration-300 flex flex-col justify-between select-none",
                      !formData.portalEnabled 
                        ? "bg-slate-500/[0.03] border-slate-500/30 shadow-lg shadow-slate-500/5" 
                        : "bg-navy-950 border-white/5 hover:border-white/10"
                    )}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-black uppercase tracking-wider text-white">Save as Contact Only</span>
                      <div className={cn(
                        "w-4 h-4 rounded-full border flex items-center justify-center transition-all",
                        !formData.portalEnabled ? "border-slate-400 bg-slate-400 text-navy-950" : "border-slate-500"
                      )}>
                        {!formData.portalEnabled && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </div>
                    <p className="text-[10px] text-text-muted">
                      Save details to database only. No portal access will be granted, and reviews will be blocked until portal is enabled.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5 animate-fade-in">
            <div className="border-b border-white/5 pb-3">
              <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                <Settings className="w-5 h-5 text-brand-teal" />
                Operational & SLA Configuration
              </h3>
              <p className="text-xs text-text-muted mt-1">Assign a coordinator, set initial status and operational state.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Assigned Coordinator</label>
                {isLoadingTeam ? (
                  <div className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 px-4 flex items-center gap-2 text-xs text-text-muted">
                    <Loader2 className="w-4 h-4 animate-spin text-brand-teal" /> Loading team members...
                  </div>
                ) : (
                  <select
                    name="coordinatorId"
                    value={formData.coordinatorId}
                    onChange={handleChange}
                    className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all focus:outline-none focus:border-brand-teal/50"
                  >
                    <option value="">Unassigned</option>
                    {(teamMembers || []).map((m: any) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.role.replace('_', ' ')})
                      </option>
                    ))}
                  </select>
                )}
                <p className="text-[10px] text-text-muted mt-1.5">This coordinator will act as the core manager for client workflow approvals.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Initial Account Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all focus:outline-none focus:border-brand-teal/50"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="PENDING_ONBOARDING">Pending Onboarding</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Initial Health Index</label>
                  <select
                    name="health"
                    value={formData.health}
                    onChange={handleChange}
                    className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all focus:outline-none focus:border-brand-teal/50"
                  >
                    <option value="HEALTHY">Healthy</option>
                    <option value="WAITING_RESPONSE">Waiting Response</option>
                    <option value="HIGH_REVISION_LOAD">High Revision Load</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Internal Operations Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Add internal operations notes here..."
                  className="w-full bg-navy-950 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50 resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5 animate-fade-in">
            <div className="border-b border-white/5 pb-3">
              <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-teal" />
                Review & Verification
              </h3>
              <p className="text-xs text-text-muted mt-1">Review the client summary profile before committing to TextileOS.</p>
            </div>

            {/* Glassmorphic review card */}
            <div className="glass-card bg-white/[0.01] border border-white/5 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-extrabold text-white text-lg flex items-center gap-2">
                    {formData.name}
                    {formData.isPriorityAccount && (
                      <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-400" /> Priority
                      </span>
                    )}
                  </h4>
                  <p className="text-[11px] font-bold text-text-muted mt-1 uppercase tracking-widest">
                    {formData.industry} • {formData.location}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-1 rounded bg-brand-teal/10 text-brand-teal border border-brand-teal/20 text-[10px] font-black uppercase tracking-wider">
                    {formData.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-white/5 py-4 my-2">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest block">Stakeholder Contact</span>
                  <span className="text-xs text-white font-semibold block">{formData.contactName}</span>
                  <span className="text-[11px] text-text-secondary block">{formData.email}</span>
                  {formData.phone && <span className="text-[11px] text-text-muted block">{formData.phone}</span>}
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest block">Operational Setup</span>
                  <span className="text-xs text-white font-semibold block">
                    Coordinator:{' '}
                    {formData.coordinatorId 
                      ? teamMembers?.find((m: any) => m.id === formData.coordinatorId)?.name || 'Assigned' 
                      : 'Unassigned'}
                  </span>
                  <span className="text-[11px] text-text-secondary flex items-center gap-1 mt-1">
                    Health Index: <span className="text-emerald-400 font-extrabold">{formData.health}</span>
                  </span>
                </div>
              </div>

              {formData.notes && (
                <div>
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest block mb-1">Notes</span>
                  <p className="text-[11px] text-text-secondary italic">"{formData.notes}"</p>
                </div>
              )}
            </div>

            {errors.submit && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-semibold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                {errors.submit}
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="text-center py-12 flex flex-col items-center justify-center animate-scale-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/10 animate-bounce mb-6">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h3 className="text-xl font-extrabold text-white">Stakeholder Connected</h3>
            <p className="text-xs text-text-muted mt-2 max-w-xs mx-auto">
              Client <span className="text-brand-teal font-extrabold">{formData.name}</span> has been successfully onboarded to TextileOS relationship operations.
            </p>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-brand-teal/80 uppercase tracking-widest mt-6">
              <Heart className="w-3.5 h-3.5 animate-pulse text-brand-teal" /> Finalizing account initialization
            </div>
          </div>
        )}
      </div>

      {/* FOOTER BUTTONS */}
      {step <= 4 && (
        <div className="border-t border-white/5 pt-6 mt-8 flex justify-between items-center bg-navy-800">
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                disabled={createClientMutation.isPending}
                className="bg-white/5 border border-white/10 hover:border-white/20 text-text-secondary hover:text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={createClientMutation.isPending}
              className="text-text-muted hover:text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 transition-colors disabled:opacity-40"
            >
              Cancel
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="bg-brand-teal text-navy-950 hover:bg-brand-teal-hover px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 hover:shadow-brand-teal/15 transition-all shadow-lg"
              >
                Continue <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={createClientMutation.isPending}
                className={cn(
                  "bg-brand-teal text-navy-950 hover:bg-brand-teal-hover px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg",
                  createClientMutation.isPending && "bg-brand-teal/50 cursor-not-allowed"
                )}
              >
                {createClientMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-navy-950" /> Initializing...
                  </>
                ) : (
                  <>
                    Complete Onboarding <Check className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
