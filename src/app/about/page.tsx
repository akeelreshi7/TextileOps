'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Target,
  Users,
  ClipboardCheck,
  Factory,
  Zap,
  GraduationCap,
  TrendingUp,
  MinusCircle,
  ShieldCheck,
  Eye,
  Menu,
  X,
  CheckCircle2
} from 'lucide-react';

export default function AboutPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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
            <Link href="/pricing" className="hover:text-brand-teal transition-colors">Pricing</Link>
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
              <Link href="/pricing" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Pricing</Link>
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
          {/* Page Hero Header */}
          <div className="text-center mb-20 relative">
            <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">
              Our Story
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-white via-white to-text-secondary bg-clip-text text-transparent">
              Built for textile teams <span className="text-brand-teal">tired of chaos</span>
            </h1>
            <p className="text-lg text-text-muted max-w-3xl mx-auto leading-relaxed">
              TextileOps was created to solve a simple but costly problem: managing fabric samples and approvals shouldn’t rely on endless emails, spreadsheets, and manual tracking.
            </p>
          </div>

          {/* Intro Section */}
          <div className="max-w-3xl mx-auto text-center text-lg text-text-secondary leading-relaxed mb-24 border-l-4 border-brand-teal/30 pl-6 py-2">
            <p>
              As textile businesses grow, the complexity of handling sample requests, revisions, and client approvals increases — but the tools haven’t evolved. <strong>We built TextileOps to change that.</strong>
            </p>
          </div>

          {/* Mission & Target Column */}
          <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
            <div className="bg-navy-800 border border-white/5 p-10 rounded-3xl relative overflow-hidden h-full flex flex-col justify-center">
              <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-brand-teal/5 blur-[80px] rounded-full pointer-events-none" />
              <div className="w-12 h-12 rounded-full bg-brand-teal/10 flex items-center justify-center text-brand-teal mb-6">
                <Target className="w-6 h-6" />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-4 tracking-tight">Our Mission</h2>
              <p className="text-text-muted text-sm leading-relaxed mb-6">
                To bring clarity and speed to textile sampling workflows. We believe textile manufacturers should spend less time chasing approvals and more time delivering quality products.
              </p>
              <p className="text-text-muted text-sm leading-relaxed">
                TextileOps replaces fragmented processes with a single, reliable system — so teams can move faster, reduce errors, and close more business.
              </p>
            </div>

            <div className="h-full flex flex-col justify-between gap-6">
              {[
                {
                  icon: <Zap className="w-5 h-5" />,
                  title: "Faster adoption",
                  desc: "Designed specifically to model standard textile flows, meaning immediate team understanding without complex setup."
                },
                {
                  icon: <GraduationCap className="w-5 h-5" />,
                  title: "Less training required",
                  desc: "A clean, intuitive interface that looks like modern software, not legacy systems, leading to zero friction."
                },
                {
                  icon: <TrendingUp className="w-5 h-5" />,
                  title: "Immediate impact",
                  desc: "Accelerate your approval cycle from days to hours, keeping production lines moving and reducing waste."
                }
              ].map((item, i) => (
                <div key={i} className="bg-navy-800/40 border border-white/5 p-6 rounded-2xl flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-xl bg-brand-teal/10 flex items-center justify-center text-brand-teal shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-1">{item.title}</h3>
                    <p className="text-xs text-text-muted leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Who It's For Grid */}
          <div className="bg-navy-800/30 border border-white/5 rounded-3xl p-10 md:p-12 mb-24">
            <div className="text-center mb-12">
              <span className="inline-block px-2.5 py-0.5 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold uppercase tracking-wider mb-3">
                Who It's For
              </span>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Built for mid-sized manufacturers</h2>
              <p className="text-sm text-text-muted max-w-xl mx-auto mt-2">
                We work with textile and upholstery manufacturers managing high volumes of samples and complex client requests.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Users className="w-6 h-6 text-brand-teal" />,
                  role: "Sales Teams",
                  desc: "Handling high-volume client requests with speed, accuracy, and clear expectations."
                },
                {
                  icon: <ClipboardCheck className="w-6 h-6 text-brand-teal" />,
                  role: "Coordinators",
                  desc: "Managing the delicate balance of brand approvals, revision tracking, and production timelines."
                },
                {
                  icon: <Factory className="w-6 h-6 text-brand-teal" />,
                  role: "Production Teams",
                  desc: "Preparing for manufacturing with clear, error-free technical specifications and version history."
                }
              ].map((role, i) => (
                <div key={i} className="bg-navy-900 border border-white/5 p-8 rounded-2xl text-center flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-6">
                    {role.icon}
                  </div>
                  <h3 className="font-bold text-lg mb-2">{role.role}</h3>
                  <p className="text-xs text-text-muted leading-relaxed">{role.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Our Core Approach */}
          <div className="mb-20">
            <div className="text-center mb-12">
              <span className="inline-block px-2.5 py-0.5 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold uppercase tracking-wider mb-3">
                Our Philosophy
              </span>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Simplicity, clarity, and reliability</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <MinusCircle className="w-8 h-8 text-brand-teal" />,
                  title: "No unnecessary features",
                  desc: "We focus on building features that solve real workflow bottlenecks without adding bloat."
                },
                {
                  icon: <ShieldCheck className="w-8 h-8 text-brand-teal" />,
                  title: "No hidden complexity",
                  desc: "An intuitive system that works exactly how you expect, maintaining complete history automatically."
                },
                {
                  icon: <Eye className="w-8 h-8 text-brand-teal" />,
                  title: "Looking Ahead",
                  desc: "Continuously improving to become the single operating hub for your textile operations."
                }
              ].map((value, i) => (
                <div key={i} className="bg-navy-800 border border-white/5 p-8 rounded-2xl flex flex-col items-center text-center">
                  <div className="mb-6">{value.icon}</div>
                  <h3 className="font-bold text-lg mb-2">{value.title}</h3>
                  <p className="text-xs text-text-muted leading-relaxed">{value.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Final CTA */}
          <div className="bg-gradient-to-r from-navy-800 via-navy-800/80 to-navy-800 border border-navy-600 rounded-2xl p-10 md:p-14 text-center max-w-4xl mx-auto relative overflow-hidden">
            <div className="absolute -inset-4 bg-brand-teal/10 blur-3xl rounded-2xl -z-10 opacity-20" />
            <h2 className="text-3xl font-bold mb-4">Ready to operate with clarity?</h2>
            <p className="text-text-muted text-sm mb-8 max-w-xl mx-auto">
              Stop managing samples in messy email chains and fragmented sheets. Start using TextileOps today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/trial" className="bg-gradient-to-r from-brand-teal to-[#2563EB] text-white px-8 py-3.5 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all">
                Start Free Trial
              </Link>
              <Link href="/contact" className="border border-navy-600 bg-transparent text-text-primary px-8 py-3.5 rounded-xl font-semibold text-[15px] hover:bg-navy-800 transition-all">
                Contact Sales
              </Link>
            </div>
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
