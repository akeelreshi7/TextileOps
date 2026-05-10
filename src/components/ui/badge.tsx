import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  children: React.ReactNode;
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  const variants = {
    default: 'bg-slate-400/10 text-slate-400',
    success: 'bg-emerald-400/10 text-emerald-400',
    warning: 'bg-amber-400/10 text-amber-400',
    error: 'bg-red-400/10 text-red-400',
    info: 'bg-blue-400/10 text-blue-400',
  };

  return (
    <div
      className={cn(
        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
