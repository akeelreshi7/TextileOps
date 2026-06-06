"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  ListTodo,
  FileText,
  FileCheck,
  LogOut,
  ChevronRight,
  MessageSquare,
  User,
  PackageCheck,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PortalSwitcher } from './portal-switcher';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { name: 'Portal Home', href: '/', icon: LayoutDashboard },
  { name: 'Production Orders', href: '/production-orders', icon: PackageCheck },
  { name: 'QA Submissions', href: '/requests', icon: ShieldCheck },
  { name: 'Tasks', href: '/tasks', icon: ListTodo },
  { name: 'Documents & Tech Specs', href: '/documents', icon: FileText },
  { name: 'Messages', href: '/messages', icon: MessageSquare },
  { name: 'Profile', href: '/profile', icon: User },
];

interface VendorSidebarProps {
  memberships: { companyId: string; companyName: string; portalId: string }[];
}

export function VendorSidebar({ memberships }: VendorSidebarProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  return (
    <div className="flex flex-col w-[260px] bg-navy-800 border-r border-white/[0.06] h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-white/[0.04]">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-bold">
          <div className="relative w-7 h-7 shrink-0">
            <Image
              src="/logo.svg"
              alt="TextileOps Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div className="whitespace-nowrap truncate max-w-[170px]">
            {session?.user?.companyName || 'TextileOps'}
          </div>
        </Link>
      </div>

      <div className="px-5 py-2.5 bg-orange-500/10 border-b border-white/[0.04]">
        <span className="text-[10px] font-black uppercase text-orange-400 tracking-wider">Vendor Portal</span>
      </div>

      <div className="pt-4">
        <PortalSwitcher memberships={memberships} type="vendor" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-1">
        <div className="px-2 mb-2 text-[9px] font-bold uppercase tracking-[0.15em] text-text-muted/60">
          Navigation
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-2.5 py-[9px] text-[14px] font-medium rounded-lg transition-all group/item",
                isActive
                  ? "bg-orange-500/10 text-orange-400"
                  : "text-text-muted hover:text-white hover:bg-white/[0.03]"
              )}
            >
              <div className="flex items-center gap-2.5">
                <item.icon className={cn(
                  "w-4 h-4",
                  isActive ? "text-orange-400" : "text-text-muted/70 group-hover/item:text-white/70"
                )} />
                {item.name}
              </div>
              {isActive && <ChevronRight className="w-3 h-3 text-orange-400" />}
            </Link>
          );
        })}
      </nav>

      {/* User Information */}
      <div className="p-3 mt-auto border-t border-white/[0.04]">
        <div className="flex items-center gap-2.5 px-2 py-2.5 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-navy-900 font-bold text-xs flex-shrink-0">
            {session?.user?.name ? session.user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : 'V'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold truncate">{session?.user?.name || 'Vendor'}</p>
            <p className="text-[10px] text-text-muted truncate">
              Supplier Contact
            </p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2.5 w-full px-2.5 py-2 text-xs font-medium text-text-muted hover:text-red-400 hover:bg-red-400/5 rounded-lg transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
