"use client";

import React, { useEffect, useState } from 'react';
import { initializePaddle, Paddle } from '@paddle/paddle-js';
import {
  CreditCard,
  Check,
  AlertTriangle
} from 'lucide-react';

import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  getBillingOverview,
  getAvailablePlans,
  getPaddlePortalUrl,
  createCheckoutSession
} from '@/app/actions/billing';
import { Skeleton } from '@/components/ui/skeleton';

export default function BillingPage() {
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [billing, setBilling] = useState<any | null>(null);
  const [isAnnual, setIsAnnual] = useState(true);
  const [paddle, setPaddle] = useState<Paddle>();

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getBillingOverview();
      setBilling(data);
    } catch (err: any) {
      addToast(err.message || "Failed to load billing details", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || "";
    console.log("[Paddle] Initializing with token:", token ? `${token.substring(0, 10)}...` : "EMPTY");
    initializePaddle({
      environment: 'production',
      token: token,
      eventCallback: (event) => {
        console.log("[Paddle Event]", event.name, event);
      },
    }).then(
      (paddleInstance: Paddle | undefined) => {
        if (paddleInstance) {
          console.log("[Paddle] Initialized successfully");
          setPaddle(paddleInstance);
        } else {
          console.error("[Paddle] Initialization returned undefined — token may be invalid");
        }
      }
    ).catch((err) => {
      console.error("[Paddle] Initialization failed:", err);
    });
  }, []);

  const handleUpgrade = async (planId: string) => {
    try {
      if (!paddle) {
        addToast("Billing system is initializing, please wait.", "error");
        return;
      }
      setLoading(true);
      console.log("[Checkout] Creating session for plan:", planId, "interval:", isAnnual ? 'annual' : 'monthly');
      const { transactionId } = await createCheckoutSession(planId, isAnnual ? 'annual' : 'monthly');
      console.log("[Checkout] Transaction created:", transactionId);
      paddle.Checkout.open({ transactionId });
      console.log("[Checkout] Checkout.open called");
    } catch (err: any) {
      console.error("[Checkout] Error:", err);
      addToast(err.message || "Failed to start checkout", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <Skeleton className="h-8 w-40 bg-white/10 mb-2 rounded-lg" />
            <Skeleton className="h-4 w-96 bg-white/5 rounded-lg" />
          </div>
        </div>
        <div className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <Skeleton className="h-96 w-full bg-navy-800 rounded-3xl border border-white/5" />
          </div>
        </div>
      </div>
    );
  }

  if (!billing) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight mb-2">Billing</h1>
          </div>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 p-8 rounded-3xl text-center max-w-lg mx-auto mt-12">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4 opacity-80" />
          <h2 className="text-xl font-bold text-red-500 mb-2">Failed to load billing data</h2>
          <p className="text-red-400/80 text-sm mb-6">Unable to connect to the database. Please check your connection and try again.</p>
          <button onClick={loadData} className="bg-red-500/20 text-red-500 px-6 py-2.5 rounded-xl text-xs font-bold hover:bg-red-500/30 transition-colors">
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight mb-2">Billing & Subscription</h1>
          <p className="text-text-muted text-sm max-w-2xl">
            Manage your plan, limits, and view feature comparisons.
          </p>
        </div>
      </div>

      <div className="bg-navy-800 rounded-3xl border border-white/5 p-8 space-y-8">

        {/* Header */}
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <h2 className="text-xl font-bold">Overview</h2>
            <p className="text-sm text-text-muted mt-2">
              Current Plan: <span className="text-white font-bold capitalize">{billing.planId}</span>
            </p>
            <p className="text-sm text-text-muted mt-1">
              Status: <span className="text-brand-teal font-bold">{billing.status}</span>
            </p>
            {billing.status === 'TRIAL_ACTIVE' && billing.trialDaysRemaining !== null && (
              <p className="text-sm text-orange-400 mt-1 font-bold">Expires in: {billing.trialDaysRemaining} Days</p>
            )}
            {(billing.status === 'ACTIVE' || billing.status === 'PAST_DUE') && billing.currentPeriodEnd && (
              <p className="text-sm text-text-muted mt-1">Next Renewal: {new Date(billing.currentPeriodEnd).toLocaleDateString()}</p>
            )}
          </div>
          <div>
            {billing.status === 'TRIAL_ACTIVE' || billing.status === 'TRIAL_EXPIRED' ? (
              <button onClick={() => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })} className="bg-brand-teal text-navy-900 px-6 py-2.5 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all">
                Upgrade Plan
              </button>
            ) : (
              <button
                onClick={async () => {
                  try {
                    const url = await getPaddlePortalUrl();
                    window.open(url, "_blank");
                  } catch (e: any) {
                    addToast(e.message || "Failed to open subscription portal", "error");
                  }
                }}
                className="bg-white/10 text-white border border-white/20 px-6 py-2.5 rounded-xl font-black text-xs hover:bg-white/15 transition-all"
              >
                Manage Subscription
              </button>
            )}
          </div>
        </div>

        {/* Expired / Near Limits Banners */}
        {billing.status === 'TRIAL_EXPIRED' && (
          <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-orange-400">Your Trial Has Expired</h3>
              <p className="text-xs text-orange-400/80 mt-1">Your workspace is now read-only. Data retained until: {new Date(new Date().getTime() + 45 * 24 * 60 * 60 * 1000).toLocaleDateString()}</p>
            </div>
            <button onClick={() => window.scrollTo({ top: 800, behavior: 'smooth' })} className="bg-orange-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-orange-600 transition-colors">
              Upgrade Now
            </button>
          </div>
        )}
        {billing.storageUsedGB / billing.storageLimitGB > 0.8 && (
          <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-orange-400">Storage Usage Above 80%</h3>
              <p className="text-xs text-orange-400/80 mt-1">You have used {billing.storageUsedGB} GB of your {billing.storageLimitGB} GB limit.</p>
            </div>
            <button onClick={() => window.scrollTo({ top: 800, behavior: 'smooth' })} className="bg-orange-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-orange-600 transition-colors">
              Upgrade Plan
            </button>
          </div>
        )}
        {billing.seatsUsed >= billing.seatsLimit && (
          <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-orange-400">Seat Limit Reached</h3>
              <p className="text-xs text-orange-400/80 mt-1">{billing.seatsUsed} of {billing.seatsLimit} seats used.</p>
            </div>
            <button onClick={() => window.scrollTo({ top: 800, behavior: 'smooth' })} className="bg-orange-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-orange-600 transition-colors">
              Upgrade Plan
            </button>
          </div>
        )}

        {/* 4 Cards Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/5">
          {/* Seats */}
          <div className="bg-navy-900 border border-white/5 p-4 rounded-xl">
            <p className="text-xs font-bold text-white mb-2">Seats</p>
            <p className="text-[10px] text-text-muted mb-3">{billing.seatsUsed} / {billing.seatsLimit === Infinity ? "∞" : billing.seatsLimit} Used</p>
            {billing.seatsLimit !== Infinity && (
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div className="bg-brand-teal h-full" style={{ width: `${Math.min((billing.seatsUsed / billing.seatsLimit) * 100, 100)}%` }}></div>
              </div>
            )}
            {billing.seatsLimit !== Infinity && (
              <p className="text-[10px] text-right mt-1 font-mono text-white/50">{Math.round((billing.seatsUsed / billing.seatsLimit) * 100)}%</p>
            )}
          </div>

          {/* Storage */}
          <div className="bg-navy-900 border border-white/5 p-4 rounded-xl">
            <p className="text-xs font-bold text-white mb-2">Storage</p>
            <p className="text-[10px] text-text-muted mb-3">{billing.storageUsedGB} GB / {billing.storageLimitGB} GB</p>
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <div className="bg-brand-teal h-full" style={{ width: `${Math.min((billing.storageUsedGB / billing.storageLimitGB) * 100, 100)}%` }}></div>
            </div>
            <p className="text-[10px] text-right mt-1 font-mono text-white/50">{Math.round((billing.storageUsedGB / billing.storageLimitGB) * 100)}%</p>
          </div>

          {/* Emails */}
          <div className="bg-navy-900 border border-white/5 p-4 rounded-xl">
            <p className="text-xs font-bold text-white mb-2">Emails</p>
            <p className="text-[10px] text-text-muted mb-3">{billing.emailsUsed.toLocaleString()} / {billing.emailsLimit.toLocaleString()} Used</p>
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <div className="bg-brand-teal h-full" style={{ width: `${Math.min((billing.emailsUsed / billing.emailsLimit) * 100, 100)}%` }}></div>
            </div>
            <p className="text-[10px] text-right mt-1 font-mono text-white/50">{Math.round((billing.emailsUsed / billing.emailsLimit) * 100)}%</p>
          </div>

          {/* API Calls */}
          <div className="bg-navy-900 border border-white/5 p-4 rounded-xl">
            <p className="text-xs font-bold text-white mb-2">API Calls</p>
            {billing.apiCallsLimit === 0 ? (
              <p className="text-[10px] text-text-muted mb-3">Not Available</p>
            ) : (
              <>
                <p className="text-[10px] text-text-muted mb-3">{billing.apiCallsUsed.toLocaleString()} / {billing.apiCallsLimit.toLocaleString()}</p>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div className="bg-brand-teal h-full" style={{ width: `${Math.min((billing.apiCallsUsed / billing.apiCallsLimit) * 100, 100)}%` }}></div>
                </div>
                <p className="text-[10px] text-right mt-1 font-mono text-white/50">{Math.round((billing.apiCallsUsed / billing.apiCallsLimit) * 100)}%</p>
              </>
            )}
          </div>
        </div>

        {/* Current Plan Features (Trial specific logic from prompt) */}
        {billing.planId === 'trial' && (
          <div className="pt-6 border-t border-white/5">
            <h3 className="text-sm font-bold mb-4">Current Plan Features</h3>
            <div className="grid md:grid-cols-2 gap-8 text-xs">
              <div>
                <p className="font-bold text-emerald-400 mb-3">Included</p>
                <ul className="space-y-2 text-white">
                  <li>✓ Sample Workflow</li>
                  <li>✓ Buyer Approvals</li>
                  <li>✓ Client Portal</li>
                  <li>✓ Vendor Portal</li>
                  <li>✓ Production Orders</li>
                  <li>✓ Documents</li>
                  <li>✓ Tasks</li>
                  <li>✓ Audit Logs</li>
                  <li>✓ Email Notifications</li>
                </ul>
              </div>
              <div>
                <p className="font-bold text-red-400 mb-3">Not Included</p>
                <ul className="space-y-2 text-text-muted">
                  <li>✗ API Access</li>
                  <li>✗ Custom Branding</li>
                  <li>✗ Advanced Analytics</li>
                  <li>✗ Advanced Reports</li>
                  <li>✗ Priority Support</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Plan Cards */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pt-6 border-t border-white/5 scroll-mt-8">
          <h3 id="plans" className="text-sm font-bold">Plan Upgrades</h3>
          <div className="flex items-center gap-4 text-sm font-medium mt-4 md:mt-0">
            <span className={!isAnnual ? "text-white" : "text-text-muted"}>Monthly</span>
            <button
              type="button"
              className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-brand-teal focus:ring-offset-2 focus:ring-offset-navy-900"
              onClick={() => setIsAnnual(!isAnnual)}
            >
              <span className="sr-only">Toggle annual billing</span>
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute mx-auto h-5 w-10 rounded-full transition-colors duration-200 ease-in-out ${isAnnual ? 'bg-brand-teal' : 'bg-navy-600'}`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-0 inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition-transform duration-200 ease-in-out ${isAnnual ? 'translate-x-6' : 'translate-x-1'}`}
              />
            </button>
            <span className={isAnnual ? "text-white" : "text-text-muted"}>Annually</span>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-6 pt-2">

          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6 flex flex-col">
            <h4 className="text-lg font-bold text-white mb-2">Starter</h4>
            <p className="text-2xl font-black mb-2">{isAnnual ? '$89' : '$99'}<span className="text-xs text-text-muted font-medium">/mo</span></p>
            <p className="text-[10px] text-text-muted mb-6">For small manufacturers starting to centralize workflows.</p>
            <ul className="text-xs text-text-muted space-y-2 mb-6 flex-1">
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 10 user seats</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 5 active projects</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 50 GB storage</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 5,000 emails/mo</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 5M API calls/mo</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> Limited PDF exports</li>
            </ul>
            <button onClick={() => handleUpgrade('starter')} className="w-full bg-white/10 text-white py-2.5 rounded-xl font-bold text-xs hover:bg-white/20 transition-all">
              Get Started
            </button>
          </div>

          <div className="bg-brand-teal/10 border border-brand-teal/30 rounded-2xl p-6 flex flex-col relative overflow-hidden shadow-[0_0_40px_rgba(0,209,193,0.1)]">
            <div className="absolute top-0 right-0 bg-brand-teal text-navy-900 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-lg">Most Popular</div>
            <h4 className="text-lg font-bold text-brand-teal mb-2">Growth</h4>
            <p className="text-2xl font-black mb-2">{isAnnual ? '$269' : '$299'}<span className="text-xs text-brand-teal/60 font-medium">/mo</span></p>
            <p className="text-[10px] text-text-muted mb-6">For mid-sized teams. Our most popular and recommended plan.</p>
            <ul className="text-xs text-text-muted space-y-2 mb-6 flex-1">
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 50 user seats</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 20 active projects</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 200 GB storage</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 20,000 emails/mo</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 50M API calls/mo</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> Client & vendor portals</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> Analytics & reports</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> Full PDF exports</li>
            </ul>
            <button onClick={() => handleUpgrade('growth')} className="w-full bg-brand-teal text-navy-900 py-2.5 rounded-xl font-black text-xs hover:bg-brand-teal-hover transition-all shadow-lg shadow-brand-teal/20">
              Get Started
            </button>
          </div>

          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6 flex flex-col">
            <h4 className="text-lg font-bold text-white mb-2">Enterprise</h4>
            <p className="text-2xl font-black mb-2">{isAnnual ? '$719' : '$799'}<span className="text-xs text-text-muted font-medium">/mo</span></p>
            <p className="text-[10px] text-text-muted mb-6">For larger manufacturers with multi-location operations.</p>
            <ul className="text-xs text-text-muted space-y-2 mb-6 flex-1">
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 200 user seats</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 100 active projects</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 500 GB storage</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 100,000 emails/mo</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> 200M API calls/mo</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> API access (API keys)</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> Custom branding</li>
              <li className="flex items-center gap-2"><Check className="w-3 h-3 text-emerald-400" /> Priority 24/7 support</li>
            </ul>
            <button onClick={() => handleUpgrade('enterprise')} className="w-full bg-white/10 text-white py-2.5 rounded-xl font-bold text-xs hover:bg-white/20 transition-all">
              Get Started
            </button>
          </div>
        </div>

        {/* Compare Plans Table */}
        <h3 className="text-sm font-bold pt-6 border-t border-white/5">Compare Plans</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse whitespace-nowrap">
            <thead>
              <tr>
                <th className="py-3 px-4 border-b border-white/5 font-black text-text-secondary uppercase">Feature</th>
                <th className="py-3 px-4 border-b border-white/5 font-black text-white uppercase text-center">Trial</th>
                <th className="py-3 px-4 border-b border-white/5 font-black text-white uppercase text-center">Starter</th>
                <th className="py-3 px-4 border-b border-white/5 font-black text-white uppercase text-center">Growth</th>
                <th className="py-3 px-4 border-b border-white/5 font-black text-brand-teal uppercase text-center">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-3 px-4 border-b border-white/5 font-medium text-white">Seats</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">3</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">10</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">50</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">200</td>
              </tr>
              <tr>
                <td className="py-3 px-4 border-b border-white/5 font-medium text-white">Storage</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">1 GB</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">50 GB</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">200 GB</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">500 GB</td>
              </tr>
              <tr>
                <td className="py-3 px-4 border-b border-white/5 font-medium text-white">Emails</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">250</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">5,000</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">20,000</td>
                <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted">100,000</td>
              </tr>
              {['Sample Workflow', 'Buyer Approvals', 'Client Portal', 'Vendor Portal', 'Production Orders', 'Documents', 'Tasks', 'Audit Logs'].map(feature => (
                <tr key={feature}>
                  <td className="py-3 px-4 border-b border-white/5 font-medium text-white">{feature}</td>
                  <td className="py-3 px-4 border-b border-white/5 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="py-3 px-4 border-b border-white/5 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="py-3 px-4 border-b border-white/5 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                  <td className="py-3 px-4 border-b border-white/5 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                </tr>
              ))}
              {['API Access', 'Custom Branding', 'Advanced Analytics', 'Advanced Reports', 'Priority Support'].map(feature => (
                <tr key={feature}>
                  <td className="py-3 px-4 border-b border-white/5 font-medium text-white">{feature}</td>
                  <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted/30">✗</td>
                  <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted/30">✗</td>
                  <td className="py-3 px-4 border-b border-white/5 text-center text-text-muted/30">✗</td>
                  <td className="py-3 px-4 border-b border-white/5 text-center text-emerald-400"><Check className="w-4 h-4 mx-auto" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
