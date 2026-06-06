'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Clock,
  Monitor,
  HelpCircle,
  Calendar,
  Mail,
  Building,
  CheckCircle,
  Menu,
  X,
  Lock,
  ArrowRight
} from 'lucide-react';

export default function ContactPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    role: 'sales',
    message: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate successful form submission
    setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-navy-900 text-white selection:bg-brand-teal selection:text-navy-900">
      <title>Contact Us | TextileOps</title>
      <meta name="description" content="Get in touch with the TextileOps team for support and demos." />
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
            <Link href="/#demo" className="hover:text-brand-teal transition-colors">Demo</Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-6">
              <Link href="/login" className="text-[15px] font-semibold hover:text-brand-teal transition-colors">Login</Link>
              <Link href="/#demo" className="bg-gradient-to-r from-brand-teal to-[#2563EB] text-white px-5 py-2.5 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all transform hover:scale-105">
                Book Demo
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
              <Link href="/#demo" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Demo</Link>
              <hr className="border-navy-600" />
              <Link href="/login" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Login</Link>
            </nav>
            <Link
              href="/#demo"
              onClick={() => setIsMenuOpen(false)}
              className="block w-full bg-gradient-to-r from-brand-teal to-[#2563EB] text-white text-center py-3 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8]"
            >
              Book Demo
            </Link>
          </div>
        )}
      </header>

      <main className="pt-40 pb-28">
        <div className="max-w-7xl mx-auto px-8 md:px-12">
          {/* Page Hero Header */}
          <div className="text-center mb-16 relative">
            <span className="inline-block px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">
              Get In Touch
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-white via-white to-text-secondary bg-clip-text text-transparent">
              Get in touch with <span className="text-brand-teal">TextileOps</span>
            </h1>
            <p className="text-lg text-text-muted max-w-2xl mx-auto">
              Have questions, want a demo, or exploring if TextileOps fits your workflow? We’re here to help.
            </p>
          </div>

          {/* Contact Grid Section */}
          <div className="grid lg:grid-cols-12 gap-12 items-start mb-20">
            {/* Left Column: Book Demo Info */}
            <div className="lg:col-span-5 bg-navy-800 border border-white/5 p-8 md:p-10 rounded-3xl relative overflow-hidden h-full flex flex-col justify-between">
              <div className="absolute top-1/4 -right-1/4 w-1/2 h-1/2 bg-brand-teal/5 blur-[80px] rounded-full pointer-events-none" />
              <div>
                <span className="inline-block px-2.5 py-0.5 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold uppercase tracking-wider mb-6">
                  Recommended
                </span>
                <h2 className="text-2xl md:text-3xl font-bold mb-4 tracking-tight">See TextileOps in action</h2>
                <p className="text-text-muted text-sm leading-relaxed mb-8">
                  Understand how TextileOps can simplify your sample and approval workflow in a 30-minute interactive walkthrough.
                </p>

                <div className="space-y-6 mb-10 text-sm">
                  <div className="flex gap-4 items-center">
                    <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-brand-teal shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">30-minute deep dive</h4>
                      <p className="text-xs text-text-muted">Brief and focused on your specific issues.</p>
                    </div>
                  </div>
                  <div className="flex gap-4 items-center">
                    <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-brand-teal shrink-0">
                      <Monitor className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Live product walkthrough</h4>
                      <p className="text-xs text-text-muted">Interactive look at sample pipelines and client portals.</p>
                    </div>
                  </div>
                  <div className="flex gap-4 items-center">
                    <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-brand-teal shrink-0">
                      <HelpCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Q&A with workflow experts</h4>
                      <p className="text-xs text-text-muted">Get architectural advice and operational recommendations.</p>
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href="/#demo"
                className="w-full py-3.5 bg-gradient-to-r from-brand-teal to-[#2563EB] text-white rounded-xl font-semibold text-[15px] text-center flex items-center justify-center gap-2 hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all"
              >
                <Calendar className="w-4 h-4" />
                Book Live Demo
              </Link>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7 bg-navy-800/40 border border-white/5 p-8 md:p-10 rounded-3xl">
              {formSubmitted ? (
                <div className="py-16 text-center">
                  <div className="w-16 h-16 bg-brand-teal/10 rounded-full flex items-center justify-center text-brand-teal mx-auto mb-6">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl font-extrabold mb-4">Message Received!</h2>
                  <p className="text-text-muted max-w-md mx-auto mb-8 leading-relaxed">
                    Thank you for reaching out. A TextileOps workflow expert will review your request and get back to you within 24 hours.
                  </p>
                  <button
                    onClick={() => setFormSubmitted(false)}
                    className="border border-white/10 px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-white/5 transition-all"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <div>
                  <h2 className="text-2xl font-bold mb-2">Send us a message</h2>
                  <p className="text-text-muted text-sm mb-8">
                    Fill out the form below and we'll get back to you shortly.
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter your name"
                          required
                          className="w-full px-4 py-3 bg-navy-900 border border-white/5 focus:border-brand-teal/50 rounded-xl text-sm text-white placeholder:text-text-muted outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                          Work Email
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="email@company.com"
                          required
                          className="w-full px-4 py-3 bg-navy-900 border border-white/5 focus:border-brand-teal/50 rounded-xl text-sm text-white placeholder:text-text-muted outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="company" className="block text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                          Company Name
                        </label>
                        <input
                          type="text"
                          id="company"
                          name="company"
                          value={formData.company}
                          onChange={handleChange}
                          placeholder="Your Company"
                          required
                          className="w-full px-4 py-3 bg-navy-900 border border-white/5 focus:border-brand-teal/50 rounded-xl text-sm text-white placeholder:text-text-muted outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label htmlFor="role" className="block text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                          Your Role
                        </label>
                        <select
                          id="role"
                          name="role"
                          value={formData.role}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-navy-900 border border-white/5 focus:border-brand-teal/50 rounded-xl text-sm text-white outline-none transition-all"
                        >
                          <option value="sales">Sales</option>
                          <option value="operations">Operations</option>
                          <option value="production">Production</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                        Message
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        rows={4}
                        placeholder="How can we help you?"
                        required
                        className="w-full px-4 py-3 bg-navy-900 border border-white/5 focus:border-brand-teal/50 rounded-xl text-sm text-white placeholder:text-text-muted outline-none transition-all resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-gradient-to-r from-brand-teal to-[#2563EB] text-white rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all flex items-center justify-center gap-2"
                    >
                      Send Message
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  <p className="mt-6 text-xs text-text-muted text-center flex items-center justify-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    Your information is kept private and only used to respond.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Direct contact info cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-navy-800 border border-white/5 p-8 rounded-2xl flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-brand-teal/10 flex items-center justify-center text-brand-teal mb-4">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-1">Prefer direct email?</h3>
              <p className="text-brand-teal font-bold text-lg mb-2">textileops@archenos.com</p>
              <p className="text-xs text-text-muted">We usually respond within 24 hours.</p>
            </div>

            <div className="bg-navy-800 border border-white/5 p-8 rounded-2xl flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-brand-teal/10 flex items-center justify-center text-brand-teal mb-4">
                <Building className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-1">Company</h3>
              <p className="text-white font-bold text-lg mb-2">TextileOps</p>
              <p className="text-xs text-text-muted">Global SaaS Platform operated by Archenos.</p>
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
                <li><Link href="/pricing" className="hover:text-brand-teal">Pricing</Link></li>
                <li><Link href="/free-trial" className="hover:text-brand-teal">Free Trial</Link></li>
                <li><Link href="/#demo" className="hover:text-brand-teal">Demo</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Company</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/about" className="hover:text-brand-teal">About</Link></li>
                <li><Link href="/contact" className="hover:text-brand-teal">Contact</Link></li>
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
