'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  MailWarning,
  PackageSearch,
  AlertCircle,
  Clock,
  AlertTriangle,
  CheckCircle,
  Sparkles,
  Layers,
  Workflow,
  GitBranch,
  UserCheck,
  FileText,
  CalendarDays,
  Rocket,
  Menu,
  X
} from 'lucide-react';

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAnnual, setIsAnnual] = useState(true);

  return (
    <div className="min-h-screen bg-navy-900 text-white selection:bg-brand-teal selection:text-navy-900">

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-navy-900/80 backdrop-blur-md border-b border-navy-600 h-[72px]">
        <div className="max-w-7xl mx-auto px-8 md:px-12 h-full flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight shrink-0">
            <div className="relative w-8 h-8 shrink-0">
              <Image
                src="/logo.svg"
                alt="TextileOps Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="whitespace-nowrap">Textile<span className="text-brand-teal">Ops</span></div>
          </Link>

          <nav className="hidden lg:flex gap-8 items-center text-[15px] font-medium text-text-secondary">
            <Link href="#product" className="hover:text-brand-teal transition-colors">Product</Link>
            <Link href="#features" className="hover:text-brand-teal transition-colors">Features</Link>
            <Link href="pricing" className="hover:text-brand-teal transition-colors">Pricing</Link>
            <Link href="/blog" className="hover:text-brand-teal transition-colors">Blog</Link>
            <Link href="#trial" className="hover:text-brand-teal transition-colors">Free Trial</Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-6">
              <Link href="/login" className="text-[15px] font-semibold hover:text-brand-teal transition-colors">Login</Link>
              <Link href="/trial" className="bg-gradient-to-r from-brand-teal to-[#2563EB] text-white px-5 py-2.5 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all transform hover:scale-105">
                Start Free Trial
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 text-text-secondary hover:text-brand-teal transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 right-0 bg-navy-800 border-b border-navy-600 py-6 px-6 space-y-6 shadow-2xl animate-in slide-in-from-top duration-300">
            <nav className="flex flex-col gap-4 text-lg font-medium">
              <Link href="#product" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Product</Link>
              <Link href="#features" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Features</Link>
              <Link href="pricing" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Pricing</Link>
              <Link href="/blog" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Blog</Link>
              <Link href="#trial" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Free Trial</Link>
              <hr className="border-navy-600" />
              <Link href="/login" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Login</Link>
            </nav>
            <Link
              href="/trial"
              onClick={() => setIsMenuOpen(false)}
              className="block w-full bg-gradient-to-r from-brand-teal to-[#2563EB] text-white text-center py-3 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8]"
            >
              Start Free Trial
            </Link>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative pt-40 pb-28 overflow-hidden">
          <div className="max-w-7xl mx-auto px-8 md:px-12 text-center relative z-10">
            <h1 className="text-[38px] md:text-[64px] font-bold leading-[1.1] tracking-[-2px] mb-8 max-w-4xl mx-auto">
              Textile<span className="text-brand-teal">Ops</span> — The Operating System for <span className="text-brand-teal">Fabric Sampling</span> & Approvals
            </h1>
            <p className="text-[20px] font-normal leading-[1.7] text-text-secondary mb-12 max-w-[700px] mx-auto">
              Stop chasing emails and lost samples. Manage requests, approvals, and revisions in one place — and close deals faster.
            </p>
            <div className="flex flex-col sm:flex-row gap-5 justify-center">
              <Link href="/trial" className="bg-gradient-to-r from-brand-teal to-[#2563EB] text-white px-8 py-3.5 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all transform hover:scale-105">
                Start 7-Day Free Trial
              </Link>
              <Link href="/pricing/trial" className="border border-navy-600 bg-transparent text-text-primary px-8 py-3.5 rounded-xl font-semibold text-[15px] hover:bg-navy-800 transition-all">
                Learn More
              </Link>
            </div>
          </div>
          <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-brand-teal/5 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-[1px] bg-gradient-to-r from-transparent via-brand-teal/50 to-transparent opacity-30" />
        </section>

        {/* Problem Section */}
        <section id="product" className="py-28 bg-navy-800/50">
          <div className="max-w-7xl mx-auto px-8 md:px-12">
            <div className="text-center mb-20">
              <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">The Challenge</span>
              <h2 className="text-[32px] md:text-[42px] font-bold leading-[1.2] tracking-[-1px]">Your sample process is costing you deals.</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { icon: <MailWarning className="w-8 h-8 text-brand-teal mb-6" />, title: "Endless email chains", desc: "Scattered conversations make it impossible to track the latest status or client feedback." },
                { icon: <PackageSearch className="w-8 h-8 text-brand-teal mb-6" />, title: "Lost or delayed samples", desc: "Physical samples go missing or sit on desks while production waits for approval." },
                { icon: <AlertCircle className="w-8 h-8 text-brand-teal mb-6" />, title: "Confusing revisions", desc: "Multiple versions of spec sheets lead to production errors and wasted materials." },
                { icon: <Clock className="w-8 h-8 text-brand-teal mb-6" />, title: "Slow client approvals", desc: "Waiting days for a simple 'yes' or 'no' slows down your entire production cycle." }
              ].map((item, index) => (
                <div key={index} className="bg-navy-700 p-8 rounded-2xl border border-navy-600 hover:border-brand-teal/50 transition-all group">
                  {item.icon}
                  <h3 className="text-[20px] font-semibold mb-3">{item.title}</h3>
                  <p className="text-[#A1A1AA] text-[15px] leading-[1.7]">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-20 text-center flex items-center justify-center gap-3 text-lg font-semibold text-brand-teal">
              <AlertTriangle className="w-6 h-6" />
              <span>This creates delays, mistakes, and lost revenue.</span>
            </div>
          </div>
        </section>

        {/* Solution Section */}
        <section className="py-28">
          <div className="max-w-7xl mx-auto px-8 md:px-12">
            <div className="grid lg:grid-cols-2 gap-20 items-center">
              <div>
                <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">The Solution</span>
                <h2 className="text-[32px] md:text-[42px] font-bold leading-[1.2] tracking-[-1px] mb-10">Everything in one system.</h2>
                <div className="space-y-8">
                  {[
                    "Track every sample request from initiation to final delivery.",
                    "Manage approvals & revisions with a clear, timestamped history.",
                    "Generate spec sheets instantly with all technical data pre-populated.",
                    "Give clients a clean approval portal for a professional experience."
                  ].map((text, i) => (
                    <div key={i} className="flex gap-4 items-start">
                      <CheckCircle className="w-5 h-5 text-brand-teal shrink-0 mt-1" />
                      <p className="text-[15px] text-text-secondary leading-relaxed">{text}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-12 flex items-center gap-3 text-base font-bold">
                  <Sparkles className="w-5 h-5 text-brand-teal" />
                  <span>No more chaos. Just clarity.</span>
                </div>
              </div>
              <div className="relative">
                <Image
                  src="/hero-bg.png"
                  alt="TextileOps Dashboard"
                  width={800}
                  height={600}
                  className="rounded-2xl border border-navy-600 w-full h-auto"
                />
                <div className="absolute -inset-4 bg-brand-teal/20 blur-3xl rounded-2xl -z-10 opacity-20" />
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-28 bg-navy-800/50">
          <div className="max-w-7xl mx-auto px-8 md:px-12">
            <div className="text-center mb-20">
              <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">Capabilities</span>
              <h2 className="text-[32px] md:text-[42px] font-bold leading-[1.2] tracking-[-1px]">Built for textile teams.</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { icon: <Layers className="w-8 h-8 text-brand-teal mb-6" />, title: "Sample tracking", desc: "Real-time visibility into every sample's location and status in the pipeline." },
                { icon: <Workflow className="w-8 h-8 text-brand-teal mb-6" />, title: "Approval workflows", desc: "Automated notifications and escalations to keep the process moving forward." },
                { icon: <GitBranch className="w-8 h-8 text-brand-teal mb-6" />, title: "Version control", desc: "Never work off an outdated spec sheet again. One source of truth for every revision." },
                { icon: <UserCheck className="w-8 h-8 text-brand-teal mb-6" />, title: "Client portal", desc: "A branded space for your clients to view, comment on, and approve fabric samples." },
                { icon: <FileText className="w-8 h-8 text-brand-teal mb-6" />, title: "PDF spec generation", desc: "Export professional-grade spec sheets and technical packages in a single click." }
              ].map((item, index) => (
                <div key={index} className="bg-navy-700 p-10 rounded-2xl border border-navy-600 hover:border-brand-teal/50 transition-all">
                  {item.icon}
                  <h3 className="text-[20px] font-semibold mb-4">{item.title}</h3>
                  <p className="text-[#A1A1AA] text-[15px] leading-[1.7]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Value Section */}
        <section className="py-28">
          <div className="max-w-7xl mx-auto px-8 md:px-12">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 text-center">
              {[
                { stat: "15-30h", label: "Saved per week per operator" },
                { stat: "40%", label: "Faster production cycles" },
                { stat: "0", label: "Costly revision mistakes" },
                { stat: "98%", label: "Client satisfaction rate" }
              ].map((item, i) => (
                <div key={i}>
                  <div className="text-5xl font-black text-brand-teal mb-4 tracking-tighter">{item.stat}</div>
                  <p className="text-text-muted font-medium text-base">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-28">
          <div className="max-w-7xl mx-auto px-8 md:px-12">
            <div className="text-center mb-20">
              <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">Pricing</span>
              <h2 className="text-[32px] md:text-[42px] font-bold leading-[1.2] tracking-[-1px] mb-8">Simple, transparent plans.</h2>
              
              <div className="flex items-center justify-center gap-4">
                <span className={`text-[15px] font-bold ${!isAnnual ? 'text-white' : 'text-text-muted'}`}>Monthly</span>
                <button
                  onClick={() => setIsAnnual(!isAnnual)}
                  className="w-14 h-7 rounded-full bg-navy-600 relative transition-colors focus:outline-none"
                >
                  <div className={`absolute top-1 w-5 h-5 rounded-full bg-brand-teal transition-transform duration-300 ${isAnnual ? 'translate-x-8' : 'translate-x-1'}`} />
                </button>
                <div className="flex items-center gap-2">
                  <span className={`text-[15px] font-bold ${isAnnual ? 'text-white' : 'text-text-muted'}`}>Annually</span>
                  <span className="bg-brand-teal/10 text-brand-teal text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">Save 10%</span>
                </div>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  name: "Starter",
                  price: { monthly: "$99", annual: "$89" },
                  annualCharged: "$1,068/year",
                  desc: "For small manufacturers starting to centralize workflows.",
                  features: ["10 user seats", "5 active projects", "50 GB storage", "5,000 emails/mo", "5M API calls/mo", "Limited PDF exports"]
                },
                {
                  name: "Growth",
                  price: { monthly: "$299", annual: "$269" },
                  annualCharged: "$3,228/year",
                  desc: "For mid-sized teams. Our most popular and recommended plan.",
                  features: ["50 user seats", "20 active projects", "200 GB storage", "20,000 emails/mo", "50M API calls/mo", "Client & vendor portals", "Analytics & reports", "Full PDF exports"],
                  featured: true
                },
                {
                  name: "Enterprise",
                  price: { monthly: "$799", annual: "$719" },
                  annualCharged: "$8,628/year",
                  desc: "For larger manufacturers with multi-location operations.",
                  features: ["200 user seats", "100 active projects", "500 GB storage", "100,000 emails/mo", "200M API calls/mo", "API access (API keys)", "Custom branding", "Priority 24/7 support"]
                }
              ].map((plan, i) => (
                <div key={i} className={`p-8 rounded-2xl border ${plan.featured ? 'border-brand-teal bg-brand-teal/5' : 'border-navy-600 bg-navy-800'} relative flex flex-col`}>
                  {plan.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-teal text-navy-900 px-3 py-1 rounded-full text-[10px] font-black uppercase">Most Popular</span>}
                  <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  <div className="text-4xl font-black mb-1">{isAnnual ? plan.price.annual : plan.price.monthly}<span className="text-sm text-text-muted font-normal">/mo</span></div>
                  {isAnnual ? (
                    <div className="text-sm text-brand-teal font-medium mb-4">{plan.annualCharged}</div>
                  ) : (
                    <div className="text-sm text-transparent font-medium mb-4">Billed monthly</div>
                  )}
                  <p className="text-sm text-text-muted mb-8 leading-relaxed">{plan.desc}</p>
                  <ul className="space-y-4 mb-8 flex-1">
                    {plan.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-3 text-sm">
                        <CheckCircle className="w-4 h-4 text-brand-teal shrink-0" />
                        <span className="text-text-secondary">{f}</span>
                      </li>
                    ))}
                  </ul>
                  <button className={`w-full py-3.5 px-6 rounded-xl font-semibold text-[15px] transition-all ${plan.featured ? 'bg-gradient-to-r from-brand-teal to-[#2563EB] text-white hover:from-[#2563EB] hover:to-[#1D4ED8]' : 'border border-navy-600 bg-transparent text-text-primary hover:bg-navy-800'}`}>
                    Get Started
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Free Trial Section */}
        <section id="trial" className="py-20 bg-navy-800/50">
          <div className="max-w-4xl mx-auto px-8 md:px-12">
            <div className="bg-navy-700 p-10 md:p-14 rounded-2xl border border-navy-600 text-center">
              <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-6">Start for free</span>
              <h2 className="text-2xl md:text-3xl font-bold mb-6">7-Day Free Trial</h2>
              <p className="text-base text-text-muted mb-8 max-w-xl mx-auto">Experience the complete TextileOps workflow before committing to a paid subscription. No credit card required.</p>
              <Link href="/trial" className="inline-flex items-center gap-2.5 bg-gradient-to-r from-brand-teal to-[#2563EB] text-white px-7 py-3.5 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all transform hover:scale-105">
                <Rocket className="w-5 h-5" />
                Start Free Trial
              </Link>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-28 text-center">
          <div className="max-w-7xl mx-auto px-8 md:px-12">
            <h2 className="text-[32px] md:text-[42px] font-bold leading-[1.2] tracking-[-1px] mb-10">Stop managing samples in emails.</h2>
            <div className="flex items-center justify-center gap-2.5 text-lg font-bold text-text-muted mb-12">
              <Rocket className="w-7 h-7 text-brand-teal" />
              <span>Start using TextileOps today.</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/trial" className="bg-gradient-to-r from-brand-teal to-[#2563EB] text-white px-8 py-3.5 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all">
                Start Free Trial
              </Link>
              <Link href="/pricing/trial" className="border border-navy-600 bg-transparent text-text-primary px-8 py-3.5 rounded-xl font-semibold text-[15px] hover:bg-navy-800 transition-all">
                Learn More
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-20 border-t border-white/10 bg-navy-900">
        <div className="max-w-7xl mx-auto px-8 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-20">
            <div className="col-span-2">
              <Link href="/" className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight mb-8 shrink-0">
                <div className="relative w-8 h-8 shrink-0">
                  <Image
                    src="/logo.svg"
                    alt="TextileOps Logo"
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="whitespace-nowrap">Textile<span className="text-brand-teal">Ops</span></div>
              </Link>
              <p className="text-text-muted text-base max-w-sm leading-relaxed">
                The world's leading fabric sampling management system for professional textile teams.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Product</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="#product" className="hover:text-brand-teal">Overview</Link></li>
                <li><Link href="#features" className="hover:text-brand-teal">Features</Link></li>
                <li><Link href="pricing" className="hover:text-brand-teal">Pricing</Link>
                  <Link href="/blog" className="hover:text-brand-teal transition-colors">Blog</Link></li>
                <li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Company</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/about" className="hover:text-brand-teal">About</Link></li>
                <li><Link href="/contact" className="hover:text-brand-teal">Contact</Link></li>
                <li><Link href="/guide" className="hover:text-brand-teal">Guides</Link></li>
                <li><Link href="/blog" className="hover:text-brand-teal">Blog</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Legal</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/privacy" className="hover:text-brand-teal">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-brand-teal">Terms</Link></li>
                <li><Link href="/refund-policy" className="hover:text-brand-teal">Refund Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-12 border-t border-white/5 text-center text-text-muted text-sm">
            <p>&copy; {new Date().getFullYear()} TextileOps. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
