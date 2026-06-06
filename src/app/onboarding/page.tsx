"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Building, UserCircle, Users, CheckCircle, Loader2 } from 'lucide-react';
import { completeOnboarding, skipOnboarding } from '@/app/actions/onboarding';
import { useSession } from 'next-auth/react';

export default function OnboardingPage() {
  const router = useRouter();
  const { update } = useSession();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [country, setCountry] = useState('');
  const [role, setRole] = useState('');
  const [size, setSize] = useState('');

  const handleNext = () => setStep(s => s + 1);
  
  const handleComplete = async () => {
    setIsLoading(true);
    const res = await completeOnboarding({ companyName, industry, country, role, size });
    if (res.success) {
      await update({ onboardingCompleted: true });
      router.push('/dashboard');
    } else {
      setIsLoading(false);
      alert('Error saving data: ' + res.error);
    }
  };

  const handleSkip = async () => {
    setIsLoading(true);
    const res = await skipOnboarding();
    if (res.success) {
      await update({ onboardingCompleted: true });
      router.push('/dashboard');
    } else {
      setIsLoading(false);
    }
  };

  const industries = ["Textile Manufacturer", "Garment Manufacturer", "Fabric Mill", "Buying House", "Exporter", "Sourcing Company", "Apparel Brand", "Other"];
  const roles = ["Owner", "Director", "Production Manager", "Merchandiser", "QA Manager", "Operations Manager", "Project Manager", "Other"];
  const sizes = ["1–5", "6–25", "26–100", "101–500", "500+"];

  return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-navy-800 rounded-3xl border border-white/5 shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[500px]">
        
        {/* Progress Sidebar */}
        <div className="w-full md:w-1/3 bg-navy-900/50 p-8 border-b md:border-b-0 md:border-r border-white/5">
          <div className="text-brand-teal font-bold text-xl mb-12">TextileOps</div>
          <div className="space-y-6">
            <div className={`flex items-center gap-3 ${step >= 1 ? 'text-white' : 'text-text-muted'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? 'bg-brand-teal text-navy-900' : 'bg-navy-700'}`}>1</div>
              <span className="text-sm font-semibold">Company</span>
            </div>
            <div className={`flex items-center gap-3 ${step >= 2 ? 'text-white' : 'text-text-muted'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? 'bg-brand-teal text-navy-900' : 'bg-navy-700'}`}>2</div>
              <span className="text-sm font-semibold">Your Role</span>
            </div>
            <div className={`flex items-center gap-3 ${step >= 3 ? 'text-white' : 'text-text-muted'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 3 ? 'bg-brand-teal text-navy-900' : 'bg-navy-700'}`}>3</div>
              <span className="text-sm font-semibold">Size</span>
            </div>
            <div className={`flex items-center gap-3 ${step >= 4 ? 'text-white' : 'text-text-muted'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 4 ? 'bg-brand-teal text-navy-900' : 'bg-navy-700'}`}>4</div>
              <span className="text-sm font-semibold">Ready</span>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="w-full md:w-2/3 p-8 md:p-12 flex flex-col justify-center">
          
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <Building className="text-brand-teal" /> Tell us about your organization
              </h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Company Name *</label>
                  <input type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none transition-colors" placeholder="Acme Textiles Ltd" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Industry *</label>
                  <select value={industry} onChange={e => setIndustry(e.target.value)} className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none transition-colors appearance-none">
                    <option value="" disabled>Select an industry...</option>
                    {industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Country *</label>
                  <input type="text" value={country} onChange={e => setCountry(e.target.value)} className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-sm focus:border-brand-teal outline-none transition-colors" placeholder="e.g. India, USA, Vietnam" />
                </div>
              </div>
              <div className="flex items-center justify-between mt-10">
                <button onClick={handleSkip} className="text-sm text-text-muted hover:text-white font-medium">Skip for now</button>
                <button onClick={handleNext} disabled={!companyName || !industry || !country} className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all disabled:opacity-50">
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <UserCircle className="text-brand-teal" /> What best describes your role?
              </h2>
              <div className="grid grid-cols-2 gap-3 mb-10">
                {roles.map(r => (
                  <button 
                    key={r} 
                    onClick={() => setRole(r)}
                    className={`py-3 px-4 rounded-xl text-sm font-medium border transition-all text-left ${role === r ? 'border-brand-teal bg-brand-teal/10 text-white' : 'border-white/10 bg-navy-900 text-text-secondary hover:border-white/30'}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <button onClick={() => setStep(1)} className="text-sm text-text-muted hover:text-white font-medium">Back</button>
                <div className="flex items-center gap-4">
                  <button onClick={handleSkip} className="text-sm text-text-muted hover:text-white font-medium">Skip</button>
                  <button onClick={handleNext} disabled={!role} className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all disabled:opacity-50">
                    Next <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <Users className="text-brand-teal" /> How many employees does your organization have?
              </h2>
              <div className="grid grid-cols-2 gap-3 mb-10">
                {sizes.map(s => (
                  <button 
                    key={s} 
                    onClick={() => setSize(s)}
                    className={`py-3 px-4 rounded-xl text-sm font-medium border transition-all text-center ${size === s ? 'border-brand-teal bg-brand-teal/10 text-white' : 'border-white/10 bg-navy-900 text-text-secondary hover:border-white/30'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <button onClick={() => setStep(2)} className="text-sm text-text-muted hover:text-white font-medium">Back</button>
                <div className="flex items-center gap-4">
                  <button onClick={handleSkip} className="text-sm text-text-muted hover:text-white font-medium">Skip</button>
                  <button onClick={handleNext} disabled={!size} className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-teal-hover transition-all disabled:opacity-50">
                    Next <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-teal/20 text-brand-teal mb-4">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Your TextileOps workspace is ready.</h2>
                <p className="text-text-muted text-sm">{companyName || 'Your Company'}</p>
              </div>

              <div className="bg-navy-900 p-5 rounded-xl border border-white/5 mb-8">
                <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4">Trial Limits Summary</h3>
                <ul className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm text-text-secondary">
                  <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-brand-teal" /> 3 Team Members</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-brand-teal" /> 5 Clients</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-brand-teal" /> 3 Vendors</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-brand-teal" /> 2 Projects</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-brand-teal" /> 15 Samples</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-brand-teal" /> 1 GB Storage</li>
                </ul>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={handleComplete}
                  disabled={isLoading}
                  className="w-full bg-brand-teal text-navy-900 py-3.5 rounded-xl font-bold hover:bg-brand-teal-hover transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Go To Dashboard'}
                </button>
                <button 
                  onClick={handleComplete}
                  disabled={isLoading}
                  className="w-full border border-navy-600 bg-transparent text-white py-3.5 rounded-xl font-bold hover:bg-navy-700 transition-all disabled:opacity-50"
                >
                  Create First Project
                </button>
              </div>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
}
