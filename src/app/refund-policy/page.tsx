'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Menu,
  X,
  Search,
  ArrowUp,
  Info,
  ExternalLink,
  ChevronRight,
  Shield,
  FileText,
  HelpCircle,
  BookOpen,
  ArrowUpRight
} from 'lucide-react';

interface TermSection {
  id: string;
  num: number;
  title: string;
  tldr: string;
  keywords: string[];
  searchContent: string;
  content: React.ReactNode;
}

export default function RefundPolicyPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileTocOpen, setIsMobileTocOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('about');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Define the 29 sections of the Terms of Service
  const SECTIONS: TermSection[] = [
    {
      id: "free-trial",
      num: 1,
      title: "Free Trial",
      tldr: "Free Trial terms and conditions.",
      keywords: ["free", "trial"],
      searchContent: "TextileOps may offer a free trial period for eligible organizations We encourage customers to evaluate the platform during the trial period before purchasing a paid subscription Once a paid subscription begins this Refund Policy applies",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">TextileOps may offer a free trial period for eligible organizations.</p>
          <p className="leading-relaxed text-text-secondary">We encourage customers to evaluate the platform during the trial period before purchasing a paid subscription.</p>
          <p className="leading-relaxed text-text-secondary">Once a paid subscription begins, this Refund Policy applies.</p>
        </div>
      )
    },
    {
      id: "monthly-subscriptions",
      num: 2,
      title: "Monthly Subscriptions",
      tldr: "Monthly Subscriptions terms and conditions.",
      keywords: ["monthly", "subscriptions"],
      searchContent: "Monthly subscription fees are billed in advance and are generally nonrefundable You may cancel your subscription at any time Cancellation prevents future renewals but does not result in a refund for the current billing period Your subscription will remain active until the end of the paid billing period",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">Monthly subscription fees are billed in advance and are generally non-refundable.</p>
          <p className="leading-relaxed text-text-secondary">You may cancel your subscription at any time. Cancellation prevents future renewals but does not result in a refund for the current billing period.</p>
          <p className="leading-relaxed text-text-secondary">Your subscription will remain active until the end of the paid billing period.</p>
        </div>
      )
    },
    {
      id: "annual-subscriptions",
      num: 3,
      title: "Annual Subscriptions",
      tldr: "Annual Subscriptions terms and conditions.",
      keywords: ["annual", "subscriptions"],
      searchContent: "Annual subscriptions are billed in advance for the full subscription term If you are a firsttime customer you may request a refund within fourteen 14 calendar days of your initial annual subscription purchase Refund requests submitted after this period are generally not eligible for a refund unless required by applicable law Renewal payments for annual subscriptions are generally nonrefundable",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">Annual subscriptions are billed in advance for the full subscription term.</p>
          <p className="leading-relaxed text-text-secondary">If you are a first-time customer, you may request a refund within fourteen (14) calendar days of your initial annual subscription purchase.</p>
          <p className="leading-relaxed text-text-secondary">Refund requests submitted after this period are generally not eligible for a refund unless required by applicable law.</p>
          <p className="leading-relaxed text-text-secondary">Renewal payments for annual subscriptions are generally non-refundable.</p>
        </div>
      )
    },
    {
      id: "duplicate-charges-billing-errors",
      num: 4,
      title: "Duplicate Charges & Billing Errors",
      tldr: "Duplicate Charges & Billing Errors terms and conditions.",
      keywords: ["duplicate", "charges", "billing", "errors"],
      searchContent: "If you believe you have been charged incorrectly charged multiple times or experienced a billing error please contact us promptly Verified billing errors and duplicate charges will be refunded",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">If you believe you have been charged incorrectly, charged multiple times, or experienced a billing error, please contact us promptly.</p>
          <p className="leading-relaxed text-text-secondary">Verified billing errors and duplicate charges will be refunded.</p>
        </div>
      )
    },
    {
      id: "cancellation",
      num: 5,
      title: "Cancellation",
      tldr: "Cancellation terms and conditions.",
      keywords: ["cancellation"],
      searchContent: "You may cancel your subscription at any time through the customer billing portal or by contacting support Cancellation  Stops future subscription renewals  Does not automatically generate a refund  Does not affect access during the remainder of the current paid period",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">You may cancel your subscription at any time through the customer billing portal or by contacting support.</p>
          <p className="leading-relaxed text-text-secondary">Cancellation:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Stops future subscription renewals.</li>
            <li>Does not automatically generate a refund.</li>
            <li>Does not affect access during the remainder of the current paid period.</li>
          </ul>
        </div>
      )
    },
    {
      id: "non-refundable-situations",
      num: 6,
      title: "Non-Refundable Situations",
      tldr: "Non-Refundable Situations terms and conditions.",
      keywords: ["non", "refundable", "situations"],
      searchContent: "Refunds are generally not provided for  Failure to cancel before renewal  Partial use of a subscription period  Unused features or services  Change of business requirements  User error or misunderstanding of platform functionality  Account suspension resulting from violations of our Terms of Service",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">Refunds are generally not provided for:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Failure to cancel before renewal.</li>
            <li>Partial use of a subscription period.</li>
            <li>Unused features or services.</li>
            <li>Change of business requirements.</li>
            <li>User error or misunderstanding of platform functionality.</li>
            <li>Account suspension resulting from violations of our Terms of Service.</li>
          </ul>
        </div>
      )
    },
    {
      id: "chargebacks",
      num: 7,
      title: "Chargebacks",
      tldr: "Chargebacks terms and conditions.",
      keywords: ["chargebacks"],
      searchContent: "If you experience a billing issue please contact us before initiating a chargeback We reserve the right to suspend or restrict access to accounts associated with unresolved payment disputes while they are being investigated",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">If you experience a billing issue, please contact us before initiating a chargeback.</p>
          <p className="leading-relaxed text-text-secondary">We reserve the right to suspend or restrict access to accounts associated with unresolved payment disputes while they are being investigated.</p>
        </div>
      )
    },
    {
      id: "consumer-rights",
      num: 8,
      title: "Consumer Rights",
      tldr: "Consumer Rights terms and conditions.",
      keywords: ["consumer", "rights"],
      searchContent: "Nothing in this Refund Policy limits any rights that may apply to you under applicable consumer protection laws",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">Nothing in this Refund Policy limits any rights that may apply to you under applicable consumer protection laws.</p>
        </div>
      )
    },
    {
      id: "contact",
      num: 9,
      title: "Contact",
      tldr: "Contact terms and conditions.",
      keywords: ["contact"],
      searchContent: "For billing questions or refund requests Archenos Support textileopsarchenoscommailtotextileopsarchenoscom Website httpswwwtextileopscom",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">For billing questions or refund requests:</p>
          <p className="leading-relaxed text-text-secondary">Archenos</p>
          <p className="leading-relaxed text-text-secondary">Support: <a href="mailto:textileops@archenos.com" className="text-brand-teal hover:underline">textileops@archenos.com</a></p>
          <p className="leading-relaxed text-text-secondary">Website: https://www.textileops.com</p>
        </div>
      )
    }
  ];

  // Intersection Observer for highlighting table of contents
  useEffect(() => {
    if (searchQuery) return; // Disable observer sync during active searching to avoid jumpy highlights

    const observer = new IntersectionObserver(
      (entries) => {
        // Find the first entry that is intersecting
        const visibleEntry = entries.find((entry) => entry.isIntersecting);
        if (visibleEntry) {
          setActiveSection(visibleEntry.target.id);
        }
      },
      {
        rootMargin: '-15% 0px -55% 0px', // Center-ish of the viewport triggers active
        threshold: 0.1
      }
    );

    SECTIONS.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [searchQuery]);

  // Back to Top button scroll handler
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 450);

      // Calculate scroll progress
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress((window.scrollY / totalHeight) * 100);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Filter sections based on search query
  const filteredSections = SECTIONS.filter(section => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      section.title.toLowerCase().includes(q) ||
      section.tldr.toLowerCase().includes(q) ||
      section.keywords.some(k => k.toLowerCase().includes(q)) ||
      section.searchContent.toLowerCase().includes(q)
    );
  });

  const handleScrollTo = (id: string) => {
    setIsMobileTocOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 140; // accounted for fixed header height
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      setActiveSection(id);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-navy-900 text-white selection:bg-brand-teal selection:text-navy-900 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[8%] left-[-10%] w-[35rem] h-[35rem] bg-brand-teal/5 rounded-full blur-[140px] pointer-events-none animate-pulse duration-[8s]" />
      <div className="absolute top-[40%] right-[-10%] w-[45rem] h-[45rem] bg-indigo-500/5 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[10%] w-[35rem] h-[35rem] bg-brand-teal/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Dynamic Scroll Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-[3px] bg-white/5 z-55">
        <div
          className="h-full bg-gradient-to-r from-brand-teal via-brand-teal-hover to-indigo-500 transition-all duration-100 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Header */}
      <header className="fixed top-[3px] left-0 right-0 z-50 bg-navy-900/80 backdrop-blur-md border-b border-navy-600 h-[72px]">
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
              aria-label="Toggle navigation menu"
              id="menu-toggle-btn"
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

      {/* Main Page Layout */}
      <main className="pt-36 pb-28 max-w-7xl mx-auto px-6 md:px-12">

        {/* Page Hero Header */}
        <div className="relative mb-16 py-8 border-b border-white/5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">
            <Shield className="w-3.5 h-3.5" /> Legal Portal
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-white via-white to-text-secondary bg-clip-text text-transparent">
            Refund Policy
          </h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-muted">
            <p><strong>Effective Date:</strong> June 2026</p>
            <span className="text-white/20 hidden sm:inline">•</span>
            <p><strong>Last Updated:</strong> June 2026</p>
          </div>
        </div>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 items-start">

          {/* Sticky Left Sidebar Navigation (TOC + Search) */}
          <aside className="hidden lg:block lg:col-span-1 sticky top-32 max-h-[calc(100vh-10rem)] flex flex-col gap-6">

            {/* Search Box */}
            <div className="glass-card p-4 border border-white/10 shadow-lg relative group">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted group-focus-within:text-brand-teal transition-colors" />
                <input
                  type="text"
                  placeholder="Search legal terms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-navy-900/50 border border-white/5 focus:border-brand-teal/50 rounded-lg text-sm placeholder:text-text-muted text-white transition-all outline-none"
                  id="desktop-legal-search"
                />
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-white transition-colors"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {searchQuery && (
                <div className="mt-2.5 text-xs text-text-muted flex justify-between items-center">
                  <span>Found {filteredSections.length} match{filteredSections.length !== 1 ? 'es' : ''}</span>
                  <button onClick={clearSearch} className="text-brand-teal hover:underline text-[10px]">Reset</button>
                </div>
              )}
            </div>

            {/* Table of Contents List */}
            <div className="glass-card p-5 border border-white/5 flex-1 overflow-y-auto max-h-[calc(100vh-18rem)] scrollbar-thin">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-teal mb-4 pb-2 border-b border-white/5">
                <BookOpen className="w-4 h-4" /> Table of Contents
              </div>
              <ul className="space-y-1 text-sm">
                {filteredSections.map((section) => (
                  <li key={section.id}>
                    <button
                      onClick={() => handleScrollTo(section.id)}
                      className={`w-full text-left py-1.5 px-3 rounded-md transition-all flex items-center justify-between group ${activeSection === section.id && !searchQuery
                        ? 'bg-brand-teal/10 text-brand-teal font-semibold border-l-2 border-brand-teal pl-2.5'
                        : 'text-text-muted hover:text-text-secondary hover:bg-white/[0.02]'
                        }`}
                    >
                      <span className="truncate">
                        {section.num}. {section.title}
                      </span>
                      <ChevronRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity ${activeSection === section.id ? 'text-brand-teal opacity-100' : 'text-text-muted'
                        }`} />
                    </button>
                  </li>
                ))}
                {filteredSections.length === 0 && (
                  <li className="text-xs text-text-muted py-4 text-center">No sections found.</li>
                )}
              </ul>
            </div>
          </aside>

          {/* Right Content Column */}
          <div className="lg:col-span-3 space-y-12">

            {/* Search on mobile */}
            <div className="lg:hidden glass-card p-4 border border-white/10 shadow-lg mb-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search legal terms (e.g. Paddle, refund)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 bg-navy-900/50 border border-white/5 focus:border-brand-teal/50 rounded-lg text-sm text-white outline-none"
                  id="mobile-legal-search"
                />
                {searchQuery && (
                  <button onClick={clearSearch} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-text-muted">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              {searchQuery && (
                <div className="mt-2 text-xs text-text-muted flex justify-between items-center">
                  <span>Found {filteredSections.length} matches</span>
                  <button onClick={clearSearch} className="text-brand-teal hover:underline">Clear</button>
                </div>
              )}
            </div>

            {/* Document Content List */}
            <div className="space-y-12">
              {filteredSections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className={`scroll-mt-36 p-6 md:p-8 rounded-2xl border transition-all duration-300 ${activeSection === section.id && !searchQuery
                    ? 'bg-white/[0.02] border-brand-teal/20 shadow-[0_0_30px_rgba(0,209,193,0.02)]'
                    : 'border-white/5 bg-transparent'
                    }`}
                >
                  {/* Section Title */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-colors ${activeSection === section.id && !searchQuery
                      ? 'bg-brand-teal text-navy-900'
                      : 'bg-white/5 text-text-secondary'
                      }`}>
                      {section.num}
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                      {section.title}
                    </h2>
                  </div>

                  {/* Section Grid with Content and TL;DR side-by-side on larger screens */}
                  <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">

                    {/* Main Legal Content */}
                    <div className="xl:col-span-2 text-text-secondary text-base leading-relaxed prose prose-invert prose-teal max-w-none">
                      {section.content}
                    </div>

                    {/* Quick TL;DR box */}
                    <div className="xl:col-span-1 bg-white/[0.01] border border-white/[0.04] rounded-xl p-4 flex gap-3">
                      <div className="mt-0.5 shrink-0">
                        <Info className="w-4 h-4 text-brand-teal" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-brand-teal uppercase tracking-widest block mb-1">Key Takeaway</span>
                        <p className="text-xs text-text-secondary leading-relaxed font-medium">
                          {section.tldr}
                        </p>
                      </div>
                    </div>

                  </div>
                </section>
              ))}

              {filteredSections.length === 0 && (
                <div className="text-center py-20 bg-white/[0.01] border border-white/5 rounded-2xl">
                  <HelpCircle className="w-12 h-12 text-brand-teal mx-auto mb-4 opacity-80" />
                  <h3 className="text-lg font-bold text-white mb-2">No matching sections found</h3>
                  <p className="text-sm text-text-muted max-w-md mx-auto mb-6">
                    We couldn't find any terms matching &quot;{searchQuery}&quot;. Please check the spelling or try searching for keywords like &quot;Paddle&quot;, &quot;refund&quot;, or &quot;trial&quot;.
                  </p>
                  <button
                    onClick={clearSearch}
                    className="bg-brand-teal text-navy-900 px-5 py-2 rounded-lg font-bold text-sm hover:bg-brand-teal-hover transition-all"
                  >
                    View All Sections
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Floating TOC Trigger */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
        <button
          onClick={() => setIsMobileTocOpen(true)}
          className="bg-navy-800 border border-brand-teal/30 text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-2 text-sm font-bold backdrop-blur-md"
          id="mobile-toc-trigger"
        >
          <BookOpen className="w-4 h-4 text-brand-teal" />
          Explore Sections ({filteredSections.length})
        </button>
      </div>

      {/* Mobile TOC Drawer Modal */}
      {isMobileTocOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center lg:hidden">
          <div className="bg-navy-800 border-t border-white/10 rounded-t-3xl w-full max-h-[80vh] flex flex-col animate-in slide-in-from-bottom duration-300">
            <div className="p-5 border-b border-white/5 flex justify-between items-center">
              <div className="flex items-center gap-2 font-bold text-brand-teal">
                <BookOpen className="w-5 h-5" /> Explore Terms
              </div>
              <button
                onClick={() => setIsMobileTocOpen(false)}
                className="p-1 rounded-lg bg-white/5 text-text-secondary hover:text-white"
                aria-label="Close sections list"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-navy-900/50">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search sections..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-navy-800 border border-white/5 focus:border-brand-teal/50 rounded-lg text-sm text-white"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {filteredSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => handleScrollTo(section.id)}
                  className={`w-full text-left py-3 px-4 rounded-xl flex items-center justify-between text-sm ${activeSection === section.id
                    ? 'bg-brand-teal/10 text-brand-teal font-semibold'
                    : 'text-text-secondary hover:bg-white/5'
                    }`}
                >
                  <span className="truncate">{section.num}. {section.title}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ))}
              {filteredSections.length === 0 && (
                <p className="text-center text-xs text-text-muted py-6">No matching sections found.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 lg:bottom-10 lg:right-10 z-40 bg-brand-teal text-navy-900 p-3.5 rounded-full shadow-2xl hover:bg-brand-teal-hover transition-all transform hover:scale-110 active:scale-95 animate-in fade-in zoom-in duration-200"
          aria-label="Scroll back to top"
          id="back-to-top-btn"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Footer */}
      <footer className="py-20 border-t border-white/10 bg-navy-900 relative z-10">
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
                <li><Link href="/pricing" className="hover:text-brand-teal">Pricing</Link></li>
                <li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Company</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/about" className="hover:text-brand-teal">About</Link></li>
                <li><Link href="/contact" className="hover:text-brand-teal">Contact</Link></li>
                <li><Link href="/guide" className="hover:text-brand-teal">Guides</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Legal</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/privacy" className="hover:text-brand-teal">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-brand-teal">Terms</Link></li>
                <li><Link href="/refund-policy" className="text-brand-teal">Refund Policy</Link></li>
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
