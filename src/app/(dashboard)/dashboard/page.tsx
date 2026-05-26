import type { Metadata } from "next";
import {
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  MoreVertical,
  Sparkles,
  GitPullRequest,
  ListTodo,
  Users,
  Layers,
  Upload,
  FileText,
  GitBranch,
  Flame,
  CalendarClock,
  ArrowRight,
  Briefcase
} from 'lucide-react';
import { getCompanyActivityFeed } from '@/app/actions/activity';
import { auth } from '@/lib/auth';
import { NewRequestButton } from './new-request-button';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

const stats = [
  { name: 'Buyer Approval Pending', value: '0', icon: GitPullRequest, trend: '0 urgent', color: 'text-amber-400', bgColor: 'bg-amber-400/10' },
  { name: 'Active Production Orders', value: '0', icon: Briefcase, trend: '+0 this week', color: 'text-blue-400', bgColor: 'bg-blue-400/10' },
  { name: 'Specs Cleared for Production', value: '0', icon: CheckCircle2, trend: '+0 this month', color: 'text-brand-teal', bgColor: 'bg-brand-teal/10' },
  { name: 'Operational Actions Required', value: '0', icon: ListTodo, trend: '0 due today', color: 'text-purple-400', bgColor: 'bg-purple-400/10' },
];

const approvalQueue: any[] = [];

const urgentDeadlines: any[] = [];

const teamWorkload: any[] = [];

const quickActions = [
  { label: 'New Fabric Spec', icon: Upload, href: '/samples', color: 'group-hover:text-brand-teal' },
  { label: 'Create Approval', icon: GitPullRequest, href: '/approvals', color: 'group-hover:text-blue-400' },
  { label: 'Add Buyer', icon: Users, href: '/clients', color: 'group-hover:text-purple-400' },
  { label: 'Generate Spec PDF', icon: FileText, href: '/documents', color: 'group-hover:text-amber-400' },
  { label: 'Create Action', icon: ListTodo, href: '/tasks', color: 'group-hover:text-emerald-400' },
  { label: 'Fabric Revision', icon: GitBranch, href: '/revisions', color: 'group-hover:text-rose-400' },
];

export const metadata: Metadata = {
  title: "Operations Dashboard | TextileOps Workspace",
  description: "Central dashboard command center tracking active projects, pending approvals, workload metrics, and recent activity.",
};

