"use client";

import { useState } from 'react';
import { Plug, Key, Webhook, Copy, Eye, EyeOff, RefreshCw, Check, ExternalLink, Zap, Database, Mail, Cloud } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/utils';

const integrations = [
  { id: 'paddle', name: 'Paddle', desc: 'Billing & Subscriptions', icon: CreditCardIcon, status: 'connected', color: 'text-emerald-400' },
  { id: 'aws-s3', name: 'AWS S3', desc: 'File storage', icon: Cloud, status: 'connected', color: 'text-amber-400' },
  { id: 'resend', name: 'Resend', desc: 'Email delivery', icon: Mail, status: 'connected', color: 'text-blue-400' },
  { id: 'slack', name: 'Slack', desc: 'Team notifications', icon: Zap, status: 'available', color: 'text-emerald-400' },
  { id: 'erp', name: 'ERP System', desc: 'Enterprise resource planning', icon: Database, status: 'available', color: 'text-rose-400' },
];

function CreditCardIcon(props: any) {
  return <Zap {...props} />;
}

const apiKeys = [
  { name: 'Production Key', key: 'txops_prod_sk_...4f8a', created: 'Mar 15, 2026', lastUsed: '2 hours ago' },
  { name: 'Staging Key', key: 'txops_test_sk_...9b2c', created: 'Apr 1, 2026', lastUsed: '3 days ago' },
];

const webhooks = [
  { url: 'https://hooks.example.com/textileops', events: ['approval.created', 'approval.updated'], status: 'active' },
  { url: 'https://api.internal.co/webhook', events: ['sample.created'], status: 'active' },
];

export default function IntegrationsPage() {
  const [showKey, setShowKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="API & Integrations" icon={Plug} description="Connect TextileOps with your existing tools and workflows." />

      {/* Connected Integrations */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3">Integrations</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {integrations.map((int) => (
            <div key={int.id} className="bg-navy-800 p-4 rounded-xl border border-white/5 hover:border-white/10 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={cn("p-2 rounded-lg bg-white/5", int.color)}><int.icon className="w-4 h-4" /></div>
                  <div>
                    <h3 className="text-sm font-bold">{int.name}</h3>
                    <p className="text-[10px] text-text-muted">{int.desc}</p>
                  </div>
                </div>
                <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-bold",
                  int.status === 'connected' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-white/5 text-text-muted'
                )}>
                  {int.status === 'connected' ? 'Connected' : 'Available'}
                </span>
              </div>
              <button className={cn("w-full py-2 rounded-lg text-xs font-bold transition-all",
                int.status === 'connected' ? 'bg-white/5 text-text-muted hover:text-white hover:bg-white/10' : 'bg-brand-teal text-navy-900 hover:bg-brand-teal-hover'
              )}>
                {int.status === 'connected' ? 'Configure' : 'Connect'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* API Keys */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted flex items-center gap-2"><Key className="w-3.5 h-3.5" />API Keys</h2>
          <button className="text-brand-teal text-[11px] font-bold hover:underline">Generate New Key</button>
        </div>
        <div className="bg-navy-800 rounded-xl border border-white/5 divide-y divide-white/5">
          {apiKeys.map((ak) => (
            <div key={ak.name} className="px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold">{ak.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <code className="text-[10px] font-mono text-text-muted bg-navy-900 px-2 py-0.5 rounded">
                    {showKey === ak.name ? 'txops_prod_sk_live_a1b2c3d4e5f6g7h8' : ak.key}
                  </code>
                  <button onClick={() => setShowKey(showKey === ak.name ? null : ak.name)} className="text-text-muted hover:text-white">
                    {showKey === ak.name ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </button>
                  <button onClick={() => copyKey(ak.key)} className="text-text-muted hover:text-brand-teal">
                    {copied ? <Check className="w-3 h-3 text-brand-teal" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-text-muted">Created: {ak.created}</p>
                <p className="text-[10px] text-text-muted">Last used: {ak.lastUsed}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Webhooks */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted flex items-center gap-2"><Webhook className="w-3.5 h-3.5" />Webhooks</h2>
          <button className="text-brand-teal text-[11px] font-bold hover:underline">Add Webhook</button>
        </div>
        <div className="bg-navy-800 rounded-xl border border-white/5 divide-y divide-white/5">
          {webhooks.map((wh, i) => (
            <div key={i} className="px-4 py-3 flex items-center justify-between">
              <div>
                <code className="text-xs font-mono text-text-secondary">{wh.url}</code>
                <div className="flex gap-1.5 mt-1.5">
                  {wh.events.map((e) => (
                    <span key={e} className="px-2 py-0.5 bg-white/5 rounded text-[9px] font-mono text-text-muted">{e}</span>
                  ))}
                </div>
              </div>
              <span className="px-2 py-0.5 bg-emerald-400/10 text-emerald-400 rounded-full text-[9px] font-bold">Active</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
