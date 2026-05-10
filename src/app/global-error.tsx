"use client";

import { AlertTriangle, RefreshCcw } from "lucide-react";
import '@/app/globals.css'; // Ensure base styles load even if root layout crashes

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-navy-900 text-white font-sans antialiased min-h-screen flex items-center justify-center p-4">
        <div className="bg-navy-800 border border-red-500/20 rounded-3xl p-8 max-w-md w-full text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500/0 via-red-500 to-red-500/0 opacity-50" />
          
          <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-2">Critical System Error</h2>
          <p className="text-text-muted text-sm mb-8">
            The application encountered a critical error preventing it from loading. Please try refreshing the page.
          </p>

          <button
            onClick={() => reset()}
            className="w-full bg-brand-teal text-navy-900 py-3 rounded-xl font-bold hover:bg-brand-teal-hover transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCcw className="w-4 h-4" />
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
