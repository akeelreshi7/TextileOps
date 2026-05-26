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
    <div className={cn("bg-navy-800 p-6 rounded-2xl border border-navy-600", className)}>
      <Icon className={cn("w-5 h-5 mb-4", colorClass)} />
      <p className="text-[13px] font-medium text-text-secondary mb-1">{label}</p>
      <p className="text-[32px] font-medium text-white">{value}</p>
    </div>
  );
}
