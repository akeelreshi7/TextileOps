"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  steps: { label: string; status: 'completed' | 'active' | 'pending' }[];
  size?: 'sm' | 'md';
}

export function ProgressBar({ steps, size = 'md' }: ProgressBarProps) {
  return (
    <div className="flex items-center gap-1 w-full">
      {steps.map((step, i) => (
        <React.Fragment key={i}>
          <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
            <div
              className={cn(
                "w-full rounded-full transition-all",
                size === 'sm' ? 'h-1.5' : 'h-2',
                step.status === 'completed' && 'bg-brand-teal',
                step.status === 'active' && 'bg-brand-teal/50 animate-pulse-dot',
                step.status === 'pending' && 'bg-white/10'
              )}
            />
            {size === 'md' && (
              <span className={cn(
                "text-[10px] font-medium truncate max-w-full",
                step.status === 'completed' && 'text-brand-teal',
                step.status === 'active' && 'text-white',
                step.status === 'pending' && 'text-text-muted'
              )}>
                {step.label}
              </span>
            )}
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

interface SimpleProgressProps {
  value: number;
  max?: number;
  color?: string;
  size?: 'xs' | 'sm' | 'md';
  showLabel?: boolean;
}

export function SimpleProgress({ value, max = 100, color = 'bg-brand-teal', size = 'sm', showLabel = false }: SimpleProgressProps) {
  const percent = Math.min(Math.round((value / max) * 100), 100);
  return (
    <div className="flex items-center gap-2 w-full">
      <div className={cn(
        "w-full bg-white/5 rounded-full overflow-hidden",
        size === 'xs' ? 'h-1' : size === 'sm' ? 'h-1.5' : 'h-2'
      )}>
        <div
          className={cn("h-full rounded-full transition-all duration-500", color)}
          style={{ width: `${percent}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-[10px] font-bold text-text-muted tabular-nums min-w-[32px] text-right">{percent}%</span>
      )}
    </div>
  );
}
