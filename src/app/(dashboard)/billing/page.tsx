"use client";

import { useState } from 'react';
import {
  CreditCard,
  Check,
  ArrowUpRight,
  Download,
  Zap,
  Shield,
  Users,
  HardDrive,
  FileText
} from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { SimpleProgress } from '@/components/ui/progress-bar';
import { cn } from '@/lib/utils';

const plans = [
  {
    name: 'Starter',
    price: '$49',
    period: '/mo',
    description: 'For small teams getting started',
    features: ['5 team members', '100 samples', '5 GB storage', 'Basic analytics', 'Email support'],
    isCurrent: true,
  },
  {
    name: 'Professional',
    price: '$149',
    period: '/mo',
    description: 'For growing manufacturing teams',
    features: ['25 team members', 'Unlimited samples', '50 GB storage', 'Advanced analytics', 'Priority support', 'API access', 'Audit logs'],
    isCurrent: false,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large-scale operations',
    features: ['Unlimited team', 'Unlimited everything', '500 GB storage', 'Custom analytics', 'Dedicated support', 'Full API', 'SSO/SAML', 'Custom integrations'],
    isCurrent: false,
  },
];

const usageMetrics = [
  { label: 'Team Members', used: 1, limit: 5, icon: Users },
  { label: 'Storage', used: 0, limit: 5, unit: 'GB', icon: HardDrive },
  { label: 'Samples', used: 0, limit: 100, icon: FileText },
  { label: 'API Calls (this month)', used: 0, limit: 1000, icon: Zap },
];

const invoices: any[] = [];

export default function BillingPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Billing & Subscription"
        icon={CreditCard}
        description="Manage your plan, usage, and payment history."
      />

      {/* Current Plan + Usage */}
      <div className="grid lg:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={cn(
              "p-5 rounded-xl border transition-all",
              plan.isCurrent
                ? "bg-brand-teal/5 border-brand-teal/30"
                : "bg-navy-800 border-white/5 hover:border-white/10"
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold">{plan.name}</h3>
              {plan.isCurrent && (
                <span className="px-2 py-0.5 bg-brand-teal/10 text-brand-teal text-[9px] font-bold rounded-full uppercase tracking-widest">
                  Current Plan
                </span>
              )}
            </div>
            <div className="mb-2">
              <span className="text-2xl font-bold">{plan.price}</span>
              <span className="text-text-muted text-sm">{plan.period}</span>
            </div>
            <p className="text-[11px] text-text-muted mb-4">{plan.description}</p>
            <ul className="space-y-1.5 mb-4">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-[11px] text-text-secondary">
                  <Check className={cn("w-3 h-3 flex-shrink-0", plan.isCurrent ? "text-brand-teal" : "text-text-muted")} />
                  {f}
                </li>
              ))}
            </ul>
            {!plan.isCurrent && (
              <button className={cn(
                "w-full py-2 rounded-lg text-xs font-bold transition-all",
                plan.name === 'Enterprise'
                  ? "bg-white/5 text-white hover:bg-white/10"
                  : "bg-brand-teal text-navy-900 hover:bg-brand-teal-hover"
              )}>
                {plan.name === 'Enterprise' ? 'Contact Sales' : 'Upgrade'}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Usage */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3">Usage This Period</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {usageMetrics.map((metric) => (
            <div key={metric.label} className="bg-navy-800 p-4 rounded-xl border border-white/5">
              <div className="flex items-center gap-2 mb-2">
                <metric.icon className="w-3.5 h-3.5 text-text-muted" />
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{metric.label}</span>
              </div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-lg font-bold tabular-nums">
                  {metric.unit ? metric.used : metric.used.toLocaleString()}
                </span>
                <span className="text-[11px] text-text-muted">
                  {metric.limit === Infinity ? 'Unlimited' : `/ ${metric.unit ? metric.limit + ' ' + metric.unit : metric.limit.toLocaleString()}`}
                </span>
              </div>
              {metric.limit !== Infinity && (
                <SimpleProgress value={metric.used} max={metric.limit} size="xs" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Invoices */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3">Invoice History</h2>
        <div className="bg-navy-800 rounded-xl border border-white/5 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5">
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Invoice</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Period</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Amount</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Status</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">Date</th>
                <th className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-4 py-3 text-xs font-mono text-brand-teal">{inv.id}</td>
                  <td className="px-4 py-3 text-xs font-bold">{inv.period}</td>
                  <td className="px-4 py-3 text-xs tabular-nums">{inv.amount}</td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[9px] font-bold",
                      inv.status === 'Paid' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-amber-400/10 text-amber-400'
                    )}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[11px] text-text-muted">{inv.date}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="text-brand-teal hover:text-brand-teal-hover opacity-0 group-hover:opacity-100 transition-all">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
