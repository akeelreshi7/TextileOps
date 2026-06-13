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

export default function TermsPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileTocOpen, setIsMobileTocOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('about');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Define the 29 sections of the Terms of Service
  const SECTIONS: TermSection[] = [
    {
      id: "about-textileops",
      num: 1,
      title: "About TextileOps",
      tldr: "About TextileOps terms and conditions.",
      keywords: ["about", "textileops"],
      searchContent: "TextileOps is a softwareasaservice platform designed to help textile manufacturers sourcing companies buying houses mills and production teams manage  Samples and specifications  Buyer approvals  Revisions and version control  Production orders  Vendor collaboration  Documents and technical files  Tasks and workflow management  Reporting and analytics  Audit logs and operational records TextileOps is operated by Archenos",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">TextileOps is a software-as-a-service platform designed to help textile manufacturers, sourcing companies, buying houses, mills, and production teams manage:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Samples and specifications</li>
            <li>Buyer approvals</li>
            <li>Revisions and version control</li>
            <li>Production orders</li>
            <li>Vendor collaboration</li>
            <li>Documents and technical files</li>
            <li>Tasks and workflow management</li>
            <li>Reporting and analytics</li>
            <li>Audit logs and operational records</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">TextileOps is operated by Archenos.</p>
        </div>
      )
    },
    {
      id: "account-registration",
      num: 2,
      title: "Account Registration",
      tldr: "Account Registration terms and conditions.",
      keywords: ["account", "registration"],
      searchContent: "To use TextileOps you must create an account or be invited by an authorized organization You agree to  Provide accurate information  Keep credentials secure  Maintain updated contact information  Accept responsibility for activities performed under your account You are responsible for all actions performed through your account",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">To use TextileOps, you must create an account or be invited by an authorized organization.</p>
          <p className="leading-relaxed text-text-secondary">You agree to:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Provide accurate information</li>
            <li>Keep credentials secure</li>
            <li>Maintain updated contact information</li>
            <li>Accept responsibility for activities performed under your account</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">You are responsible for all actions performed through your account.</p>
        </div>
      )
    },
    {
      id: "organization-accounts",
      num: 3,
      title: "Organization Accounts",
      tldr: "Organization Accounts terms and conditions.",
      keywords: ["organization", "accounts"],
      searchContent: "Organizations may invite  Team members  Clients  Buyers  Vendors  External collaborators Organizations are responsible for managing permissions and access rights for users invited under their workspace",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">Organizations may invite:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Team members</li>
            <li>Clients</li>
            <li>Buyers</li>
            <li>Vendors</li>
            <li>External collaborators</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">Organizations are responsible for managing permissions and access rights for users invited under their workspace.</p>
        </div>
      )
    },
    {
      id: "subscription-plans",
      num: 4,
      title: "Subscription Plans",
      tldr: "Subscription Plans terms and conditions.",
      keywords: ["subscription", "plans"],
      searchContent: "Certain features require an active subscription Plans may include limitations relating to  User seats  Storage capacity  Active projects  Sample volume  Approval volume  Vendor access  Reporting capabilities  API access  Integrations Feature availability varies by subscription tier",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">Certain features require an active subscription.</p>
          <p className="leading-relaxed text-text-secondary">Plans may include limitations relating to:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>User seats</li>
            <li>Storage capacity</li>
            <li>Active projects</li>
            <li>Sample volume</li>
            <li>Approval volume</li>
            <li>Vendor access</li>
            <li>Reporting capabilities</li>
            <li>API access</li>
            <li>Integrations</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">Feature availability varies by subscription tier.</p>
        </div>
      )
    },
    {
      id: "free-trial",
      num: 5,
      title: "Free Trial",
      tldr: "Free Trial terms and conditions.",
      keywords: ["free", "trial"],
      searchContent: "TextileOps may offer a limited free trial Trial eligibility duration and feature availability may be modified or withdrawn at any time Organizations are limited to a single free trial unless otherwise approved by Archenos We reserve the right to suspend or terminate accounts created to abuse trial programs",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">TextileOps may offer a limited free trial.</p>
          <p className="leading-relaxed text-text-secondary">Trial eligibility, duration, and feature availability may be modified or withdrawn at any time.</p>
          <p className="leading-relaxed text-text-secondary">Organizations are limited to a single free trial unless otherwise approved by Archenos.</p>
          <p className="leading-relaxed text-text-secondary">We reserve the right to suspend or terminate accounts created to abuse trial programs.</p>
        </div>
      )
    },
    {
      id: "payments",
      num: 6,
      title: "Payments",
      tldr: "Payments terms and conditions.",
      keywords: ["payments"],
      searchContent: "Payments are processed through Paddle and its authorized payment partners By subscribing you authorize recurring charges for  Subscription fees  Addons  Usagebased charges  Applicable taxes Failure to maintain valid payment information may result in suspension or termination of access",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">Payments are processed through Paddle and its authorized payment partners.</p>
          <p className="leading-relaxed text-text-secondary">By subscribing, you authorize recurring charges for:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Subscription fees</li>
            <li>Add-ons</li>
            <li>Usage-based charges</li>
            <li>Applicable taxes</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">Failure to maintain valid payment information may result in suspension or termination of access.</p>
        </div>
      )
    },
    {
      id: "data-ownership",
      num: 7,
      title: "Data Ownership",
      tldr: "Data Ownership terms and conditions.",
      keywords: ["data", "ownership"],
      searchContent: "You retain ownership of data uploaded to TextileOps This includes  Samples  Specifications  Documents  Production records  Vendor records  Client records  Approval records You grant Archenos a limited license to process store transmit back up and display such data solely to operate and improve the Services",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">You retain ownership of data uploaded to TextileOps.</p>
          <p className="leading-relaxed text-text-secondary">This includes:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Samples</li>
            <li>Specifications</li>
            <li>Documents</li>
            <li>Production records</li>
            <li>Vendor records</li>
            <li>Client records</li>
            <li>Approval records</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">You grant Archenos a limited license to process, store, transmit, back up, and display such data solely to operate and improve the Services.</p>
        </div>
      )
    },
    {
      id: "client-vendor-portals",
      num: 8,
      title: "Client & Vendor Portals",
      tldr: "Client & Vendor Portals terms and conditions.",
      keywords: ["client", "vendor", "portals"],
      searchContent: "Organizations may invite clients and vendors to dedicated TextileOps portals Organizations are solely responsible for  Selecting invitees  Managing permissions  Determining which information is shared Archenos is not responsible for information intentionally shared with third parties through portal access",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">Organizations may invite clients and vendors to dedicated TextileOps portals.</p>
          <p className="leading-relaxed text-text-secondary">Organizations are solely responsible for:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Selecting invitees</li>
            <li>Managing permissions</li>
            <li>Determining which information is shared</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">Archenos is not responsible for information intentionally shared with third parties through portal access.</p>
        </div>
      )
    },
    {
      id: "acceptable-use",
      num: 9,
      title: "Acceptable Use",
      tldr: "Acceptable Use terms and conditions.",
      keywords: ["acceptable", "use"],
      searchContent: "You may not  Access systems without authorization  Upload malicious code  Interfere with platform operation  Reverse engineer the platform  Attempt unauthorized data access  Abuse APIs or integrations  Circumvent subscription limits  Use TextileOps for unlawful activities We may suspend accounts that violate these Terms",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">You may not:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Access systems without authorization</li>
            <li>Upload malicious code</li>
            <li>Interfere with platform operation</li>
            <li>Reverse engineer the platform</li>
            <li>Attempt unauthorized data access</li>
            <li>Abuse APIs or integrations</li>
            <li>Circumvent subscription limits</li>
            <li>Use TextileOps for unlawful activities</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">We may suspend accounts that violate these Terms.</p>
        </div>
      )
    },
    {
      id: "audit-logs-operational-records",
      num: 10,
      title: "Audit Logs & Operational Records",
      tldr: "Audit Logs & Operational Records terms and conditions.",
      keywords: ["audit", "logs", "operational", "records"],
      searchContent: "TextileOps may generate immutable records including  Approval histories  Revision histories  Production events  User actions  Login records  Audit logs These records may be retained to maintain compliance operational integrity security and reporting functionality",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">TextileOps may generate immutable records including:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Approval histories</li>
            <li>Revision histories</li>
            <li>Production events</li>
            <li>User actions</li>
            <li>Login records</li>
            <li>Audit logs</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">These records may be retained to maintain compliance, operational integrity, security, and reporting functionality.</p>
        </div>
      )
    },
    {
      id: "availability",
      num: 11,
      title: "Availability",
      tldr: "Availability terms and conditions.",
      keywords: ["availability"],
      searchContent: "We strive to provide reliable service but do not guarantee uninterrupted availability Scheduled maintenance infrastructure upgrades thirdparty outages or unforeseen circumstances may temporarily affect access",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">We strive to provide reliable service but do not guarantee uninterrupted availability.</p>
          <p className="leading-relaxed text-text-secondary">Scheduled maintenance, infrastructure upgrades, third-party outages, or unforeseen circumstances may temporarily affect access.</p>
        </div>
      )
    },
    {
      id: "intellectual-property",
      num: 12,
      title: "Intellectual Property",
      tldr: "Intellectual Property terms and conditions.",
      keywords: ["intellectual", "property"],
      searchContent: "TextileOps including its software workflows designs interfaces trademarks branding and documentation is owned by Archenos and protected by applicable intellectual property laws No rights are granted except those expressly provided in these Terms",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">TextileOps, including its software, workflows, designs, interfaces, trademarks, branding, and documentation, is owned by Archenos and protected by applicable intellectual property laws.</p>
          <p className="leading-relaxed text-text-secondary">No rights are granted except those expressly provided in these Terms.</p>
        </div>
      )
    },
    {
      id: "termination",
      num: 13,
      title: "Termination",
      tldr: "Termination terms and conditions.",
      keywords: ["termination"],
      searchContent: "Organizations may cancel subscriptions at any time Archenos may suspend or terminate accounts for  Violations of these Terms  Fraudulent activity  Security threats  Abuse of platform resources  Nonpayment Following termination access to the Services may be removed and data may be deleted after applicable retention periods",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">Organizations may cancel subscriptions at any time.</p>
          <p className="leading-relaxed text-text-secondary">Archenos may suspend or terminate accounts for:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Violations of these Terms</li>
            <li>Fraudulent activity</li>
            <li>Security threats</li>
            <li>Abuse of platform resources</li>
            <li>Non-payment</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">Following termination, access to the Services may be removed and data may be deleted after applicable retention periods.</p>
        </div>
      )
    },
    {
      id: "disclaimer-of-warranties",
      num: 14,
      title: "Disclaimer of Warranties",
      tldr: "Disclaimer of Warranties terms and conditions.",
      keywords: ["disclaimer", "of", "warranties"],
      searchContent: "TextileOps is provided on an as is and as available basis To the maximum extent permitted by law Archenos disclaims all warranties including warranties of merchantability fitness for a particular purpose and noninfringement We do not guarantee specific business manufacturing or operational outcomes",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">TextileOps is provided on an "as is" and "as available" basis.</p>
          <p className="leading-relaxed text-text-secondary">To the maximum extent permitted by law, Archenos disclaims all warranties, including warranties of merchantability, fitness for a particular purpose, and non-infringement.</p>
          <p className="leading-relaxed text-text-secondary">We do not guarantee specific business, manufacturing, or operational outcomes.</p>
        </div>
      )
    },
    {
      id: "limitation-of-liability",
      num: 15,
      title: "Limitation of Liability",
      tldr: "Limitation of Liability terms and conditions.",
      keywords: ["limitation", "of", "liability"],
      searchContent: "To the maximum extent permitted by law Archenos shall not be liable for  Indirect damages  Consequential damages  Loss of profits  Business interruption  Loss of production  Data loss  Vendor delays  Manufacturing errors Archenos total liability shall not exceed the amount paid by the organization during the twelve months preceding the event giving rise to liability",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">To the maximum extent permitted by law, Archenos shall not be liable for:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Indirect damages</li>
            <li>Consequential damages</li>
            <li>Loss of profits</li>
            <li>Business interruption</li>
            <li>Loss of production</li>
            <li>Data loss</li>
            <li>Vendor delays</li>
            <li>Manufacturing errors</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">Archenos' total liability shall not exceed the amount paid by the organization during the twelve months preceding the event giving rise to liability.</p>
        </div>
      )
    },
    {
      id: "changes",
      num: 16,
      title: "Changes",
      tldr: "Changes terms and conditions.",
      keywords: ["changes"],
      searchContent: "We may modify these Terms periodically Material updates may be communicated through  Email  Platform notifications  Website notices Continued use of TextileOps after updates become effective constitutes acceptance of the revised Terms",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">We may modify these Terms periodically.</p>
          <p className="leading-relaxed text-text-secondary">Material updates may be communicated through:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Email</li>
            <li>Platform notifications</li>
            <li>Website notices</li>
          </ul>
          <p className="leading-relaxed text-text-secondary">Continued use of TextileOps after updates become effective constitutes acceptance of the revised Terms.</p>
        </div>
      )
    },
    {
      id: "contact",
      num: 17,
      title: "Contact",
      tldr: "Contact terms and conditions.",
      keywords: ["contact"],
      searchContent: "Archenos Website httpswwwarchenoscom Platform httpswwwtextileopscom Legal legalarchenoscommailtolegalarchenoscom Support textileopsarchenoscommailtotextileopsarchenoscom",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed text-text-secondary">Archenos</p>
          <p className="leading-relaxed text-text-secondary">Website: https://www.archenos.com</p>
          <p className="leading-relaxed text-text-secondary">Platform: https://www.textileops.com</p>
          <p className="leading-relaxed text-text-secondary">Legal: <a href="mailto:legal@archenos.com" className="text-brand-teal hover:underline">legal@archenos.com</a></p>
          <p className="leading-relaxed text-text-secondary">Support: <a href="mailto:textileops@archenos.com" className="text-brand-teal hover:underline">textileops@archenos.com</a></p>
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

      {/* Main Page Layout */}
      <main className="pt-36 pb-28 max-w-7xl mx-auto px-6 md:px-12">

        {/* Page Hero Header */}
        <div className="relative mb-16 py-8 border-b border-white/5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">
            <Shield className="w-3.5 h-3.5" /> Legal Portal
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-white via-white to-text-secondary bg-clip-text text-transparent">
            Terms of Service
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
                <li><Link href="/terms" className="text-brand-teal">Terms</Link></li>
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
