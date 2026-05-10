"use client";

import React, { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
  multi?: boolean;
}

interface FilterBarProps {
  filters: FilterConfig[];
  activeFilters: Record<string, string[]>;
  onFilterChange: (key: string, values: string[]) => void;
  onClearAll: () => void;
}

export function FilterBar({ filters, activeFilters, onFilterChange, onClearAll }: FilterBarProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const totalActive = Object.values(activeFilters).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {filters.map((filter) => {
        const isOpen = openDropdown === filter.key;
        const selected = activeFilters[filter.key] || [];

        return (
          <div key={filter.key} className="relative">
            <button
              onClick={() => setOpenDropdown(isOpen ? null : filter.key)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                selected.length > 0
                  ? "bg-brand-teal/10 border-brand-teal/30 text-brand-teal"
                  : "bg-white/5 border-white/10 text-text-muted hover:text-white hover:border-white/20"
              )}
            >
              {filter.label}
              {selected.length > 0 && (
                <span className="bg-brand-teal/20 text-brand-teal px-1.5 py-0.5 rounded text-[10px] font-bold">
                  {selected.length}
                </span>
              )}
              <ChevronDown className={cn("w-3 h-3 transition-transform", isOpen && "rotate-180")} />
            </button>

            {isOpen && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-navy-800 border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 animate-scale-in">
                <div className="max-h-48 overflow-y-auto p-2">
                  {filter.options.map((opt) => {
                    const isSelected = selected.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        onClick={() => {
                          if (filter.multi) {
                            const next = isSelected
                              ? selected.filter(v => v !== opt.value)
                              : [...selected, opt.value];
                            onFilterChange(filter.key, next);
                          } else {
                            onFilterChange(filter.key, isSelected ? [] : [opt.value]);
                            setOpenDropdown(null);
                          }
                        }}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-xs transition-colors",
                          isSelected
                            ? "bg-brand-teal/10 text-brand-teal font-bold"
                            : "text-text-secondary hover:bg-white/5"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {totalActive > 0 && (
        <button
          onClick={onClearAll}
          className="flex items-center gap-1 px-2 py-1.5 text-[10px] font-bold text-text-muted hover:text-red-400 transition-colors uppercase tracking-widest"
        >
          <X className="w-3 h-3" />
          Clear
        </button>
      )}
    </div>
  );
}
