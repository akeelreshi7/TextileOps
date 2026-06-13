'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';

export function BlogHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-navy-900/80 backdrop-blur-md border-b border-navy-600 h-[72px]">
      <div className="max-w-7xl mx-auto px-8 md:px-12 h-full flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight shrink-0">
          <div className="relative w-8 h-8 shrink-0">
            <Image src="/logo.svg" alt="TextileOps Logo" fill className="object-contain" priority />
          </div>
          <div className="whitespace-nowrap">Textile<span className="text-brand-teal">Ops</span></div>
        </Link>

        <nav className="hidden lg:flex gap-8 items-center text-[15px] font-medium text-text-secondary">
          <Link href="/#product" className="hover:text-brand-teal transition-colors">Product</Link>
          <Link href="/#features" className="hover:text-brand-teal transition-colors">Features</Link>
          <Link href="/pricing" className="hover:text-brand-teal transition-colors">Pricing</Link>
          <Link href="/blog" className="text-brand-teal transition-colors">Blog</Link>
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
            <Link href="/blog" onClick={() => setIsMenuOpen(false)} className="text-brand-teal">Blog</Link>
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
  );
}
