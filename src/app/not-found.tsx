'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Home, ArrowLeft, SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-navy-900 text-white selection:bg-brand-teal selection:text-navy-900 flex flex-col items-center justify-center relative overflow-hidden">
      
      {/* Background Effects */}
      <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 bg-brand-teal/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-1/3 h-1/3 bg-[#2563EB]/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-3xl mx-auto px-8 md:px-12 text-center relative z-10 flex flex-col items-center">
        
        {/* Animated Icon Container */}
        <div className="relative mb-8 group">
          <div className="absolute inset-0 bg-brand-teal/20 blur-2xl rounded-full scale-150 group-hover:scale-110 transition-transform duration-500" />
          <div className="w-24 h-24 bg-navy-800 border border-navy-600 rounded-2xl flex items-center justify-center relative z-10 shadow-2xl transform group-hover:-translate-y-2 transition-all duration-300">
            <SearchX className="w-10 h-10 text-brand-teal" />
          </div>
        </div>

        {/* 404 Text */}
        <h1 className="text-[120px] md:text-[180px] font-black leading-none tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white via-text-secondary to-navy-600 select-none drop-shadow-sm">
          404
        </h1>
        
        <div className="space-y-4 mb-12 mt-4">
          <h2 className="text-[28px] md:text-[36px] font-bold leading-tight tracking-[-0.5px]">
            Page not found
          </h2>
          <p className="text-[16px] md:text-[18px] text-text-secondary max-w-[500px] mx-auto leading-relaxed">
            We couldn't find the page you're looking for. It might have been moved, deleted, or perhaps the URL is incorrect.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center w-full max-w-md">
          <button 
            onClick={() => window.history.back()}
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-navy-800 border border-navy-600 text-white px-6 py-3.5 rounded-xl font-semibold text-[15px] hover:bg-navy-700 hover:border-brand-teal/30 transition-all group"
          >
            <ArrowLeft className="w-4 h-4 text-text-muted group-hover:text-brand-teal transition-colors" />
            Go Back
          </button>
          
          <Link 
            href="/" 
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-gradient-to-r from-brand-teal to-[#2563EB] text-white px-8 py-3.5 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all transform hover:scale-105 shadow-lg shadow-brand-teal/20"
          >
            <Home className="w-4 h-4" />
            Return Home
          </Link>
        </div>
      </div>

      {/* Decorative Bottom Gradient */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-[1px] bg-gradient-to-r from-transparent via-brand-teal/50 to-transparent opacity-30" />
    </div>
  );
}
