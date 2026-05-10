"use client";

import React, { useState } from 'react';
import {
  Plus,
  Upload,
  GitPullRequest,
  Users,
  FileText,
  ListTodo,
  GitBranch,
  Command,
  X
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const quickActions = [
  { id: 'upload-sample', label: 'Upload Sample', icon: Upload, href: '/samples', shortcut: 'S' },
  { id: 'create-approval', label: 'Create Approval', icon: GitPullRequest, href: '/approvals', shortcut: 'A' },
  { id: 'add-client', label: 'Add Client', icon: Users, href: '/clients', shortcut: 'C' },
  { id: 'generate-pdf', label: 'Generate PDF', icon: FileText, href: '/documents', shortcut: 'P' },
  { id: 'create-task', label: 'Create Task', icon: ListTodo, href: '/tasks', shortcut: 'T' },
  { id: 'add-revision', label: 'Add Revision', icon: GitBranch, href: '/revisions', shortcut: 'R' },
];

export function QuickActions() {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {quickActions.slice(0, 4).map((action) => (
        <QuickActionButton key={action.id} action={action} />
      ))}
    </div>
  );
}

function QuickActionButton({ action }: { action: typeof quickActions[0] }) {
  const router = useRouter();
  return (
    <button
      onClick={() => router.push(action.href)}
      className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.03] hover:bg-brand-teal/10 border border-white/5 hover:border-brand-teal/20 rounded-lg text-xs font-medium text-text-muted hover:text-brand-teal transition-all group"
    >
      <action.icon className="w-3.5 h-3.5" />
      {action.label}
    </button>
  );
}

export function QuickActionsGrid() {
  const router = useRouter();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {quickActions.map((action) => (
        <button
          key={action.id}
          onClick={() => router.push(action.href)}
          className="flex items-center gap-3 p-3 bg-white/[0.03] hover:bg-brand-teal/10 border border-white/5 hover:border-brand-teal/20 rounded-xl text-sm font-medium text-text-secondary hover:text-brand-teal transition-all group"
        >
          <div className="p-2 rounded-lg bg-white/5 group-hover:bg-brand-teal/10 transition-colors">
            <action.icon className="w-4 h-4" />
          </div>
          <div className="text-left">
            <p className="font-bold text-xs">{action.label}</p>
            <p className="text-[10px] text-text-muted font-mono">⌘{action.shortcut}</p>
          </div>
        </button>
      ))}
    </div>
  );
}
