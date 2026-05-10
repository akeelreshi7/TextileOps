"use client";

import { useState } from 'react';
import { HelpCircle, Search, ChevronDown, BookOpen, MessageCircle, Mail, Keyboard, ExternalLink, FileText } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/utils';

const faqs = [
  { cat: 'Getting Started', q: 'How do I create my first sample?', a: 'Navigate to Sample Library, click "Add Sample", fill in the fabric details, and upload photos.' },
  { cat: 'Getting Started', q: 'How do approvals work?', a: 'Create an approval from the Approval Center by selecting a sample and client. The approval follows your configured workflow steps.' },
  { cat: 'Getting Started', q: 'Can I import samples from Excel?', a: 'Yes! Use the Bulk Upload Manager. We support CSV and Excel formats.' },
  { cat: 'Approvals', q: 'How do I request a revision?', a: 'Open the approval detail page, click "Request Revision", add notes, and submit.' },
  { cat: 'Approvals', q: 'What happens when an approval is overdue?', a: 'Overdue approvals are highlighted in red. Team members receive email notifications.' },
  { cat: 'Team', q: 'What roles are available?', a: 'Admin, Coordinator, Sales, Production, QA, and Client roles are supported.' },
  { cat: 'Team', q: 'Can clients view all samples?', a: 'No. Clients only see samples and approvals explicitly shared with them.' },
];

const shortcuts = [
  { keys: ['⌘', 'K'], desc: 'Open global search' },
  { keys: ['⌘', 'N'], desc: 'New sample' },
  { keys: ['1-6'], desc: 'Navigate sections' },
  { keys: ['Esc'], desc: 'Close modal' },
];

const resources = [
  { title: 'Documentation', desc: 'Platform guides & API reference', icon: BookOpen },
  { title: 'Contact Support', desc: 'Help within 4 hours', icon: MessageCircle },
  { title: 'Email Support', desc: 'support@textileops.com', icon: Mail },
  { title: 'Changelog', desc: 'Latest updates', icon: FileText },
];

export default function HelpPage() {
  const [search, setSearch] = useState('');
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const cats = [...new Set(faqs.map(f => f.cat))];
  const filtered = faqs.filter(f => !search || f.q.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Help Center" icon={HelpCircle} description="Find answers, learn shortcuts, and get support." />
      <div className="relative max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search help articles..." className="w-full bg-navy-800 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-brand-teal/50" />
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {cats.map((cat) => (
            <div key={cat}>
              <h3 className="text-sm font-bold mb-2 text-text-secondary">{cat}</h3>
              <div className="space-y-1">
                {filtered.filter(f => f.cat === cat).map((item) => (
                  <div key={item.q} className="bg-navy-800 rounded-xl border border-white/5 overflow-hidden">
                    <button onClick={() => setOpenFaq(openFaq === item.q ? null : item.q)} className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/[0.02]">
                      <span className="text-xs font-bold">{item.q}</span>
                      <ChevronDown className={cn("w-4 h-4 text-text-muted transition-transform", openFaq === item.q && "rotate-180")} />
                    </button>
                    {openFaq === item.q && <div className="px-4 pb-3 text-[11px] text-text-muted leading-relaxed border-t border-white/5 pt-3">{item.a}</div>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-5">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3">Resources</h2>
            <div className="space-y-2">
              {resources.map((r) => (
                <div key={r.title} className="flex items-center gap-3 p-3 bg-navy-800 rounded-xl border border-white/5 hover:border-white/10 transition-all group cursor-pointer">
                  <div className="p-2 rounded-lg bg-white/5 group-hover:bg-brand-teal/10"><r.icon className="w-4 h-4 text-text-muted group-hover:text-brand-teal" /></div>
                  <div><p className="text-xs font-bold group-hover:text-brand-teal">{r.title}</p><p className="text-[10px] text-text-muted">{r.desc}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3 flex items-center gap-2"><Keyboard className="w-3.5 h-3.5" />Keyboard Shortcuts</h2>
            <div className="bg-navy-800 rounded-xl border border-white/5 p-3 space-y-2">
              {shortcuts.map((s) => (
                <div key={s.desc} className="flex items-center justify-between">
                  <span className="text-[11px] text-text-muted">{s.desc}</span>
                  <div className="flex gap-1">{s.keys.map((k) => <kbd key={k} className="px-1.5 py-0.5 bg-navy-900 border border-white/10 rounded text-[9px] font-mono font-bold">{k}</kbd>)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
