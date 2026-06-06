"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  Layers,
  GitPullRequest,
  Users,
  Settings,
  LogOut,
  ChevronRight,
  ChevronDown,
  Bell,
  Truck,
  BarChart3,
  Briefcase,
  ListTodo,
  FileText,
  GitBranch,
  UserCog,
  CreditCard,
  Plug,
  Shield,
  HelpCircle,
  FileBarChart,
  Star,
  Clock,
  Search,
  Command
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { notificationsService } from '@/services/notifications';
import { Notification } from '@/types';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
  shortcut?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'OPERATIONS',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, shortcut: '1' },
      { name: 'Fabric Specs', href: '/samples', icon: Layers, shortcut: '2' },
      { name: 'Buyer Approvals', href: '/approvals', icon: GitPullRequest, badge: 5, shortcut: '3' },
      { name: 'Fabric Revisions', href: '/revisions', icon: GitBranch, shortcut: '4' },
      { name: 'Production Orders', href: '/production-orders', icon: Briefcase, shortcut: '5' },
      { name: 'Projects', href: '/projects', icon: Layers, shortcut: '6' },
      { name: 'Actions', href: '/tasks', icon: ListTodo, badge: 3, shortcut: '7' },
    ],
  },
  {
    label: 'RELATIONSHIPS',
    items: [
      { name: 'Buyers / Clients', href: '/clients', icon: Users },
      { name: 'Vendors', href: '/vendors', icon: Truck },
      { name: 'Team', href: '/team', icon: UserCog },
    ],
  },
  {
    label: 'TECH PACKS & DATA',
    items: [
      { name: 'Tech Packs & Docs', href: '/documents', icon: FileText },
      { name: 'Analytics', href: '/analytics', icon: BarChart3 },
      { name: 'Reports', href: '/reports', icon: FileBarChart },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { name: 'Settings', href: '/settings', icon: Settings },
      { name: 'Billing', href: '/billing', icon: CreditCard },
      { name: 'Audit Logs', href: '/audit-logs', icon: Shield },
      { name: 'Help Center', href: '/help', icon: HelpCircle },
    ],
  },
];

const recentPages: any[] = [];

