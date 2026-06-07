"use client";

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teamService } from '@/services/team';
import { vendorsService } from '@/services/vendors';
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
  Heart,
  Truck,
  Clock,
  Tag
} from 'lucide-react';
import { sanitizeErrorMessage } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface VendorOnboardingWizardProps {
  onClose: () => void;
}

const MATERIAL_PRESETS = [
  'Cotton', 'Polyester', 'Denim', 'Wool', 'Silk', 'Linen', 
  'Knits', 'Wovens', 'Nylon', 'Spandex', 'Viscose', 'Blends'
];

export function VendorOnboardingWizard({ onClose }: VendorOnboardingWizardProps) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: '',
    category: 'Weaving Mill',
    location: '',
    country: '',
    region: '',
    leadTimeDays: 0,
    contactName: '',
    email: '',
    phone: '',
    coordinatorId: '',
    status: 'ACTIVE',
    health: 'HEALTHY',
    notes: '',
    materialTypes: [] as string[],
  });

  // Query coordinators / team members
  const { data: teamMembers, isLoading: isLoadingTeam } = useQuery({
    queryKey: ['team'],
    queryFn: () => teamService.getAll(),
  });

  // Mutation to create vendor
  const createVendorMutation = useMutation({
    mutationFn: (newVendor: typeof formData) => vendorsService.create(newVendor),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      // Transition to final success step
      setStep(5);
      setTimeout(() => {
        onClose();
      }, 2000);
    },
    onError: (error: any) => {
      setErrors({ submit: sanitizeErrorMessage(error.message, 'Failed to create supplier. Please try again.') });
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'leadTimeDays' ? parseInt(value) || 0 : value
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

  const handleToggleMaterial = (material: string) => {
    setFormData(prev => {
      const isSelected = prev.materialTypes.includes(material);
      const nextMaterials = isSelected 
        ? prev.materialTypes.filter(m => m !== material)
        : [...prev.materialTypes, material];
      return {
        ...prev,
        materialTypes: nextMaterials
      };
    });
  };

  const validateStep = (currentStep: number) => {
    const stepErrors: Record<string, string> = {};
    if (currentStep === 1) {
      if (!formData.name.trim()) {
        stepErrors.name = 'Supplier/Mill name is required';
      }
      if (!formData.location.trim()) {
        stepErrors.location = 'Location (City/State) is required';
      }
      if (!formData.country.trim()) {
        stepErrors.country = 'Country is required';
      }
      if (formData.leadTimeDays <= 0) {
        stepErrors.leadTimeDays = 'Lead time must be greater than 0';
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
        category: formData.category,
        location: formData.location || undefined,
        country: formData.country || undefined,
        region: formData.region || undefined,
        leadTimeDays: formData.leadTimeDays,
        contactName: formData.contactName,
        email: formData.email,
        phone: formData.phone || undefined,
        status: formData.status,
        coordinatorId: formData.coordinatorId || undefined,
        health: formData.health,
        notes: formData.notes || undefined,
        materialTypes: formData.materialTypes,
      };
      createVendorMutation.mutate(payload as any);
    }
  };

  const stepsList = [
    { number: 1, label: 'Mill Profile' },
    { number: 2, label: 'Key Contact' },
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
                      !isActive && !isCompleted && "bg-navy-955 text-text-muted border-white/5"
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
                Mill Identity & Capability
              </h3>
              <p className="text-xs text-text-muted mt-1">Provide the supplier name, location details, lead times, and fabric specializations.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">
                  Supplier/Mill Name <span className="text-brand-teal">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter supplier name"
                  className={cn(
                    "w-full bg-navy-955 border rounded-xl py-3 px-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50",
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
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Mill Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all focus:outline-none focus:border-brand-teal/50"
                  >
                    <option value="Weaving Mill">Weaving Mill</option>
                    <option value="Knitting Mill">Knitting Mill</option>
                    <option value="Dyeing & Finishing Mill">Dyeing & Finishing Mill</option>
                    <option value="Yarn Supplier">Yarn Supplier</option>
                    <option value="Trim & Accessories Supplier">Trim & Accessories Supplier</option>
                    <option value="Garment Manufacturer">Garment Manufacturer</option>
                    <option value="Other">Other Category</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">
                    Average Lead Time (Days) <span className="text-brand-teal">*</span>
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="number"
                      name="leadTimeDays"
                      value={formData.leadTimeDays}
                      onChange={handleChange}
                      placeholder="Enter days"
                      min="1"
                      className={cn(
                        "w-full bg-navy-955 border rounded-xl py-3 pl-10 pr-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50",
                        errors.leadTimeDays ? "border-rose-500/50 focus:border-rose-500/50" : "border-white/5"
                      )}
                    />
                  </div>
                  {errors.leadTimeDays && (
                    <p className="text-[11px] text-rose-400 mt-1.5 flex items-center gap-1 font-medium">
                      <ShieldAlert className="w-3.5 h-3.5" /> {errors.leadTimeDays}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">
                    Location/City <span className="text-brand-teal">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Enter city"
                      className={cn(
                        "w-full bg-navy-955 border rounded-xl py-3 pl-10 pr-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50",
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

                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">State/Region</label>
                  <input
                    type="text"
                    name="region"
                    value={formData.region}
                    onChange={handleChange}
                    placeholder="Enter state/region"
                    className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">
                    Country <span className="text-brand-teal">*</span>
                  </label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    placeholder="Enter country"
                    className={cn(
                      "w-full bg-navy-955 border rounded-xl py-3 px-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50",
                      errors.country ? "border-rose-500/50 focus:border-rose-500/50" : "border-white/5"
                    )}
                  />
                  {errors.country && (
                    <p className="text-[11px] text-rose-400 mt-1.5 flex items-center gap-1 font-medium">
                      <ShieldAlert className="w-3.5 h-3.5" /> {errors.country}
                    </p>
                  )}
                </div>
              </div>

              {/* Material presets picker */}
              <div>
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Material Specializations</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {MATERIAL_PRESETS.map((m) => {
                    const isSelected = formData.materialTypes.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleToggleMaterial(m)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all select-none",
                          isSelected
                            ? "bg-brand-teal/10 text-brand-teal border-brand-teal/40 shadow-sm shadow-brand-teal/5"
                            : "bg-navy-955 text-text-muted border-white/5 hover:border-white/10 hover:text-white"
                        )}
                      >
                        <Tag className="w-3 h-3 inline mr-1" />
                        {m}
                      </button>
                    );
                  })}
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
                Primary Sourcing Contact
              </h3>
              <p className="text-xs text-text-muted mt-1">Input the primary manager contact details for lab dips, orders, and quality control.</p>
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
                      "w-full bg-navy-955 border rounded-xl py-3 pl-10 pr-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50",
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
                <div>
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
                        "w-full bg-navy-955 border rounded-xl py-3 pl-10 pr-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50",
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
                      className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50"
                    />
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
                Operational & Sourcing Configuration
              </h3>
              <p className="text-xs text-text-muted mt-1">Assign an internal coordinator, set operational status, and document audit notes.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Assigned Coordinator</label>
                {isLoadingTeam ? (
                  <div className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 flex items-center gap-2 text-xs text-text-muted">
                    <Loader2 className="w-4 h-4 animate-spin text-brand-teal" /> Loading team members...
                  </div>
                ) : (
                  <select
                    name="coordinatorId"
                    value={formData.coordinatorId}
                    onChange={handleChange}
                    className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all focus:outline-none focus:border-brand-teal/50"
                  >
                    <option value="">Unassigned</option>
                    {(teamMembers || []).map((m: any) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.role.replace('_', ' ')})
                      </option>
                    ))}
                  </select>
                )}
                <p className="text-[10px] text-text-muted mt-1.5">This coordinator will act as the key contact for sample dispatch and qa monitoring.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Initial Supplier Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all focus:outline-none focus:border-brand-teal/50"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="SUSPENDED">Suspended</option>
                    <option value="BLACKLISTED">Blacklisted</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Initial Risk Profile</label>
                  <select
                    name="health"
                    value={formData.health}
                    onChange={handleChange}
                    className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all focus:outline-none focus:border-brand-teal/50"
                  >
                    <option value="HEALTHY">Healthy (Low Risk)</option>
                    <option value="DELAYED">Delayed Response Risk</option>
                    <option value="QA_RISK">QA Performance Risk</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 block">Internal Sourcing Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Add internal sourcing notes here..."
                  className="w-full bg-navy-955 border border-white/5 rounded-xl py-3 px-4 text-sm text-white transition-all placeholder:text-text-muted/40 focus:outline-none focus:border-brand-teal/50 resize-none"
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
              <p className="text-xs text-text-muted mt-1">Review the supplier mill profile before adding to TextileOps registry.</p>
            </div>

            {/* Glassmorphic review card */}
            <div className="glass-card bg-white/[0.01] border border-white/5 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-extrabold text-white text-lg flex items-center gap-2">
                    {formData.name}
                  </h4>
                  <p className="text-[11px] font-bold text-text-muted mt-1 uppercase tracking-widest">
                    {formData.category} • {formData.location}, {formData.country}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-1 rounded bg-brand-teal/10 text-brand-teal border border-brand-teal/20 text-[10px] font-black uppercase tracking-wider">
                    {formData.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-white/5 py-4 my-2">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest block">Contact Details</span>
                  <span className="text-xs text-white font-semibold block">{formData.contactName}</span>
                  <span className="text-[11px] text-text-secondary block">{formData.email}</span>
                  {formData.phone && <span className="text-[11px] text-text-muted block">{formData.phone}</span>}
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest block">Sourcing Setup</span>
                  <span className="text-xs text-white font-semibold block">
                    Lead Time:{' '}
                    <span className="text-brand-teal font-extrabold">{formData.leadTimeDays} Days</span>
                  </span>
                  <span className="text-xs text-white font-semibold block">
                    Coordinator:{' '}
                    {formData.coordinatorId 
                      ? teamMembers?.find((m: any) => m.id === formData.coordinatorId)?.name || 'Assigned' 
                      : 'Unassigned'}
                  </span>
                  <span className="text-[11px] text-text-secondary flex items-center gap-1 mt-1">
                    Risk Index: <span className="text-emerald-400 font-extrabold">{formData.health}</span>
                  </span>
                </div>
              </div>

              {formData.materialTypes.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest block mb-1">Materials</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {formData.materialTypes.map(m => (
                      <span key={m} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-text-secondary uppercase font-bold tracking-wider">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}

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
            <h3 className="text-xl font-extrabold text-white">Supplier Connected</h3>
            <p className="text-xs text-text-muted mt-2 max-w-xs mx-auto">
              Supplier <span className="text-brand-teal font-extrabold">{formData.name}</span> has been successfully onboarded to TextileOps relationship operations.
            </p>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-brand-teal/80 uppercase tracking-widest mt-6">
              <Heart className="w-3.5 h-3.5 animate-pulse text-brand-teal" /> Finalizing supplier initialization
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
                disabled={createVendorMutation.isPending}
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
              disabled={createVendorMutation.isPending}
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
                disabled={createVendorMutation.isPending}
                className={cn(
                  "bg-brand-teal text-navy-950 hover:bg-brand-teal-hover px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg",
                  createVendorMutation.isPending && "bg-brand-teal/50 cursor-not-allowed"
                )}
              >
                {createVendorMutation.isPending ? (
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
