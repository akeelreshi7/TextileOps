import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  colorClass?: string;
  className?: string;
}

export function StatCard({ label, value, icon: Icon, colorClass = 'text-brand-teal', className }: StatCardProps) {
  return (
    <div className={cn("bg-navy-800 p-6 rounded-2xl border border-white/5", className)}>
      <Icon className={cn("w-5 h-5 mb-4", colorClass)} />
      <p className="text-xs font-black text-text-muted uppercase tracking-widest mb-1">{label}</p>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
}
