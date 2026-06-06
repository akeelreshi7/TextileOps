import React from "react";
import { AlertTriangle } from "lucide-react";

export function WorkspaceArchived() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-navy-900 text-white p-6">
      <div className="bg-navy-800 p-8 rounded-2xl border border-red-500/20 max-w-md w-full text-center shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-red-400" />
        </div>
        <h1 className="text-2xl font-black mb-3 text-white">Workspace Archived</h1>
        <p className="text-text-muted text-sm leading-relaxed mb-8">
          This workspace has passed its retention period and is no longer available.
        </p>
        <button
          onClick={() => window.location.href = "mailto:support@textileops.com"}
          className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all border border-white/10"
        >
          Contact Support
        </button>
      </div>
    </div>
  );
}
