'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle,
  Menu,
  X
} from 'lucide-react';

const plans = [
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
    features: ["200 user seats", "100 active projects", "500 GB storage", "100,000 emails/mo", "200M API calls/mo", "API access (API keys)", "Custom branding & SSO", "Priority 24/7 support"]
  }
];

export default function PricingPage() {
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
            <Link href="/#product" className="hover:text-brand-teal transition-colors">Product</Link>
            <Link href="/#features" className="hover:text-brand-teal transition-colors">Features</Link>
            <Link href="/pricing" className="text-brand-teal transition-colors">Pricing</Link>
            <Link href="/blog" className="hover:text-brand-teal transition-colors">Blog</Link>
            <Link href="/pricing/trial" className="hover:text-brand-teal transition-colors">Free Trial</Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-6">
              <Link href="/login" className="text-[15px] font-semibold hover:text-brand-teal transition-colors">Login</Link>
              <Link href="/trial" className="bg-gradient-to-r from-brand-teal to-[#2563EB] text-white px-5 py-2.5 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all transform hover:scale-105">
                Start Free Trial
              </Link>
            </div>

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
              <Link href="/#product" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Product</Link>
              <Link href="/#features" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Features</Link>
              <Link href="/pricing" onClick={() => setIsMenuOpen(false)} className="text-brand-teal">Pricing</Link>
              <Link href="/blog" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Blog</Link>
              <Link href="/pricing/trial" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Free Trial</Link>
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

      <main className="pt-40 pb-28">
        <div className="max-w-7xl mx-auto px-8 md:px-12">
          <div className="text-center mb-20">
            <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">Pricing Plans</span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Built for Modern Manufacturing</h1>
            <p className="text-lg text-text-muted max-w-2xl mx-auto mb-10">Choose the plan that best fits your production scale and team size.</p>

            <div className="flex items-center justify-center gap-4 text-sm font-medium">
              <span className={!isAnnual ? "text-white" : "text-text-muted"}>Monthly</span>
              <button
                type="button"
                className="relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-brand-teal focus:ring-offset-2 focus:ring-offset-navy-900"
                onClick={() => setIsAnnual(!isAnnual)}
              >
                <span className="sr-only">Toggle annual billing</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute h-full w-full rounded-md bg-transparent"
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute mx-auto h-6 w-12 rounded-full transition-colors duration-200 ease-in-out ${isAnnual ? 'bg-brand-teal' : 'bg-navy-600'}`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-0 inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition-transform duration-200 ease-in-out ${isAnnual ? 'translate-x-7' : 'translate-x-1'}`}
                />
              </button>
              <span className={isAnnual ? "text-white" : "text-text-muted"}>
                Annually <span className="text-brand-teal text-xs ml-1">(Save 10%)</span>
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-20">
            {plans.map((plan, i) => (
              <div key={i} className={`p-10 rounded-2xl border ${plan.featured ? 'border-brand-teal bg-brand-teal/5 scale-105 z-10' : 'border-navy-600 bg-navy-800'} relative flex flex-col transition-all duration-500 hover:translate-y-[-8px]`}>
                {plan.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-teal text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider">Most Popular</span>}
                <h3 className="text-[20px] font-semibold mb-2">{plan.name}</h3>
                <div className="text-5xl font-black mb-1">{isAnnual ? plan.price.annual : plan.price.monthly}<span className="text-sm text-text-muted font-normal">/mo</span></div>
                {isAnnual ? (
                  <div className="text-sm text-brand-teal font-medium mb-4">{plan.annualCharged}</div>
                ) : (
                  <div className="text-sm text-transparent font-medium mb-4">Billed monthly</div>
                )}
                <p className="text-sm text-text-muted mb-10 leading-relaxed min-h-[48px]">{plan.desc}</p>
                <ul className="space-y-5 mb-10 flex-1">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-4 text-sm font-medium">
                      <CheckCircle className="w-5 h-5 text-brand-teal shrink-0" />
                      <span className="text-text-secondary">{f}</span>
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-3.5 px-6 rounded-xl font-semibold text-[15px] transition-all ${plan.featured ? 'bg-gradient-to-r from-brand-teal to-[#2563EB] text-white hover:from-[#2563EB] hover:to-[#1D4ED8]' : 'border border-navy-600 bg-transparent text-text-primary hover:bg-navy-800'}`}>
                  Get Started Now
                </button>
              </div>
            ))}
          </div>

          {/* Comparison Callout */}
          <div className="bg-navy-800 border border-white/5 p-12 rounded-3xl text-center max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">Need a custom enterprise solution?</h2>
            <p className="text-text-muted mb-8 max-w-xl mx-auto">For organizations requiring on-premise deployment, custom integrations, or white-labeled portals.</p>
            <Link href="/contact" className="inline-flex items-center gap-2 text-brand-teal font-bold hover:underline">
              Contact our sales team
              <CheckCircle className="w-4 h-4" />
            </Link>
          </div>
        </div>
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
                <li><Link href="/#product" className="hover:text-brand-teal">Overview</Link></li>
                <li><Link href="/#features" className="hover:text-brand-teal">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-brand-teal">Pricing</Link>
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