export default async function DashboardPage() {
  const session = await auth();
  const logs = await getCompanyActivityFeed(8).catch(() => []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Welcome back, {session?.user?.name?.split(' ')[0] || 'User'}</h1>
          <p className="text-text-muted text-sm">Here's your operational overview for today.</p>
        </div>
        <NewRequestButton />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 stagger-children">
        {quickActions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="flex flex-col items-center gap-2 p-3 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] hover:border-white/10 rounded-xl transition-all group"
          >
            <action.icon className={`w-4 h-4 text-text-muted transition-colors ${action.color}`} />
            <span className="text-[10px] font-bold text-text-muted group-hover:text-white transition-colors text-center leading-tight">{action.label}</span>
          </Link>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 stagger-children">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-navy-800 p-3 rounded-lg border border-white/5 hover:border-brand-teal/20 transition-all group flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className={`p-1 rounded ${stat.bgColor}`}>
                <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} />
              </div>
              <span className="text-[9px] font-bold text-text-muted bg-white/5 px-1.5 py-0.5 rounded">{stat.trend}</span>
            </div>
            <div className="mt-3">
              <p className="text-[10px] font-bold text-text-muted uppercase tracking-tight">{stat.name}</p>
              <p className="text-xl font-black mt-0.5 tabular-nums text-white group-hover:text-brand-teal transition-colors">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Approval Queue (Main Column) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-navy-800 rounded-lg border border-white/5 overflow-hidden shadow-xl">
            <div className="px-3 py-2 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <GitPullRequest className="w-3.5 h-3.5 text-brand-teal" />
                <h2 className="text-xs font-bold uppercase tracking-wider">Approval Queue</h2>
                <span className="bg-brand-orange/20 text-brand-orange text-[9px] font-black px-1.5 py-0.5 rounded-sm">5 ACTIONABLE</span>
              </div>
              <Link href="/approvals" className="text-brand-teal text-[10px] font-bold hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-white/5">
              {approvalQueue.length === 0 ? (
                <div className="p-8 text-center text-text-muted text-xs">
                  All buyer approvals received. Production line clear.
                </div>
              ) : (
                approvalQueue.map((item) => (
                  <div key={item.id} className="px-3 py-2 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-1 h-6 rounded-full flex-shrink-0 ${
                        item.status === 'urgent' ? 'bg-brand-orange animate-pulse' :
                        item.status === 'warning' ? 'bg-amber-400' :
                        'bg-white/10'
                      }`} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[9px] text-text-muted">{item.id}</span>
                          <span className="text-[12px] font-bold truncate text-white/90">{item.sample}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-text-muted">{item.client}</span>
                          <span className="text-[9px] text-text-muted/40">·</span>
                          <span className="text-[10px] font-medium text-brand-teal/80">{item.step}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border ${
                        item.status === 'urgent' ? 'text-brand-orange border-brand-orange/20 bg-brand-orange/5' :
                        item.status === 'warning' ? 'text-amber-400 border-amber-400/20 bg-amber-400/5' :
                        'text-text-muted border-white/5'
                      }`}>
                        {item.deadline}
                      </span>
                      <Link href={`/approvals/${item.id}`} className="text-text-muted hover:text-brand-teal p-1 group-hover:scale-110 transition-transform">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-navy-800 rounded-lg border border-white/5 overflow-hidden shadow-xl">
            <div className="px-3 py-2 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <h2 className="text-xs font-bold uppercase tracking-wider">Operational Feed</h2>
              <button className="text-brand-teal text-[10px] font-bold hover:underline">View All</button>
            </div>
            <div className="divide-y divide-white/5">
              {logs.length === 0 ? (
                <div className="p-6 text-center text-text-muted text-xs">
                  No activity recorded yet.
                </div>
              ) : logs.map((log: { id: string; action: string; entityType: string; user?: { name: string | null }; createdAt: Date }) => {
                let Icon = Layers;
                let color = "text-text-muted";
                if (log.action.includes('APPROV')) { Icon = CheckCircle2; color = "text-brand-teal"; }
                if (log.action.includes('REVIS') || log.action.includes('REJECT')) { Icon = AlertCircle; color = "text-brand-orange"; }
                if (log.action.includes('COMMENT')) { Icon = FileText; color = "text-blue-400"; }

                return (
                  <div key={log.id} className="px-3 py-2 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center flex-shrink-0">
                        <Icon className={`w-3 h-3 ${color}`} />
                      </div>
                      <div>
                        <p className="text-[11px] leading-tight text-white/80">
                          <span className="font-bold text-white">{log.user?.name || 'System'}</span>
                          {" "}{log.action.replace(/_/g, ' ').toLowerCase()}{" "}
                          <span className="font-bold text-brand-teal">{log.entityType}</span>
                        </p>
                        <p className="text-[9px] text-text-muted mt-0.5">
                          {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Urgent Deadlines */}
          <div className="bg-navy-800 rounded-lg border border-white/5 overflow-hidden shadow-xl">
            <div className="px-3 py-2 border-b border-white/5 flex items-center gap-2 bg-white/[0.02]">
              <CalendarClock className="w-3.5 h-3.5 text-brand-orange" />
              <h3 className="text-xs font-bold uppercase tracking-wider">Critical Paths</h3>
            </div>
            <div className="divide-y divide-white/5">
              {urgentDeadlines.length === 0 ? (
                <div className="p-6 text-center text-text-muted text-xs italic">
                  No upcoming deadlines.
                </div>
              ) : (
                urgentDeadlines.map((item, i) => (
                  <div key={i} className="px-3 py-2 hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-start gap-2.5">
                      <div className={`status-dot mt-1 flex-shrink-0 ${
                        item.priority === 'urgent' ? 'bg-brand-orange shadow-[0_0_8px_rgba(255,107,0,0.5)]' :
                        item.priority === 'high' ? 'bg-amber-400' :
                        'bg-white/20'
                      }`} />
                      <div>
                        <p className="text-[11px] font-bold leading-tight text-white/90">{item.title}</p>
                        <p className={`text-[9px] font-black mt-1 uppercase tracking-wider ${
                          item.priority === 'urgent' ? 'text-brand-orange' :
                          item.priority === 'high' ? 'text-amber-400' :
                          'text-text-muted'
                        }`}>{item.due}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Team Workload */}
          <div className="bg-navy-800 rounded-lg border border-white/5 overflow-hidden shadow-xl">
            <div className="px-3 py-2 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-blue-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider">Utilization</h3>
              </div>
              <Link href="/team" className="text-[10px] font-bold text-text-muted hover:text-white">Full Report</Link>
            </div>
            <div className="divide-y divide-white/5">
              {teamWorkload.length === 0 ? (
                <div className="p-6 text-center text-text-muted text-xs italic">
                  No active team members.
                </div>
              ) : (
                teamWorkload.map((member) => (
                  <div key={member.name} className="px-3 py-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded bg-brand-teal/20 flex items-center justify-center text-brand-teal text-[8px] font-black border border-brand-teal/10">
                          {member.initials}
                        </div>
                        <span className="text-[11px] font-bold">{member.name.split(' ')[0]}</span>
                      </div>
                      <span className={`text-[10px] font-black tabular-nums ${
                        member.load >= 90 ? 'text-brand-orange' :
                        member.load >= 70 ? 'text-amber-400' :
                        'text-brand-teal'
                      }`}>{member.load}%</span>
                    </div>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          member.load >= 90 ? 'bg-brand-orange' :
                          member.load >= 70 ? 'bg-amber-400' :
                          'bg-brand-teal'
                        }`}
                        style={{ width: `${member.load}%` }}
                      />
                    </div>
                    <div className="flex gap-2.5 mt-1 text-[9px] text-text-muted font-bold uppercase tracking-tighter">
                      <span>{member.tasks} TSK</span>
                      <span>{member.approvals} APR</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Storage */}
          <div className="bg-navy-800 p-3 rounded-lg border border-white/5 shadow-xl">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-text-muted">Infra Usage</h3>
              <span className="text-[10px] font-bold text-white">0%</span>
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-brand-teal w-[0%] rounded-full shadow-[0_0_8px_rgba(0,209,193,0.3)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
