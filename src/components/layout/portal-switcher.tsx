"use client";

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Membership {
  companyId: string;
  companyName: string;
  portalId: string; // Either clientId or vendorId
}

interface PortalSwitcherProps {
  memberships: Membership[];
  type: 'vendor' | 'client';
}

export function PortalSwitcher({ memberships, type }: PortalSwitcherProps) {
  const { data: session, update } = useSession();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const activeCompanyId = session?.user?.companyId;

  if (!memberships || memberships.length <= 1) {
    return null; // Don't show switcher if they only have 1 company
  }

  const handleSwitch = async (membership: Membership) => {
    if (membership.companyId === activeCompanyId) return;
    
    setIsSwitching(true);
    setIsOpen(false);
    
    // Update the JWT via Next-Auth
    if (type === 'vendor') {
      await update({
        companyId: membership.companyId,
        companyName: membership.companyName,
        vendorId: membership.portalId,
      });
    } else {
      await update({
        companyId: membership.companyId,
        companyName: membership.companyName,
        clientId: membership.portalId,
      });
    }
    
    router.refresh();
    setIsSwitching(false);
  };

  const activeMembership = memberships.find(m => m.companyId === activeCompanyId) || memberships[0];

  return (
    <div className="relative mb-4 px-3">
      <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2 px-2">
        Active Workspace
      </div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isSwitching}
        className="w-full flex items-center justify-between bg-white/[0.03] border border-white/[0.05] hover:border-white/10 p-2.5 rounded-lg transition-all"
      >
        <div className="flex flex-col items-start min-w-0">
          <span className="text-xs font-bold text-white truncate max-w-[160px]">
            {activeMembership?.companyName || "Select Workspace"}
          </span>
          <span className="text-[10px] text-text-muted">
            {type === 'vendor' ? 'Vendor Portal' : 'Client Portal'}
          </span>
        </div>
        {isSwitching ? (
          <Loader2 className="w-3 h-3 text-text-muted animate-spin" />
        ) : (
          <ChevronsUpDown className="w-3 h-3 text-text-muted" />
        )}
      </button>

      {isOpen && (
        <div className="absolute top-full left-3 right-3 mt-1 bg-navy-800 border border-white/10 rounded-lg shadow-2xl z-50 overflow-hidden">
          <div className="max-h-48 overflow-y-auto py-1">
            {memberships.map((m) => (
              <button
                key={`${m.companyId}-${m.portalId}`}
                onClick={() => handleSwitch(m)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 text-xs transition-colors",
                  m.companyId === activeCompanyId 
                    ? "bg-brand-teal/10 text-brand-teal" 
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                )}
              >
                <span className="truncate">{m.companyName}</span>
                {m.companyId === activeCompanyId && <Check className="w-3 h-3" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
