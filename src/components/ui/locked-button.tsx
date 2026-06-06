"use client";

import { useReadonly } from "@/components/providers/readonly-provider";
import { Lock } from "lucide-react";
import Link from "next/link";
import React from "react";
import { cn } from "@/lib/utils";

interface LockedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}

export function LockedButton({ href, onClick, className, children, ...props }: LockedButtonProps) {
  const { isReadOnly } = useReadonly();

  if (isReadOnly) {
    return (
      <div className="relative group inline-block">
        <button
          disabled
          className={cn(
            className,
            "opacity-50 cursor-not-allowed hover:scale-100 active:scale-100 flex items-center justify-between gap-2"
          )}
        >
          <span className="flex items-center gap-2">{children}</span>
          <Lock className="w-3.5 h-3.5 ml-1" />
        </button>
        {/* Tooltip */}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-navy-900 border border-white/10 text-[10px] font-bold text-white rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 text-center">
          Upgrade required.<br/>Trial has expired.
        </div>
      </div>
    );
  }

  if (href) {
    return (
      <Link href={href} className={className} {...(props as any)}>
        {children}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={className} {...props}>
      {children}
    </button>
  );
}
