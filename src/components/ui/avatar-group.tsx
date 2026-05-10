"use client";

import { cn } from '@/lib/utils';

interface AvatarGroupProps {
  items: { initials: string; name?: string; color?: string }[];
  max?: number;
  size?: 'sm' | 'md' | 'lg';
}

const defaultColors = [
  'from-brand-teal to-emerald-500',
  'from-blue-500 to-indigo-500',
  'from-purple-500 to-pink-500',
  'from-amber-500 to-orange-500',
  'from-rose-500 to-red-500',
  'from-cyan-500 to-blue-500',
];

export function AvatarGroup({ items, max = 4, size = 'sm' }: AvatarGroupProps) {
  const visible = items.slice(0, max);
  const overflow = items.length - max;

  const sizeClasses = {
    sm: 'w-7 h-7 text-[9px]',
    md: 'w-8 h-8 text-[10px]',
    lg: 'w-10 h-10 text-xs',
  };

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((item, i) => (
        <div
          key={i}
          title={item.name}
          className={cn(
            "rounded-full bg-gradient-to-br flex items-center justify-center text-white font-black border-2 border-navy-800 cursor-default hover:z-10 hover:scale-110 transition-transform",
            sizeClasses[size],
            item.color || defaultColors[i % defaultColors.length]
          )}
        >
          {item.initials}
        </div>
      ))}
      {overflow > 0 && (
        <div
          className={cn(
            "rounded-full bg-white/10 flex items-center justify-center text-text-muted font-bold border-2 border-navy-800",
            sizeClasses[size]
          )}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}

interface SingleAvatarProps {
  initials: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
}

export function SingleAvatar({ initials, name, size = 'sm', color }: SingleAvatarProps) {
  const sizeClasses = {
    sm: 'w-7 h-7 text-[9px]',
    md: 'w-8 h-8 text-[10px]',
    lg: 'w-10 h-10 text-xs',
  };

  return (
    <div
      title={name}
      className={cn(
        "rounded-full bg-gradient-to-br flex items-center justify-center text-white font-black flex-shrink-0",
        sizeClasses[size],
        color || defaultColors[0]
      )}
    >
      {initials}
    </div>
  );
}
