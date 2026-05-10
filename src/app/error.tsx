"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCcw, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    // We could log this to an external service like Sentry here
    console.error("App boundary caught error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
      <div className="bg-navy-800 border border-red-500/20 rounded-3xl p-8 max-w-md w-full text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500/0 via-red-500 to-red-500/0 opacity-50" />
        
        <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-2">Something went wrong!</h2>
        <p className="text-text-muted text-sm mb-8">
          We encountered an unexpected error processing your request. Our engineering team has been notified.
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => reset()}
            className="w-full bg-brand-teal text-navy-900 py-3 rounded-xl font-bold hover:bg-brand-teal-hover transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCcw className="w-4 h-4" />
            Try Again
          </button>
          
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full bg-white/5 hover:bg-white/10 text-white py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Dashboard
          </button>
        </div>
        
        {process.env.NODE_ENV === "development" && (
          <div className="mt-8 p-4 bg-black/50 rounded-lg text-left overflow-auto max-h-40 border border-white/5">
            <p className="text-xs text-red-400 font-mono whitespace-pre-wrap break-all">
              {error.message || "Unknown error occurred"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
