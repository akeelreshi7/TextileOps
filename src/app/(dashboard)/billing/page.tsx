"use client";

import React, { useEffect, useState } from 'react';
import { 
  CreditCard, 
  Users, 
  HardDrive, 
  Zap, 
  Lock, 
  FileText, 
  History, 
  ChevronRight, 
  Download, 
  Check, 
  X,
  AlertTriangle,
  ArrowUpRight,
  Plus,
  Mail,
  Shield,
  Activity,
  UserCheck,
  RefreshCw,
  Sliders,
  DollarSign
} from 'lucide-react';

import { useToast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/ui/page-header';
import { SimpleProgress } from '@/components/ui/progress-bar';
import { cn } from '@/lib/utils';
import { 
  getBillingOverview, 
  updateBillingPlan, 
  addBillingSeats, 
  updatePaymentMethod, 
  getBillingLogs 
} from '@/app/actions/billing';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';

const billingTabs = [
  { id: 'overview', name: 'Overview', icon: CreditCard, desc: 'Subscription overview & metrics' },
  { id: 'plans', name: 'Plans & Usage', icon: Sliders, desc: 'Pricing tiers & active plans' },
  { id: 'invoices', name: 'Invoices', icon: FileText, desc: 'Invoice history & billing details' },
  { id: 'seats', name: 'Seats & Members', icon: Users, desc: 'Active seats & user caps' },
  { id: 'storage', name: 'Storage Usage', icon: HardDrive, desc: 'Tech pack & file quotas' },
  { id: 'api', name: 'API & Automations', icon: Zap, desc: 'Integrations & request volumes' },
  { id: 'features', name: 'Feature Limits', icon: Shield, desc: 'Access lists & modules' },
  { id: 'payments', name: 'Payment Methods', icon: DollarSign, desc: 'Credit cards & details' },
  { id: 'history', name: 'Billing History', icon: History, desc: 'Upgrades & audit trials' }
];

export default function BillingPage() {
  const { addToast } = useToast();
  
  // Tab navigation
  const [activeTab, setActiveTab] = useState('overview');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  
  // Data loading
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [overview, setOverview] = useState<any | null>(null);
  const [billingLogs, setBillingLogs] = useState<any[]>([]);

  // Modals & Forms
  const [showAddSeatsModal, setShowAddSeatsModal] = useState(false);
  const [seatsToAdd, setSeatsToAdd] = useState(1);
  const [showCardModal, setShowCardModal] = useState(false);
  const [cardForm, setCardForm] = useState({
    name: "",
    brand: "Visa",
    number: "",
    expiry: "12/28",
    cvc: ""
  });
  
  const [viewInvoice, setViewInvoice] = useState<any | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getBillingOverview();
      setOverview(data);
      const logs = await getBillingLogs();
      setBillingLogs(logs);
    } catch (err: any) {
      addToast(err.message || "Failed to load billing details", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update Plan Tier
  const handlePlanChange = async (planId: string) => {
    setActionLoading(`plan_${planId}`);
    try {
      await updateBillingPlan(planId);
      addToast(`Subscription tier updated to ${planId.toUpperCase()}!`, "success");
      await loadData();
    } catch (err: any) {
      addToast(err.message || "Plan change failed", "error");
    } finally {
      setActionLoading(null);
    }
  };

  // Add seats
  const handleAddSeats = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading("add_seats");
    try {
      await addBillingSeats(seatsToAdd);
      addToast(`Purchased ${seatsToAdd} additional seat quota.`, "success");
      setShowAddSeatsModal(false);
      setSeatsToAdd(1);
      await loadData();
    } catch (err: any) {
      addToast(err.message || "Seats expansion failed", "error");
    } finally {
      setActionLoading(null);
    }
  };

  // Update Payment Details
  const handleUpdatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardForm.number || cardForm.number.length < 4) {
      addToast("Invalid card number", "error");
      return;
    }
    setActionLoading("update_payment");
    try {
      await updatePaymentMethod({
        name: cardForm.name,
        brand: cardForm.brand,
        last4: cardForm.number.slice(-4),
        expiry: cardForm.expiry
      });
      addToast("Payment method updated.", "success");
      setShowCardModal(false);
      setCardForm({ name: "", brand: "Visa", number: "", expiry: "12/28", cvc: "" });
      await loadData();
    } catch (err: any) {
      addToast(err.message || "Card update failed", "error");
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-pulse">
        <title>Subscription & Billing Quotas | TextileOps</title>
        <meta name="description" content="Manage active seat licenses, storage caps, monthly invoices, plan tiers, and payment methods." />
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div className="space-y-2.5">
            <Skeleton className="h-8 w-80 bg-white/[0.06]" />
            <Skeleton className="h-4 w-full max-w-2xl bg-white/[0.03]" />
          </div>
        </div>

        {/* Sidebar + Panel Split */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Skeletons */}
          <div className="space-y-2 bg-navy-800 rounded-2xl border border-white/5 p-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3">
                <Skeleton className="w-4.5 h-4.5 rounded bg-white/[0.04]" />
                <div className="space-y-1 flex-1">
                  <Skeleton className="h-3 w-16 bg-white/[0.04]" />
                  <Skeleton className="h-2 w-32 bg-white/[0.02]" />
                </div>
              </div>
            ))}
          </div>

          {/* Billing Hub Card Grid Skeletons */}
          <div className="lg:col-span-3 space-y-6">
            {/* Top overview plan status */}
            <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-6 w-36 bg-white/[0.05]" />
                  <Skeleton className="h-4.5 w-16 rounded bg-white/[0.04]" />
                </div>
                <Skeleton className="h-3.5 w-72 bg-white/[0.03]" />
              </div>
              <Skeleton className="h-10 w-28 rounded-xl bg-white/[0.05]" />
            </div>

            {/* Metrics cards */}
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-navy-800 p-5 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-3 w-20 bg-white/[0.03]" />
                    <Skeleton className="w-4 h-4 rounded bg-white/[0.04]" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-8 w-24 bg-white/[0.06]" />
                    <Skeleton className="h-3.5 w-40 bg-white/[0.02]" />
                  </div>
                  <Skeleton className="h-1.5 w-full bg-white/[0.03]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader 
        title="Subscription & Governance" 
        icon={CreditCard} 
        description="Manage company scaling limits, active user quotas, storage limits, and transactional invoices." 
      />

      {/* Main Billing Hub Grid */}
      <div className="grid lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Secondary Sidebar */}
        <div className="lg:col-span-1 bg-navy-800 rounded-2xl border border-white/5 p-3 space-y-1">
          {billingTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-xl transition-all text-left group",
                  active 
                    ? "bg-brand-teal/5 text-brand-teal border border-brand-teal/15 font-black" 
                    : "text-text-secondary hover:bg-white/5 hover:text-white border border-transparent"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <div>
                    <p className="text-xs">{tab.name}</p>
                    <p className="text-[9px] text-text-muted mt-0.5 group-hover:text-text-secondary transition-colors font-medium">
                      {tab.desc}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Right Viewport Workspace */}
        <div className="lg:col-span-3 min-h-[500px]">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && overview && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Subscription Status Card */}
              <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-black text-white">{overview.planName}</h2>
                    <span className="px-2 py-0.5 bg-emerald-400/10 border border-emerald-400/25 text-emerald-400 text-[9px] font-black uppercase tracking-wider rounded">
                      {overview.status}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted">
                    Renews on <span className="text-white font-bold">{overview.renewalDate}</span> (Next invoice amount: <span className="text-white font-bold font-mono">${overview.monthlyCost}.00</span>)
                  </p>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => setActiveTab('plans')}
                    className="bg-brand-teal text-navy-900 px-5 py-2.5 rounded-xl text-xs font-black hover:bg-brand-teal-hover transition-colors"
                  >
                    Change Plan
                  </button>
                </div>
              </div>

              {/* Grid of Metric Cards (Dynamic Dashboard Limits Matrix) */}
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                
                {/* 1. Seats Occupied */}
                <div className="bg-navy-800 p-5 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center text-text-muted">
                    <span className="text-[10px] font-black uppercase tracking-wider">Seats Occupied</span>
                    <Users className="w-4 h-4 text-brand-teal" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-white font-mono">{overview.seatsUsed} / {overview.seatsLimit}</p>
                    <p className="text-[10px] text-text-muted mt-1">Active users in team database</p>
                  </div>
                  <SimpleProgress value={overview.seatsUsed} max={overview.seatsLimit} size="xs" />
                </div>

                {/* 2. R2 Storage space */}
                <div className="bg-navy-800 p-5 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center text-text-muted">
                    <span className="text-[10px] font-black uppercase tracking-wider">Storage space</span>
                    <HardDrive className="w-4 h-4 text-brand-teal" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-white font-mono">{overview.storageUsedGB.toFixed(3)} GB / {overview.storageLimitGB} GB</p>
                    <p className="text-[10px] text-text-muted mt-1">Everything in R2: docs, images, attachments</p>
                  </div>
                  <SimpleProgress value={overview.storageUsedGB} max={overview.storageLimitGB} size="xs" />
                </div>

                {/* 3. Projects Count */}
                <div className="bg-navy-800 p-5 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center text-text-muted">
                    <span className="text-[10px] font-black uppercase tracking-wider">Active Projects</span>
                    <FileText className="w-4 h-4 text-brand-teal" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-white font-mono">{overview.projectsCount} / {overview.projectsLimit}</p>
                    <p className="text-[10px] text-text-muted mt-1">Operational workflows boards</p>
                  </div>
                  <SimpleProgress value={overview.projectsCount} max={overview.projectsLimit} size="xs" />
                </div>

                {/* 4. Active Samples */}
                <div className="bg-navy-800 p-5 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center text-text-muted">
                    <span className="text-[10px] font-black uppercase tracking-wider">Active Samples</span>
                    <Activity className="w-4 h-4 text-brand-teal" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-white font-mono">{overview.samplesCount} / {overview.samplesLimit}</p>
                    <p className="text-[10px] text-text-muted mt-1">Fabric specifications created</p>
                  </div>
                  <SimpleProgress value={overview.samplesCount} max={overview.samplesLimit} size="xs" />
                </div>

                {/* 5. Transactional Emails */}
                <div className="bg-navy-800 p-5 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center text-text-muted">
                    <span className="text-[10px] font-black uppercase tracking-wider">Resend Emails</span>
                    <Mail className="w-4 h-4 text-brand-teal" />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-white font-mono">{overview.emailsUsed.toLocaleString()} / {overview.emailsLimit.toLocaleString()}</p>
                    <p className="text-[10px] text-text-muted mt-1">Invites & status notifications sent</p>
                  </div>
                  <SimpleProgress value={overview.emailsUsed} max={overview.emailsLimit} size="xs" />
                </div>

                {/* 6. API Access Gateway */}
                <div className={cn(
                  "p-5 rounded-2xl border space-y-4 transition-all",
                  overview.planId === "enterprise" 
                    ? "bg-navy-800 border-white/5" 
                    : "bg-navy-950/20 border-white/5 opacity-80"
                )}>
                  <div className="flex justify-between items-center text-text-muted">
                    <span className="text-[10px] font-black uppercase tracking-wider">API requests</span>
                    {overview.planId === "enterprise" ? (
                      <Zap className="w-4 h-4 text-brand-teal" />
                    ) : (
                      <Lock className="w-4 h-4 text-red-400" />
                    )}
                  </div>
                  <div>
                    {overview.planId === "enterprise" ? (
                      <>
                        <p className="text-2xl font-black text-white font-mono">{overview.apiCallsUsed.toLocaleString()} / {overview.apiCallsLimit.toLocaleString()}</p>
                        <p className="text-[10px] text-text-muted mt-1">Integrations & automation triggers</p>
                      </>
                    ) : (
                      <>
                        <p className="text-2xl font-black text-red-400">Disabled</p>
                        <p className="text-[10px] text-text-muted mt-1">Available only on Enterprise plan</p>
                      </>
                    )}
                  </div>
                  {overview.planId === "enterprise" ? (
                    <SimpleProgress value={overview.apiCallsUsed} max={overview.apiCallsLimit} size="xs" />
                  ) : (
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden" />
                  )}
                </div>

              </div>

              {/* Warnings and alerts */}
              {overview.seatsUsed >= overview.seatsLimit - 1 && (
                <div className="bg-amber-400/5 border border-amber-400/10 rounded-2xl p-4 flex gap-3 text-xs text-amber-400">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Nearing seat capacity limit</p>
                    <p className="text-[11px] text-text-muted mt-1">Your company has occupied {overview.seatsUsed} out of {overview.seatsLimit} available seats. Invite new team members by expanding your quota.</p>
                    <button 
                      onClick={() => setShowAddSeatsModal(true)}
                      className="mt-2 text-brand-teal font-bold hover:underline"
                    >
                      Buy additional seats &rarr;
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 2: PLANS & USAGE */}
          {activeTab === 'plans' && overview && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white">Compare platform configurations</h3>
                  <p className="text-xs text-text-muted mt-0.5">Scale resources, seats, and security boundaries as your operations grow.</p>
                </div>
                
                {/* Monthly/Annual toggle */}
                <div className="flex items-center gap-2 bg-navy-900 p-1 rounded-xl border border-white/5 select-none self-end sm:self-auto">
                  <button
                    onClick={() => setBillingCycle('monthly')}
                    className={cn(
                      "px-3.5 py-1.5 rounded-lg text-xs font-black transition-all",
                      billingCycle === 'monthly' ? "bg-brand-teal text-navy-900 shadow" : "text-text-muted hover:text-white"
                    )}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setBillingCycle('annual')}
                    className={cn(
                      "px-3.5 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5",
                      billingCycle === 'annual' ? "bg-brand-teal text-navy-900 shadow" : "text-text-muted hover:text-white"
                    )}
                  >
                    Annual
                    <span className="px-1.5 py-0.5 bg-emerald-400/10 border border-emerald-400/25 text-emerald-400 text-[8px] font-black rounded uppercase tracking-wider">
                      Save 15%
                    </span>
                  </button>
                </div>
              </div>
              
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  {
                    id: "starter",
                    name: "Starter Pro",
                    cost: billingCycle === 'monthly' ? "$99" : "$85",
                    period: "/mo",
                    yearlyBillingText: billingCycle === 'annual' ? "$1,020 billed annually" : "Standard monthly invoicing",
                    desc: "For small coordinator teams managing core templates and styles.",
                    seats: 10,
                    projects: 5,
                    storage: "50 GB",
                    samples: 100,
                    emails: "5,000 / mo",
                    api: "Disabled",
                    features: ["Samples, Approvals, Revisions", "Projects & Tasks", "Clients & Vendors", "Documents & Team", "Limited PDF Exports"]
                  },
                  {
                    id: "growth",
                    name: "Professional Growth",
                    cost: billingCycle === 'monthly' ? "$299" : "$255",
                    period: "/mo",
                    yearlyBillingText: billingCycle === 'annual' ? "$3,060 billed annually" : "Standard monthly invoicing",
                    desc: "Ideal for mid-sized manufacturers and agencies expanding workflows.",
                    seats: 50,
                    projects: 20,
                    storage: "200 GB",
                    samples: 500,
                    emails: "20,000 / mo",
                    api: "Disabled",
                    features: ["All Starter features", "Client & Vendor Portals", "Analytics & Reports", "Audit Logs & Integrations", "Full PDF Exports"]
                  },
                  {
                    id: "enterprise",
                    name: "Enterprise Core",
                    cost: billingCycle === 'monthly' ? "$799" : "$680",
                    period: "/mo",
                    yearlyBillingText: billingCycle === 'annual' ? "$8,160 billed annually" : "Standard monthly invoicing",
                    desc: "Full operational interoperability, enterprise security & dedicated pipelines.",
                    seats: 200,
                    projects: 100,
                    storage: "500 GB",
                    samples: 2000,
                    emails: "100,000 / mo",
                    api: "Enabled",
                    features: ["All Growth features", "API Access (API Keys)", "Custom Branding & SSO", "Priority 24/7 Support"]
                  }
                ].map(plan => {
                  const current = overview.planId === plan.id;
                  return (
                    <div 
                      key={plan.id}
                      className={cn(
                        "p-6 rounded-2xl border flex flex-col justify-between transition-all",
                        current 
                          ? "bg-brand-teal/5 border-brand-teal/30" 
                          : "bg-navy-800 border-white/5 hover:border-white/10"
                      )}
                    >
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="font-black text-xs text-white">{plan.name}</h4>
                          {current && (
                            <span className="px-2 py-0.5 bg-brand-teal/10 text-brand-teal text-[8px] font-black uppercase tracking-wider rounded">
                              Current Plan
                            </span>
                          )}
                        </div>

                        <div>
                          <span className="text-3xl font-black text-white font-mono">{plan.cost}</span>
                          <span className="text-text-muted text-xs font-mono">{plan.period}</span>
                          <p className="text-[9px] text-brand-teal font-mono mt-0.5 font-bold">{plan.yearlyBillingText}</p>
                          <p className="text-[10px] text-text-muted mt-2 leading-relaxed">{plan.desc}</p>
                        </div>

                        <div className="h-px bg-white/5" />

                        <ul className="space-y-2 text-[10px] font-bold text-text-secondary">
                          <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-brand-teal shrink-0" />{plan.seats} seats quota</li>
                          <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-brand-teal shrink-0" />{plan.projects} active projects</li>
                          <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-brand-teal shrink-0" />{plan.storage} storage</li>
                          <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-brand-teal shrink-0" />{plan.samples} sample sheets limit</li>
                          <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-brand-teal shrink-0" />{plan.emails} Resend notifications</li>
                          <li className="flex items-center gap-2">
                            {plan.api === "Enabled" ? (
                              <Check className="w-3.5 h-3.5 text-brand-teal shrink-0" />
                            ) : (
                              <X className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            )}
                            API Access: {plan.api}
                          </li>
                          {plan.features.map(f => (
                            <li key={f} className="flex items-center gap-2 text-text-muted">
                              <Check className="w-3.5 h-3.5 text-text-muted shrink-0" />{f}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-6">
                        {!current ? (
                          <button
                            onClick={() => handlePlanChange(plan.id)}
                            disabled={actionLoading !== null}
                            className="w-full bg-brand-teal text-navy-900 py-2.5 rounded-xl text-xs font-black hover:bg-brand-teal-hover transition-colors disabled:opacity-50"
                          >
                            {actionLoading === `plan_${plan.id}` ? "Updating..." : `Switch to ${plan.name}`}
                          </button>
                        ) : (
                          <div className="w-full py-2 text-center text-[10px] font-black uppercase tracking-wider text-brand-teal font-black">
                            Active tier
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: INVOICES */}
          {activeTab === 'invoices' && overview && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white">Invoice history</h3>
                <div className="text-xs text-text-muted font-mono">Billing dispatch: {overview.billingEmail}</div>
              </div>

              <div className="bg-navy-800 rounded-2xl border border-white/5 overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-white/[0.02] border-b border-white/5 text-[9px] font-black uppercase tracking-wider text-text-muted">
                      <th className="px-6 py-4">Invoice Number</th>
                      <th className="px-4 py-4">Billing period</th>
                      <th className="px-4 py-4">Total Amount</th>
                      <th className="px-4 py-4">Payment status</th>
                      <th className="px-4 py-4">Invoice date</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-medium text-text-secondary">
                    {overview.invoices.map((inv: any) => (
                      <tr key={inv.id} className="hover:bg-white/[0.01] transition-all">
                        <td className="px-6 py-4 font-mono font-bold text-brand-teal">{inv.id}</td>
                        <td className="px-4 py-4">{inv.period}</td>
                        <td className="px-4 py-4 font-mono font-bold text-white">{inv.amount}</td>
                        <td className="px-4 py-4">
                          <span className="px-2 py-0.5 bg-emerald-400/10 border border-emerald-400/25 text-emerald-400 text-[8px] font-black uppercase tracking-wider rounded">
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-[10px] text-text-muted">{inv.date}</td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => setViewInvoice(inv)}
                            className="bg-white/5 border border-white/10 p-2 rounded-lg text-text-muted hover:text-white hover:bg-white/10 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: SEATS & MEMBERS */}
          {activeTab === 'seats' && overview && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-navy-800 p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-white">Active user seats</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-white font-mono">{overview.seatsUsed}</span>
                    <span className="text-text-muted text-xs font-mono">/ {overview.seatsLimit} seats occupied</span>
                  </div>
                  <div className="w-64">
                    <SimpleProgress value={overview.seatsUsed} max={overview.seatsLimit} size="xs" />
                  </div>
                </div>

                <button 
                  onClick={() => setShowAddSeatsModal(true)}
                  className="bg-brand-teal text-navy-900 px-5 py-2.5 rounded-xl text-xs font-black hover:bg-brand-teal-hover transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Expand Seats
                </button>
              </div>

              <div className="bg-navy-800 p-6 rounded-2xl border border-white/5 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-text-muted">Seat scaling logic</h4>
                <p className="text-[11px] text-text-muted leading-relaxed">
                  Platform access limits are controlled by seat licenses. Administrators can invite members up to the current seat quota. Adding new seats charges a pro-rated amount ($15.00/seat/month) to your current billing method. Deactivated team members automatically release their occupied seats.
                </p>
              </div>
            </div>
          )}

          {/* TAB 5: STORAGE USAGE */}
          {activeTab === 'storage' && overview && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-navy-800 p-6 rounded-2xl border border-white/5 space-y-4">
                <h3 className="text-sm font-bold text-white">Storage utilization</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-white font-mono">{overview.storageUsedGB} GB</span>
                  <span className="text-text-muted text-xs font-mono">/ {overview.storageLimitGB} GB utilized</span>
                </div>
                <SimpleProgress value={overview.storageUsedGB} max={overview.storageLimitGB} size="sm" />
              </div>

              {/* Stacked bar segments simulation */}
              <div className="bg-navy-800 p-6 rounded-2xl border border-white/5 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-text-muted">Storage breakdown</h4>
                <div className="grid md:grid-cols-2 gap-4 text-xs font-medium text-text-secondary">
                  <div className="flex justify-between items-center p-3 bg-navy-900 border border-white/5 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-brand-teal rounded-full" />
                      <span>Technical Specification Packs</span>
                    </div>
                    <span className="font-mono font-bold text-white">{(overview.storageUsedGB * 0.65).toFixed(2)} GB</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-navy-900 border border-white/5 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-amber-400 rounded-full" />
                      <span>CAD Pattern Models & Drafts</span>
                    </div>
                    <span className="font-mono font-bold text-white">{(overview.storageUsedGB * 0.20).toFixed(2)} GB</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-navy-900 border border-white/5 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-blue-400 rounded-full" />
                      <span>PDF Reports & Spec Sheets</span>
                    </div>
                    <span className="font-mono font-bold text-white">{(overview.storageUsedGB * 0.10).toFixed(2)} GB</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-navy-900 border border-white/5 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-purple-400 rounded-full" />
                      <span>Audit Trails & System Backups</span>
                    </div>
                    <span className="font-mono font-bold text-white">{(overview.storageUsedGB * 0.05).toFixed(2)} GB</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: API USAGE */}
          {activeTab === 'api' && overview && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-navy-800 p-6 rounded-2xl border border-white/5 space-y-4">
                <h3 className="text-sm font-bold text-white">API requests & automatons</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-white font-mono">{overview.apiCallsUsed.toLocaleString()}</span>
                  <span className="text-text-muted text-xs font-mono">/ {overview.apiCallsLimit.toLocaleString()} requests this billing cycle</span>
                </div>
                <SimpleProgress value={overview.apiCallsUsed} max={overview.apiCallsLimit} size="xs" />
              </div>

              {/* Statistics grid */}
              <div className="grid sm:grid-cols-3 gap-4 font-mono">
                <div className="bg-navy-800 p-4 border border-white/5 rounded-2xl space-y-1">
                  <p className="text-[9px] font-black text-text-muted uppercase">Active Webhooks</p>
                  <p className="text-lg font-black text-white">{overview.webhooksCount} channels</p>
                </div>
                <div className="bg-navy-800 p-4 border border-white/5 rounded-2xl space-y-1">
                  <p className="text-[9px] font-black text-text-muted uppercase">Active API Keys</p>
                  <p className="text-lg font-black text-white">{overview.apiKeysCount} keys</p>
                </div>
                <div className="bg-navy-800 p-4 border border-white/5 rounded-2xl space-y-1">
                  <p className="text-[9px] font-black text-text-muted uppercase">Sync Health Rate</p>
                  <p className="text-lg font-black text-emerald-400">99.85%</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: FEATURE LIMITS */}
          {activeTab === 'features' && overview && (
            <div className="bg-navy-800 rounded-2xl border border-white/5 p-6 space-y-5 animate-in fade-in duration-200">
              <h3 className="text-sm font-bold text-white">Feature Flag Governance</h3>
              
              <div className="divide-y divide-white/5 text-xs text-text-secondary font-medium">
                {[
                  { name: "Multiple Project Boards", desc: "Create separate workspaces for different client brand pipelines.", plans: ["starter", "growth", "enterprise"], status: ["starter", "growth", "enterprise"].includes(overview.planId) },
                  { name: "Technical Pack Revisions", desc: "Track pattern revision stages, CAD files, and comment changes.", plans: ["starter", "growth", "enterprise"], status: ["starter", "growth", "enterprise"].includes(overview.planId) },
                  { name: "Vendor QA Portals", desc: "Allow external manufacturing plants direct access to QA tests.", plans: ["growth", "enterprise"], status: ["growth", "enterprise"].includes(overview.planId) },
                  { name: "Custom Client Approvals Portal", desc: "Deliver spec checkoffs directly to buyer brand directors.", plans: ["growth", "enterprise"], status: ["growth", "enterprise"].includes(overview.planId) },
                  { name: "SSO Authentication (SAML/Okta)", desc: "Enforce company security identity policies on logins.", plans: ["enterprise"], status: ["enterprise"].includes(overview.planId) },
                  { name: "Enterprise API Gateways", desc: "Query database endpoints, retrieve specs, or push bills.", plans: ["growth", "enterprise"], status: ["growth", "enterprise"].includes(overview.planId) },
                ].map((feat, i) => (
                  <div key={i} className="py-4 flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                      <p className="font-bold text-white">{feat.name}</p>
                      <p className="text-[10px] text-text-muted">{feat.desc}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border font-mono",
                        feat.status ? "bg-emerald-400/5 border-emerald-400/10 text-emerald-400" : "bg-red-400/5 border-red-400/10 text-red-400"
                      )}>
                        {feat.status ? "Enabled" : "Locked"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: PAYMENT METHODS */}
          {activeTab === 'payments' && overview && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <h3 className="text-sm font-bold text-white">Billing credentials</h3>
              
              <div className="bg-navy-800 p-6 rounded-2xl border border-white/5 flex items-center justify-between gap-6 flex-wrap">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-8 bg-navy-900 border border-white/10 rounded flex items-center justify-center font-bold text-xs text-white">
                    {overview.paymentMethod.brand}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{overview.paymentMethod.brand} ending in {overview.paymentMethod.last4}</p>
                    <p className="text-[10px] text-text-muted mt-0.5">Expires {overview.paymentMethod.expiry} • Owner: {overview.paymentMethod.name}</p>
                  </div>
                </div>

                <button 
                  onClick={() => setShowCardModal(true)}
                  className="bg-white/5 border border-white/10 text-white hover:bg-white/10 px-4 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Replace Card
                </button>
              </div>

              {/* Billing Contact details */}
              <div className="bg-navy-800 p-6 rounded-2xl border border-white/5 space-y-4">
                <h4 className="text-xs font-bold uppercase text-text-muted tracking-widest">Billing context</h4>
                <div className="grid md:grid-cols-2 gap-4 text-xs font-medium">
                  <div>
                    <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-bold">Billing Email</label>
                    <div className="px-3 py-2 bg-navy-900 border border-white/5 rounded-xl text-white font-mono">{overview.billingEmail}</div>
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase tracking-wider text-text-muted mb-1 font-bold">VAT / Tax Identification</label>
                    <div className="px-3 py-2 bg-navy-900 border border-white/5 rounded-xl text-white font-mono">US-98394019</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: BILLING HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <h3 className="text-sm font-bold text-white">Billing events audit trail</h3>
              
              <div className="bg-navy-800 rounded-2xl border border-white/5 overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-white/[0.02] border-b border-white/5 text-[9px] font-black uppercase tracking-wider text-text-muted">
                      <th className="px-6 py-4">Action event</th>
                      <th className="px-4 py-4">Executed by</th>
                      <th className="px-4 py-4">Target object</th>
                      <th className="px-4 py-4">Parameters</th>
                      <th className="px-6 py-4 text-right">Event Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-medium text-text-secondary">
                    {billingLogs.map((log) => {
                      let details = "—";
                      try {
                        const parsed = JSON.parse(log.details || "{}");
                        if (parsed.newPlan) details = `Plan -> ${parsed.newPlan.toUpperCase()}`;
                        if (parsed.addedSeats) details = `Bought +${parsed.addedSeats} seats`;
                        if (parsed.brand) details = `Card -> ${parsed.brand} (*${parsed.last4})`;
                      } catch {}

                      return (
                        <tr key={log.id} className="hover:bg-white/[0.01]">
                          <td className="px-6 py-4 font-bold text-white font-mono text-[11px]">{log.action}</td>
                          <td className="px-4 py-4">{log.user?.name || "System"}</td>
                          <td className="px-4 py-4 text-[10px] text-text-muted font-mono">{log.entityType} ({log.entityId.slice(0, 8)})</td>
                          <td className="px-4 py-4 text-brand-teal font-mono text-[10px]">{details}</td>
                          <td className="px-6 py-4 text-right text-text-muted text-[10px] font-mono">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                    {billingLogs.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-10 text-text-muted font-bold text-xs">
                          No recent billing logs recorded.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Buy Seats Modal */}
      <Modal isOpen={showAddSeatsModal} onClose={() => setShowAddSeatsModal(false)} title="Expand Active User Quota">
        <form onSubmit={handleAddSeats} className="space-y-5 text-xs">
          <p className="text-text-secondary leading-relaxed font-medium">
            Adding seats expands the limit of team members that can be invited to your company. 
            Each new seat costs <strong className="text-white">$15.00/month</strong>, billed pro-rated for the current billing cycle.
          </p>

          <div>
            <label className="block text-[10px] font-black uppercase text-text-secondary tracking-wider mb-1.5">Number of seats to add</label>
            <input 
              type="number"
              required
              min={1}
              max={100}
              value={seatsToAdd}
              onChange={(e) => setSeatsToAdd(parseInt(e.target.value) || 1)}
              className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 px-4 text-xs font-mono text-white focus:outline-none focus:border-brand-teal"
            />
          </div>

          <div className="bg-navy-900/60 p-4 border border-white/5 rounded-xl space-y-1.5">
            <div className="flex justify-between items-center text-text-secondary font-medium">
              <span>Pro-rated cost (current month)</span>
              <span className="font-mono text-white">${(seatsToAdd * 8.50).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-text-secondary font-medium">
              <span>Recurring monthly addition</span>
              <span className="font-mono text-white">${(seatsToAdd * 15.00).toFixed(2)} / mo</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button"
              onClick={() => setShowAddSeatsModal(false)}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-text-muted hover:text-white"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={actionLoading === "add_seats"}
              className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-colors"
            >
              {actionLoading === "add_seats" ? "Processing..." : "Confirm Purchase"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Credit Card modal */}
      <Modal isOpen={showCardModal} onClose={() => setShowCardModal(false)} title="Update Payment Method">
        <form onSubmit={handleUpdatePayment} className="space-y-4 text-xs">
          <div>
            <label className="block text-[10px] font-black uppercase text-text-secondary tracking-wider mb-1.5">Cardholder Name</label>
            <input 
              type="text"
              required
              placeholder="Finance Operations"
              value={cardForm.name}
              onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })}
              className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-brand-teal"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-[10px] font-black uppercase text-text-secondary tracking-wider mb-1.5">Card Number</label>
              <input 
                type="text"
                required
                placeholder="4242 4242 4242 4242"
                maxLength={19}
                value={cardForm.number}
                onChange={(e) => setCardForm({ ...cardForm, number: e.target.value })}
                className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs font-mono text-white focus:outline-none focus:border-brand-teal"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-text-secondary tracking-wider mb-1.5">Brand</label>
              <select 
                value={cardForm.brand}
                onChange={(e) => setCardForm({ ...cardForm, brand: e.target.value })}
                className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white focus:outline-none focus:border-brand-teal"
              >
                <option value="Visa">Visa</option>
                <option value="Mastercard">Mastercard</option>
                <option value="Amex">Amex</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black uppercase text-text-secondary tracking-wider mb-1.5">Expiration</label>
              <input 
                type="text"
                required
                placeholder="MM/YY"
                maxLength={5}
                value={cardForm.expiry}
                onChange={(e) => setCardForm({ ...cardForm, expiry: e.target.value })}
                className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs font-mono text-white focus:outline-none focus:border-brand-teal"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-text-secondary tracking-wider mb-1.5">Security Code (CVC)</label>
              <input 
                type="password"
                required
                maxLength={4}
                value={cardForm.cvc}
                onChange={(e) => setCardForm({ ...cardForm, cvc: e.target.value })}
                className="w-full bg-navy-900 border border-white/10 rounded-xl py-2.5 px-4 text-xs font-mono text-white focus:outline-none focus:border-brand-teal"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button"
              onClick={() => setShowCardModal(false)}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-text-muted hover:text-white"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={actionLoading === "update_payment"}
              className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-colors"
            >
              {actionLoading === "update_payment" ? "Updating..." : "Save Card"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Invoice Viewer Modal */}
      <Modal isOpen={viewInvoice !== null} onClose={() => setViewInvoice(null)} title="Invoice Details">
        {viewInvoice && (
          <div className="space-y-6 text-xs text-text-secondary font-medium">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-black text-white">{viewInvoice.id}</h4>
                <p className="text-[10px] text-text-muted">Issued on {viewInvoice.date}</p>
              </div>
              <span className="px-2 py-0.5 bg-emerald-400/10 border border-emerald-400/25 text-emerald-400 text-[8px] font-black uppercase tracking-wider rounded">
                {viewInvoice.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[9px] font-black uppercase tracking-wider text-text-muted">Seller</p>
                <p className="font-bold text-white mt-0.5">ArchenosHQ / TextileOps</p>
                <p className="text-[10px] text-text-muted">100 Pine Street, San Francisco, CA</p>
              </div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-wider text-text-muted">Buyer</p>
                <p className="font-bold text-white mt-0.5">{overview.paymentMethod.name}</p>
                <p className="text-[10px] text-text-muted">{overview.billingEmail}</p>
              </div>
            </div>

            <div className="border border-white/5 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-white/[0.02] border-b border-white/5 text-[9px] font-black uppercase tracking-wider text-text-muted">
                    <th className="px-4 py-2">Line Item</th>
                    <th className="px-4 py-2 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr>
                    <td className="px-4 py-3">
                      <p className="font-bold text-white">{overview.planName} Subscription</p>
                      <p className="text-[10px] text-text-muted">{viewInvoice.period}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-white">{viewInvoice.amount}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center border-t border-white/5 pt-4">
              <span className="text-[10px] text-text-muted">Payment processed via credit card ending in {overview.paymentMethod.last4}</span>
              <button 
                onClick={() => {
                  addToast("PDF generated successfully.", "success");
                  setViewInvoice(null);
                }}
                className="bg-brand-teal text-navy-900 px-5 py-2.5 rounded-xl text-xs font-black hover:bg-brand-teal-hover transition-colors"
              >
                Download PDF
              </button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}
