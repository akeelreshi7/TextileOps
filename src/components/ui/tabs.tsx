import React from 'react';
import { cn } from '@/lib/utils';

export interface Tab {
  key: string;
  label: string;
}

export interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (key: string) => void;
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, className }: TabsProps) {
  return (
    <div className={cn("flex gap-8 border-b border-white/5 pb-px", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={cn(
            "pb-4 text-sm font-bold transition-all relative",
            activeTab === tab.key ? "text-brand-teal" : "text-text-muted hover:text-white"
          )}
        >
          {tab.label}
          {activeTab === tab.key && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-teal shadow-[0_0_10px_rgba(0,209,193,0.5)]" />
          )}
        </button>
      ))}
    </div>
  );
}