export function Sidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      const data = await notificationsService.getAll();
      setNotifications(data);
    };
    fetchNotifications();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    if (isNotificationsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isNotificationsOpen]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = async () => {
    await notificationsService.markAllAsRead();
    const updated = await notificationsService.getAll();
    setNotifications(updated);
    addToast('All notifications marked as read.', 'info');
  };

  const handleMarkAsRead = async (id: string) => {
    await notificationsService.markAsRead(id);
    const updated = await notificationsService.getAll();
    setNotifications(updated);
  };

  const handleViewAll = () => {
    setIsNotificationsOpen(false);
    router.push('/notifications');
  };

  const toggleGroup = (label: string) => {
    setCollapsedGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <div className="flex flex-col w-[260px] bg-navy-800 border-r border-white/[0.06] h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-white/[0.04]">
        <Link href="/dashboard" className="flex items-center gap-2.5 text-lg font-bold">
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

      {/* Search trigger */}
      <div className="px-3 pt-3 pb-1">
        <button
          onClick={() => {
            document.dispatchEvent(new CustomEvent('open-search'));
          }}
          className="flex items-center gap-2 w-full px-3 py-2 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs text-text-muted hover:border-white/10 transition-all"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="flex-1 text-left">Search...</span>
          <div className="flex items-center gap-0.5 px-1 py-0.5 bg-navy-900 border border-white/10 rounded text-[9px] font-bold">
            <Command className="w-2.5 h-2.5" />K
          </div>
        </button>
      </div>

      {/* Recent Pages */}
      {recentPages.length > 0 && (
        <div className="px-3 pt-3 pb-1">
          <div className="px-2 mb-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-text-muted/60">
            Recent
          </div>
          {recentPages.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              className="flex items-center gap-2 px-2 py-1.5 text-[11px] text-text-muted hover:text-white rounded-md hover:bg-white/[0.03] transition-all"
            >
              <Clock className="w-3 h-3 opacity-40" />
              <span className="truncate">{page.name}</span>
            </Link>
          ))}
        </div>
      )}

      {/* Divider */}
      <div className="mx-4 my-2 border-t border-white/[0.04]" />

      {/* Navigation Groups */}
      <nav className="flex-1 px-3 py-1 overflow-y-auto space-y-1">
        {navGroups.map((group) => {
          const isCollapsed = collapsedGroups[group.label];
          return (
            <div key={group.label}>
              <button
                onClick={() => toggleGroup(group.label)}
                className="flex items-center justify-between w-full px-2 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-text-muted/60 hover:text-text-muted transition-colors group"
              >
                {group.label}
                <ChevronDown className={cn(
                  "w-3 h-3 opacity-0 group-hover:opacity-100 transition-all",
                  isCollapsed && "-rotate-90"
                )} />
              </button>

              {!isCollapsed && (
                <div className="space-y-0.5 mb-2">
                  {group.items.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={cn(
                          "flex items-center justify-between px-2.5 py-[7px] text-[14px] font-medium rounded-lg transition-all group/item",
                          isActive
                            ? "bg-brand-teal/10 text-brand-teal"
                            : "text-text-muted hover:text-white hover:bg-white/[0.03]"
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <item.icon className={cn(
                            "w-4 h-4",
                            isActive ? "text-brand-teal" : "text-text-muted/70 group-hover/item:text-white/70"
                          )} />
                          {item.name}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {item.badge && item.badge > 0 && (
                            <span className={cn(
                              "min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-bold tabular-nums",
                              isActive
                                ? "bg-brand-teal text-navy-900"
                                : "bg-white/10 text-text-muted"
                            )}>
                              {item.badge}
                            </span>
                          )}
                          {item.shortcut && (
                            <span className="text-[9px] font-mono text-text-muted/40 hidden group-hover/item:inline">
                              {item.shortcut}
                            </span>
                          )}
                          {isActive && <ChevronRight className="w-3 h-3 text-brand-teal" />}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom: User + Notifications */}
      <div className="p-3 mt-auto border-t border-white/[0.04]">
        <div className="flex items-center gap-2.5 px-2 py-2.5 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-teal to-brand-teal-hover flex items-center justify-center text-navy-900 font-bold text-xs flex-shrink-0">
            {session?.user?.name ? session.user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold truncate">{session?.user?.name || 'User'}</p>
            <p className="text-[10px] text-text-muted truncate">
              {session?.user?.role ? session.user.role.charAt(0).toUpperCase() + session.user.role.slice(1) : 'Member'} · {session?.user?.companyName || 'TextileOps'}
            </p>
          </div>
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className={cn(
                "p-1.5 rounded-lg transition-all relative",
                isNotificationsOpen ? "bg-brand-teal text-navy-900" : "text-text-muted hover:text-brand-teal hover:bg-white/5"
              )}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-brand-teal rounded-full" />}
            </button>

            {isNotificationsOpen && (
              <div className="absolute bottom-full left-0 mb-3 w-72 bg-navy-800 border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-scale-in z-50">
                <div className="p-3 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white">Notifications</span>
                  <button
                    onClick={markAllAsRead}
                    className="text-[10px] text-brand-teal font-bold cursor-pointer hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-56 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center">
                      <p className="text-[11px] text-text-muted">No notifications</p>
                    </div>
                  ) : (
                    notifications.slice(0, 5).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleMarkAsRead(n.id)}
                        className="p-3 border-b border-white/5 hover:bg-white/[0.02] transition-colors cursor-pointer"
                      >
                        <p className={cn("text-[11px] leading-relaxed mb-0.5", !n.read ? "text-white font-bold" : "text-text-muted")}>
                          {n.message}
                        </p>
                        <span className="text-[9px] text-text-muted">{n.created_at}</span>
                      </div>
                    ))
                  )}
                </div>
                <button
                  onClick={handleViewAll}
                  className="w-full p-2.5 text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-white transition-colors bg-white/[0.01]"
                >
                  View All Notifications
                </button>
              </div>
            )}
          </div>
        </div>
        <button 
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center gap-2.5 w-full px-2.5 py-2 text-xs font-medium text-text-muted hover:text-red-400 hover:bg-red-400/5 rounded-lg transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
