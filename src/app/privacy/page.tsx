'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';

export default function PrivacyPage() {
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
        <div className="max-w-4xl mx-auto px-8 md:px-12">
          <div className="mb-16">
            <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">Legal</span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Privacy Policy</h1>
            <p className="text-text-muted italic">Last Updated: May 2026</p>
          </div>

          <div className="prose prose-invert prose-brand max-w-none space-y-12 text-text-secondary">
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">1. Introduction</h2>
              <p className="leading-relaxed">
                Welcome to TextileOps (&quot;TextileOps&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;), a platform operated under <a href="https://archenos.com" target="_blank" rel="noopener noreferrer" className="text-brand-teal hover:underline font-bold">Archenos</a>.
              </p>
              <p className="leading-relaxed">
                TextileOps is a workflow and operational management platform designed for textile manufacturers, sourcing teams, vendors, and clients. This Privacy Policy explains how we collect, use, store, process, and protect your information when you use our website, applications, and services.
              </p>
              <p className="leading-relaxed">
                By accessing or using TextileOps, you agree to the collection and use of information in accordance with this Privacy Policy.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">2. Information We Collect</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-brand-teal mb-3">Account Information</h3>
                  <p className="mb-2">We may collect:</p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Full name</li>
                    <li>Company name</li>
                    <li>Email address</li>
                    <li>Password hash</li>
                    <li>Profile information</li>
                    <li>User role and permissions</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-brand-teal mb-3">Operational Data</h3>
                  <p className="mb-2">We may collect and store:</p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Sample information</li>
                    <li>Project data</li>
                    <li>Approval workflows</li>
                    <li>Revision history</li>
                    <li>Vendor and supplier information</li>
                    <li>Uploaded files and documents</li>
                    <li>Comments and communication records</li>
                    <li>Team assignments</li>
                    <li>Activity logs</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-brand-teal mb-3">Technical Information</h3>
                  <p className="mb-2">We may automatically collect:</p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>IP address</li>
                    <li>Browser type</li>
                    <li>Device information</li>
                    <li>Operating system</li>
                    <li>Access timestamps</li>
                    <li>Log data</li>
                    <li>Cookies and usage analytics</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">3. How We Use Information</h2>
              <p className="mb-2">We use collected information to:</p>
              <ul className="list-disc pl-6 space-y-1 leading-relaxed">
                <li>Provide and maintain TextileOps services</li>
                <li>Manage operational workflows</li>
                <li>Authenticate users</li>
                <li>Process approvals and revisions</li>
                <li>Send notifications and emails</li>
                <li>Improve system performance and security</li>
                <li>Generate reports and analytics</li>
                <li>Prevent fraud and unauthorized access</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">4. File Uploads & Documents</h2>
              <p className="leading-relaxed mb-4">
                Users may upload images, PDFs, CSV files, technical specifications, and other operational documents. Uploaded files may be stored securely using third-party cloud storage providers.
              </p>
              <p className="leading-relaxed">
                Users are responsible for ensuring uploaded content does not violate laws, intellectual property rights, or third-party agreements.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">5. Data Sharing</h2>
              <p className="leading-relaxed mb-4">We do not sell personal data.</p>
              <p className="leading-relaxed mb-2">We may share information with:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>Infrastructure providers</li>
                <li>Authentication providers</li>
                <li>Email delivery services</li>
                <li>Cloud storage providers</li>
                <li>Payment processors</li>
                <li>Legal authorities if required by law</li>
              </ul>
              <p className="leading-relaxed">
                Third-party providers only receive data necessary to perform their services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">6. Data Security</h2>
              <p className="leading-relaxed mb-2">We implement commercially reasonable security measures including:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>Encryption in transit</li>
                <li>Secure authentication</li>
                <li>Role-based access control (RBAC)</li>
                <li>Audit logging</li>
                <li>Access restrictions</li>
                <li>Infrastructure monitoring</li>
              </ul>
              <p className="leading-relaxed">
                However, no method of transmission or storage is completely secure.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">7. User Access & Permissions</h2>
              <p className="leading-relaxed mb-2">Organizations using TextileOps may assign user roles and permissions. Company administrators are responsible for:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Managing team access</li>
                <li>Assigning permissions</li>
                <li>Removing unauthorized users</li>
                <li>Maintaining internal operational security</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">8. Cookies & Analytics</h2>
              <p className="leading-relaxed mb-2">TextileOps may use cookies and analytics tools to:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>Maintain sessions</li>
                <li>Improve performance</li>
                <li>Understand usage behavior</li>
                <li>Enhance user experience</li>
              </ul>
              <p className="leading-relaxed">
                Users may disable cookies through browser settings, though some functionality may become unavailable.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">9. Data Retention</h2>
              <p className="leading-relaxed mb-2">We retain information as long as necessary to:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>Provide services</li>
                <li>Maintain operational records</li>
                <li>Comply with legal obligations</li>
                <li>Resolve disputes</li>
                <li>Enforce agreements</li>
              </ul>
              <p className="leading-relaxed">
                Archived or deleted records may remain in backups for a limited period.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">10. International Use</h2>
              <p className="leading-relaxed">
                By using TextileOps, you understand that your information may be processed or stored in countries outside your jurisdiction.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">11. Children’s Privacy</h2>
              <p className="leading-relaxed">
                TextileOps is intended for business and professional use only and is not directed toward children under 13.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">12. Third-Party Services</h2>
              <p className="leading-relaxed mb-2">TextileOps may integrate with third-party services including:</p>
              <ul className="list-disc pl-6 space-y-1 mb-4">
                <li>Authentication providers</li>
                <li>Cloud storage providers</li>
                <li>Payment providers</li>
                <li>Email providers</li>
                <li>Analytics tools</li>
              </ul>
              <p className="leading-relaxed">
                We are not responsible for the privacy practices of third-party services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">13. Changes to This Policy</h2>
              <p className="leading-relaxed">
                We may update this Privacy Policy periodically. Updated versions will be posted on this page with a revised effective date. Continued use of TextileOps after updates constitutes acceptance of the revised policy.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">14. Contact</h2>
              <p className="leading-relaxed">
                For privacy-related questions, contact: <a href="mailto:textileops@archenos.com" className="text-brand-teal hover:underline font-bold">textileops@archenos.com</a>
              </p>
              <p className="leading-relaxed mt-4 text-sm text-text-muted">
                Operated under <a href="https://archenos.com" target="_blank" rel="noopener noreferrer" className="text-brand-teal hover:underline font-bold">Archenos</a>
              </p>
            </section>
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
                <li><Link href="/privacy" className="text-brand-teal">Privacy</Link></li>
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
