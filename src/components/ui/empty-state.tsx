import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center p-12 bg-white/[0.01] rounded-3xl border border-dashed border-white/10", className)}>
      <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
        <Icon className="w-8 h-8 text-white/20" />
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      {description && <p className="text-text-muted text-sm max-w-sm mb-6">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  );
}
