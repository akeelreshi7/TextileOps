"use client";

import React, { useEffect, useState, useRef } from 'react';
import { 
  Bell, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ArrowUpRight,
  Filter,
  Search,
  MoreVertical,
  Check
} from 'lucide-react';
import { notificationsService } from '@/services/notifications';
import { Notification } from '@/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { addToast } = useToast();

  const fetchNotifications = async () => {
    setIsLoading(true);
    const data = await notificationsService.getAll();
    setNotifications(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleMarkAsRead = async (id: string) => {
    await notificationsService.markAsRead(id);
    fetchNotifications();
    setOpenMenuId(null);
  };

  const handleDelete = async (id: string) => {
    await notificationsService.delete(id);
    fetchNotifications();
    setOpenMenuId(null);
    addToast('Notification deleted', 'info');
  };

  const handleMarkAllAsRead = async () => {
    await notificationsService.markAllAsRead();
    fetchNotifications();
    addToast('All notifications marked as read', 'success');
  };

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredNotifications = notifications
    .filter(n => filter === 'all' || !n.read)
    .filter(n => 
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      n.message.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const getIcon = (type: string) => {
    switch (type) {
      case 'approval_request': return <CheckCircle2 className="w-5 h-5 text-brand-teal" />;
      case 'revision_request': return <AlertCircle className="w-5 h-5 text-amber-400" />;
      case 'task_assigned': return <ArrowUpRight className="w-5 h-5 text-purple-400" />;
      case 'deadline_reminder': return <Clock className="w-5 h-5 text-blue-400" />;
      default: return <Bell className="w-5 h-5 text-text-muted" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <title>Notifications Center | TextileOps</title>
      <meta name="description" content="Stay updated on approval decisions, revision requests, task assignments, and deadline warnings." />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Notifications Center</h1>
          <p className="text-text-muted">Stay updated with the latest activity across your projects.</p>
        </div>
        <button 
          onClick={handleMarkAllAsRead}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-bold transition-all border border-white/5"
        >
          <Check className="w-4 h-4 text-brand-teal" />
          Mark all as read
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-navy-800 p-4 rounded-2xl border border-white/5">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input 
            type="text" 
            placeholder="Search notifications..." 
            className="w-full bg-navy-900 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-brand-teal transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="flex bg-navy-900 border border-white/10 rounded-xl p-1 w-full md:w-auto">
            <button 
              onClick={() => setFilter('all')}
              className={cn(
                "flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-bold transition-all",
                filter === 'all' ? "bg-brand-teal text-navy-900" : "text-text-muted hover:text-white"
              )}
            >
              All
            </button>
            <button 
              onClick={() => setFilter('unread')}
              className={cn(
                "flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-bold transition-all",
                filter === 'unread' ? "bg-brand-teal text-navy-900" : "text-text-muted hover:text-white"
              )}
            >
              Unread
            </button>
          </div>
          <button className="p-3 bg-navy-900 border border-white/10 rounded-xl text-text-muted hover:text-white transition-all">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-navy-800 rounded-3xl border border-white/5 overflow-hidden">
        {isLoading ? (
          <div className="divide-y divide-white/5 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="p-6 flex items-start gap-4">
                <Skeleton className="w-12 h-12 rounded-2xl bg-white/[0.05] shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4.5 w-48 bg-white/[0.06]" />
                    {i < 2 && <div className="w-2 h-2 bg-brand-teal rounded-full animate-pulse" />}
                  </div>
                  <Skeleton className="h-3.5 w-5/6 bg-white/[0.03]" />
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-3 w-24 bg-white/[0.02]" />
                    <span className="w-1 h-1 bg-white/10 rounded-full" />
                    <Skeleton className="h-3 w-16 bg-white/[0.02]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="p-20 text-center">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 text-text-muted">
              <Bell className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">No notifications found</h3>
            <p className="text-text-muted max-w-xs mx-auto">We'll let you know when something important happens.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredNotifications.map((n) => (
              <div 
                key={n.id} 
                className={cn(
                  "p-6 flex items-start justify-between gap-4 hover:bg-white/[0.02] transition-colors group relative",
                  !n.read && "bg-brand-teal/[0.02]"
                )}
              >
                <div className="flex gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110",
                    !n.read ? "bg-brand-teal/10" : "bg-white/5"
                  )}>
                    {getIcon(n.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={cn("font-bold", !n.read ? "text-white" : "text-text-secondary")}>{n.title}</h3>
                      {!n.read && <div className="w-2 h-2 bg-brand-teal rounded-full shadow-[0_0_10px_rgba(0,209,193,0.5)]" />}
                    </div>
                    <p className="text-sm text-text-muted leading-relaxed mb-2 max-w-2xl">{n.message}</p>
                    <div className="flex items-center gap-3 text-xs text-text-muted">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                      </span>
                      <span className="w-1 h-1 bg-white/10 rounded-full" />
                      <span className="uppercase tracking-widest font-black text-[9px]">{n.entity_type}</span>
                    </div>
                  </div>
                </div>
                
                <div className="relative" ref={openMenuId === n.id ? menuRef : null}>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuId(openMenuId === n.id ? null : n.id);
                    }}
                    className="p-2 text-text-muted hover:text-white rounded-lg hover:bg-white/5 transition-all opacity-40 group-hover:opacity-100"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>

                  {openMenuId === n.id && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-navy-900 border border-white/10 rounded-xl shadow-2xl z-50 py-2 animate-in fade-in zoom-in-95 duration-100">
                      {!n.read && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkAsRead(n.id);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-text-secondary hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <Check className="w-4 h-4 text-brand-teal" />
                          Mark as read
                        </button>
                      )}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(n.id);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-400/10 transition-colors"
                      >
                        <AlertCircle className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
