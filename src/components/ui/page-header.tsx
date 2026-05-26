"use client";

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  badge?: string | number;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export function PageHeader({ title, description, icon: Icon, badge, actions, children }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 animate-fade-in">
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="p-2 rounded-lg bg-brand-teal/10 text-brand-teal mt-0.5">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[28px] font-bold tracking-tight">{title}</h1>
            {badge !== undefined && (
              <span className="px-2.5 py-0.5 bg-white/5 text-text-muted text-xs font-bold rounded-full tabular-nums">
                {badge}
              </span>
            )}
          </div>
          {description && (
            <p className="text-text-muted text-sm mt-1">{description}</p>
          )}
          {children}
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-3 flex-shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
