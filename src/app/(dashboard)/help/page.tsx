"use client";

import { useState, useMemo } from 'react';
import {
  HelpCircle,
  Search,
  BookOpen,
  MessageCircle,
  Mail,
  Keyboard,
  ExternalLink,
  FileText,
  ChevronRight,
  ArrowRight,
  Clock,
  Compass,
  AlertOctagon,
  Users,
  ShieldCheck,
  Zap,
  TrendingUp,
  Cpu,
  RefreshCw,
  Send,
  X,
  GitPullRequest,
  Layers,
  Upload,
  Trash2,
  Edit3,
  Lock,
  AlertTriangle
} from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { useToast } from '@/hooks/use-toast';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils';

interface Article {
  id: string;
  category: string;
  type: 'Workflow Guide' | 'Tutorial' | 'Troubleshooting' | 'Policy Explanation' | 'Security Guide' | 'Integration Guide';
  title: string;
  summary: string;
  content: string;
  diagram?: string;
  steps?: string[];
  relatedIds?: string[];
  role?: 'all' | 'admin' | 'coordinator' | 'qa' | 'vendor' | 'client';
  isQuickStart?: boolean;
}

const articles: Article[] = [
  {
    id: 'art-01',
    category: 'Getting Started',
    type: 'Tutorial',
    title: 'Create Your First Project & Sample Lineage',
    summary: 'Step-by-step instructions on setting up a coordinating client, launching a brand new project container, and creating initial sample specs.',
    isQuickStart: true,
    role: 'coordinator',
    steps: [
      'Navigate to Clients and click "+ New Client" to register the partner entity.',
      'Go to Projects, click "Create Project", name it, and link it to the newly created Client.',
      'Open the project workspace, navigate to Samples tab, and click "Add Sample".',
      'Fill in raw composition parameters (e.g. 100% Organic Cotton, 240 GSM, weave types) to establish the initial Revision 1.'
    ],
    diagram: `[Create Client] ────> [Create Project] ────> [Add Sample] ────> [Lock Revision 1]`,
    content: 'TextileOps coordinates client requirements directly with factory lines. By establishing a project container first, all subsequent samples, revisions, approvals, and documents become chained under a single operational timeline. This lineage allows coordinators to track audit histories, deadlines, and cost changes from inception to production delivery.'
  },
  {
    id: 'art-02',
    category: 'Approvals',
    type: 'Workflow Guide',
    title: 'How Approval Workflows & Steps Operate',
    summary: 'A complete overview of the multi-stage internal review and client approval pipeline, tracking stage transitions and gatekeeper rules.',
    isQuickStart: true,
    role: 'all',
    steps: [
      'A coordinator initiates an Approval and links it to a Sample Specification sheet.',
      'The approval transitions to "Internal Review". Active QA and production engineers review the specifications.',
      'Once signed off internally, the system generates a secure, tokenized client portal view.',
      'The client receives a secure review link to Approve, Reject, or request further changes.'
    ],
    diagram: `[Draft] ──(Internal Review)──> [Client Active] ──(Decision)──> [Approved] OR [Rejected]`,
    content: 'Approvals enforce operational boundaries. If an approval step is rejected, the status changes to blocked, notifying the coordinator. While an approval is in client review, the linked sample revisions become frozen to prevent revision conflicts between what the client sees and what the developer modifies.'
  },
  {
    id: 'art-03',
    category: 'Revisions',
    type: 'Policy Explanation',
    title: 'How Revision Locking & Immutability Works',
    summary: 'Understand the version control rules of TextileOps, preventing accidental modifications to samples under active audit review.',
    role: 'qa',
    steps: [
      'When a revision is created, it takes a complete parameters snapshot (GSM, Weave, Color, Yarn count).',
      'If the sample is linked to an ACTIVE approval review, editing is strictly locked.',
      'To make adjustments, a coordinator must either reject the approval stage, creating a new revision fork, or duplicate the sample details.'
    ],
    diagram: `[Active Review] ────> [System Lock (Immutability)] ────> [Unlock on Stage Verdict]`,
    content: 'Immutability prevents vendor disputes. By freezing sample revisions during reviews, we guarantee that the final manufacturer receives the exact specifications approved by the client, without intermediate database drift.'
  },
  {
    id: 'art-04',
    category: 'Vendors',
    type: 'Workflow Guide',
    title: 'Managing Lead Times and Vendor Delays',
    summary: 'How to map fabric supplier lead times, resolve delayed QA reports, and track downstream task effects.',
    role: 'coordinator',
    steps: [
      'Enter typical lead times inside the Vendor Profile card.',
      'Create sample tasks and link them to the vendor ID.',
      'If a task exceeds the vendor lead time threshold, the dashboard displays a warning banner.',
      'The system automatically recalculates project critical path deadlines and alerts the coordinator.'
    ],
    diagram: `[Vendor Delay] ──> [Task Warning] ──> [Recalculate Critical Path] ──> [Alert Coordinator]`,
    content: 'TextileOps uses task dependency paths. If a supplier fails to upload a QA compliance report in time, all dependent client approvals are automatically marked with alert markers to prevent shipping blockages.'
  },
  {
    id: 'art-05',
    category: 'Troubleshooting',
    type: 'Troubleshooting',
    title: 'Resolving Stuck Approvals (Pending Steps)',
    summary: 'Step-by-step diagnostic guide for when an approval step will not mark as completed or remains locked.',
    role: 'all',
    steps: [
      'Verify the step order sequence. Steps must be completed strictly in order.',
      'Check the assigned gatekeeper user. Verify if their role has the correct permissions (e.g. coordinator vs QA).',
      'Inspect the Audit Logs for any rule validation errors.',
      'Confirm the client review token has not expired (default token lifespan is 30 days).'
    ],
    content: 'Stuck approvals usually occur due to step ordering constraints. An administrator can bypass steps or override the gatekeeper by modifying the configuration settings under the settings panel.'
  },
  {
    id: 'art-06',
    category: 'Troubleshooting',
    type: 'Troubleshooting',
    title: 'Fixing Portal Token Access for External Clients',
    summary: 'What to do when external client review links return expired, unauthorized, or session timeout errors.',
    role: 'client',
    steps: [
      'Go to the active Approval details page.',
      'Verify if client token visibility is set to Client Visible.',
      'Click "Regenerate Token" to generate a fresh, secure URL link.',
      'Send the link directly to the client. Ensure no automated firewalls are stripping query parameters.'
    ],
    content: 'To maintain strict security compliance, client portals use secure UUID strings that expire once an approval stage resolves. Regenerating a link replaces the old token and invalidates previous sessions.'
  },
  {
    id: 'art-07',
    category: 'Troubleshooting',
    type: 'Troubleshooting',
    title: 'Document Upload Failures & CAD Limitations',
    summary: 'Guidelines for resolving uploads of large CAD files, spec sheets, and unsupported file extensions.',
    role: 'coordinator',
    steps: [
      'Verify the file size. Maximum single file limit is 50MB (Starter) or 500MB (Pro/Enterprise).',
      'Check the file extension. Supported extensions include PDF, AI, DXF, zip, CSV, and standard images.',
      'Verify your storage allocation in the Billing dashboard. If storage is exceeded, uploads are blocked.',
      'If the issue persists, clear your browser cache and retry the upload.'
    ],
    content: 'TextileOps stores documents on secure AWS S3 buckets. If an upload fails, check if the document contains corrupt checksum metadata.'
  },
  {
    id: 'art-08',
    category: 'Integrations',
    type: 'Integration Guide',
    title: 'Setting Up Event-Driven Slack & Webhook Triggers',
    summary: 'Connect your company Slack workspaces and outbound webhooks to receive real-time updates on approval verdicts.',
    role: 'admin',
    steps: [
      'Go to the Integrations module dashboard.',
      'Click "+ New Integration" or "+ New Webhook" button.',
      'Enter the Slack Incoming Webhook URL or your API endpoint.',
      'Select event filters (e.g., approval.finalized, revision.created) and click save.'
    ],
    content: 'Outbound integrations operate asynchronously. TextileOps automatically retries failed webhook deliveries up to 5 times with exponential backoff before marking the status as degraded.'
  },
  {
    id: 'art-09',
    category: 'Billing',
    type: 'Policy Explanation',
    title: 'Seat Allocation & Multi-Tenant Subscription Limits',
    summary: 'How user counts, storage capacity, and feature restrictions are governed under the active plan.',
    role: 'admin',
    content: 'TextileOps calculates seat occupancy dynamically based on active team records. If you reach your user seat limit, new team invitations are locked. Deactivating a user releases their seat immediately, without requiring billing adjustments. Extra seats can be purchased on-demand in the Billing dashboard.'
  },
  {
    id: 'art-10',
    category: 'Security & RBAC',
    type: 'Security Guide',
    title: 'Configuring Permission Boundaries (RBAC)',
    summary: 'Understand the access limits between Coordinators, QA Engineers, and External Vendors.',
    role: 'admin',
    content: 'Role-Based Access Control (RBAC) isolates tenant data. Administrators can modify user roles under settings. QA users are restricted to modifying spec sheets and revisions, whereas Coordinators retain write access for clients and approvals. Clients can only interact with shared portal pages.'
  }
];

const categories = [
  { name: 'Getting Started', icon: Compass },
  { name: 'Projects', icon: FolderText },
  { name: 'Samples', icon: FileText },
  { name: 'Approvals', icon: GitPullRequest },
  { name: 'Revisions', icon: Layers },
  { name: 'Tasks', icon: Clock },
  { name: 'Documents', icon: Upload },
  { name: 'Vendors', icon: Users },
  { name: 'Clients', icon: Users },
  { name: 'Analytics', icon: TrendingUp },
  { name: 'Integrations', icon: Cpu },
  { name: 'Security & RBAC', icon: ShieldCheck },
  { name: 'Billing', icon: ShieldCheck },
  { name: 'Troubleshooting', icon: AlertOctagon }
];

// Helper to render lucide icon dynamically
function FolderText(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" />
      <path d="M8 10h8" />
      <path d="M8 14h8" />
    </svg>
  );
}

const shortcuts = [
  { keys: ['⌘', 'K'], desc: 'Launch Command Menu' },
  { keys: ['⌘', 'S'], desc: 'Quick-Save Spec Revision' },
  { keys: ['⌘', 'A'], desc: 'Toggle Sidebar' },
  { keys: ['Esc'], desc: 'Dismiss Open Overlay' }
];

export default function HelpCenterPage() {
  const { addToast } = useToast();
  
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  
  // Support modal trigger
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [supportForm, setSupportForm] = useState({
    type: 'bug',
    subject: '',
    description: '',
    urgency: 'medium'
  });

  // Filter articles based on search, category and user role selections
  const filteredArticles = useMemo(() => {
    return articles.filter(art => {
      const matchesSearch = !search || 
        art.title.toLowerCase().includes(search.toLowerCase()) ||
        art.summary.toLowerCase().includes(search.toLowerCase()) ||
        art.content.toLowerCase().includes(search.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || art.category === selectedCategory;
      
      const matchesRole = selectedRole === 'all' || art.role === 'all' || art.role === selectedRole;

      return matchesSearch && matchesCategory && matchesRole;
    });
  }, [search, selectedCategory, selectedRole]);

  // Split quick start articles
  const quickStartArticles = useMemo(() => {
    return articles.filter(art => art.isQuickStart);
  }, []);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportForm.subject || !supportForm.description) {
      addToast("Please fill in the subject and description", "warning");
      return;
    }
    
    addToast("Ticket successfully generated! Support will respond within 4 hours.", "success");
    setSupportForm({
      type: 'bug',
      subject: '',
      description: '',
      urgency: 'medium'
    });
    setSupportModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold text-text-secondary">
      <title>Documentation Help Center | TextileOps</title>
      <meta name="description" content="Browse how-to guides, FAQ documentation, API specifications, and platform tutorials." />
      <PageHeader
        title="Help Center"
        icon={HelpCircle}
        description="Self-service operational support center, training documentation, and workflow guides for TextileOps."
      />

      {/* Top Filter Bar */}
      <div className="bg-navy-800 p-4 rounded-2xl border border-white/5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          
          {/* Search Box */}
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guides, workflow tutorials, or stuck statuses..."
              className="w-full bg-navy-900 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-brand-teal/50 placeholder-text-muted"
            />
          </div>

          {/* User Role Filter tabs */}
          <div className="flex items-center gap-2 px-3 py-2 bg-navy-900 border border-white/5 rounded-xl">
            <Users className="w-4 h-4 text-text-muted" />
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full bg-transparent text-xs text-white outline-none cursor-pointer"
            >
              <option value="all">All User Roles</option>
              <option value="coordinator">Coordinator Guides</option>
              <option value="qa">QA Engineers</option>
              <option value="admin">Administrators</option>
              <option value="client">Client Portal Help</option>
              <option value="vendor">Vendor Portal Help</option>
            </select>
          </div>

        </div>

        {/* Category quick selectors */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-thin">
          <button
            onClick={() => setSelectedCategory('all')}
            className={cn(
              "px-3 py-1.5 rounded-lg border text-[10px] uppercase font-black tracking-wider transition-all whitespace-nowrap",
              selectedCategory === 'all' 
                ? "bg-brand-teal text-navy-900 border-brand-teal" 
                : "bg-navy-900 border-white/5 text-text-muted hover:text-white"
            )}
          >
            All Categories
          </button>
          {categories.map(cat => {
            const CatIcon = cat.icon;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={cn(
                  "px-3 py-1.5 rounded-lg border text-[10px] uppercase font-black tracking-wider transition-all whitespace-nowrap flex items-center gap-1.5",
                  selectedCategory === cat.name
                    ? "bg-brand-teal text-navy-900 border-brand-teal"
                    : "bg-navy-900 border-white/5 text-text-muted hover:text-white"
                )}
              >
                <CatIcon className="w-3 h-3" />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Main Content Pane */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Quick Start Guides Grid */}
          {selectedCategory === 'all' && !search && (
            <div className="space-y-3">
              <h3 className="text-xs uppercase font-black tracking-wider text-text-muted">Onboarding & Quick Start</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {quickStartArticles.map(art => (
                  <div 
                    key={art.id} 
                    onClick={() => setSelectedArticle(art)}
                    className="p-5 bg-navy-800 border border-white/5 rounded-2xl hover:border-white/10 hover:bg-white/[0.01] transition-all cursor-pointer space-y-3 group"
                  >
                    <div className="flex justify-between items-center">
                      <span className="px-2 py-0.5 border border-brand-teal/10 bg-brand-teal/5 text-brand-teal text-[8px] font-black tracking-wider uppercase rounded font-mono">
                        Quick Start
                      </span>
                      <span className="text-[10px] text-text-muted font-mono">{art.category}</span>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-white text-sm group-hover:text-brand-teal transition-colors flex items-center gap-1">
                        {art.title}
                        <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all translate-x-[-4px] group-hover:translate-x-0" />
                      </h4>
                      <p className="text-[10px] text-text-muted font-normal leading-relaxed">{art.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Guides & Knowledge Base List */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs uppercase font-black tracking-wider text-text-muted">
                {selectedCategory === 'all' ? 'Workflow Guides & Tutorials' : `${selectedCategory} Guides`}
              </h3>
              <span className="text-[10px] text-text-muted font-mono">{filteredArticles.length} articles found</span>
            </div>

            <div className="space-y-2.5">
              {filteredArticles.map(art => (
                <div
                  key={art.id}
                  onClick={() => setSelectedArticle(art)}
                  className="p-4 bg-navy-800 border border-white/5 rounded-xl hover:border-white/10 hover:bg-white/[0.01] transition-all cursor-pointer flex justify-between items-start gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-white/5 text-text-secondary text-[8px] font-black uppercase tracking-wider rounded font-mono">
                        {art.type}
                      </span>
                      <span className="text-[10px] text-text-muted font-mono">{art.category}</span>
                      {art.role && art.role !== 'all' && (
                        <span className="px-1 py-0.5 bg-blue-400/5 text-blue-400 border border-blue-400/10 text-[8px] uppercase tracking-wider font-mono rounded">
                          {art.role}
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      <h4 className="font-bold text-white text-xs group-hover:text-brand-teal transition-colors">
                        {art.title}
                      </h4>
                      <p className="text-[10px] text-text-muted font-normal leading-relaxed">{art.summary}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-white transition-colors mt-1" />
                </div>
              ))}

              {filteredArticles.length === 0 && (
                <div className="p-12 text-center bg-navy-800 rounded-2xl border border-white/5 text-text-muted font-bold">
                  No operational guides match your search or filter settings.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Sidebar Info Panels */}
        <div className="space-y-6">
          
          {/* Quick Support Ticket Widget */}
          <div className="p-5 bg-navy-800 border border-white/5 rounded-2xl space-y-4">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4.5 h-4.5 text-brand-teal" />
              <h4 className="font-black text-white uppercase tracking-wider text-[10px]">On-Demand Support Portal</h4>
            </div>
            
            <p className="text-[10px] text-text-muted font-normal leading-relaxed">
              Encountering a bottleneck or stuck approval status? Reach out to support operations. Typical resolution time: <strong>under 4 hours</strong>.
            </p>

            <button
              onClick={() => setSupportModalOpen(true)}
              className="w-full bg-brand-teal hover:bg-brand-teal-hover text-navy-900 py-2.5 rounded-xl text-center text-[10px] font-black transition-colors"
            >
              Generate Support Ticket
            </button>
          </div>

          {/* Keyboard Shortcuts */}
          <div className="p-5 bg-navy-800 border border-white/5 rounded-2xl space-y-3">
            <h4 className="font-black text-white uppercase tracking-wider text-[10px] flex items-center gap-2">
              <Keyboard className="w-3.5 h-3.5 text-text-muted" /> Keyboard Shortcuts
            </h4>
            <div className="divide-y divide-white/5 font-semibold">
              {shortcuts.map(sh => (
                <div key={sh.desc} className="flex justify-between items-center py-2 text-[10px]">
                  <span className="text-text-muted font-normal">{sh.desc}</span>
                  <div className="flex gap-0.5">
                    {sh.keys.map(k => (
                      <kbd key={k} className="px-1.5 py-0.5 bg-navy-900 border border-white/10 rounded font-mono text-[9px] font-black text-white">
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Release logs / Changelog */}
          <div className="p-5 bg-navy-800 border border-white/5 rounded-2xl space-y-3">
            <h4 className="font-black text-white uppercase tracking-wider text-[10px] flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-text-muted" /> Changelog & Release Notes
            </h4>
            <div className="space-y-3 font-normal text-[10px] text-text-muted leading-relaxed">
              <div>
                <p className="font-bold text-white text-[9px] uppercase tracking-wider font-mono">v1.12.0 • Today</p>
                <p className="mt-0.5">Added dynamic seat governance and storage metrics check limits inside the Billing Dashboard.</p>
              </div>
              <div className="border-t border-white/5 pt-2">
                <p className="font-bold text-white text-[9px] uppercase tracking-wider font-mono">v1.11.0 • 2 weeks ago</p>
                <p className="mt-0.5">Resolved visual rendering delay in webhook execution charts. Added signature hash encryption for API Keys.</p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Forensic / Detailed Article modal view */}
      <Modal
        isOpen={selectedArticle !== null}
        onClose={() => setSelectedArticle(null)}
        title="Operational Guide Investigator"
        size="4xl"
      >
        {selectedArticle && (
          <div className="grid lg:grid-cols-3 gap-6 text-xs text-text-secondary font-medium">
            
            {/* Left Column - Article content and instructions */}
            <div className="lg:col-span-2 space-y-5">
              <div className="bg-navy-900 p-4 border border-white/5 rounded-2xl space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-1.5 py-0.5 bg-white/5 text-text-secondary text-[8px] font-black uppercase tracking-wider rounded font-mono">
                    {selectedArticle.type}
                  </span>
                  <span className="text-[10px] text-text-muted font-mono">{selectedArticle.category}</span>
                  {selectedArticle.role && selectedArticle.role !== 'all' && (
                    <span className="px-1 py-0.5 bg-blue-400/5 text-blue-400 border border-blue-400/10 text-[8px] uppercase tracking-wider font-mono rounded">
                      {selectedArticle.role} Role Guide
                    </span>
                  )}
                </div>

                <h3 className="text-base font-black text-white font-mono">{selectedArticle.title}</h3>
                <p className="text-[10px] text-text-muted font-normal leading-relaxed">{selectedArticle.summary}</p>
              </div>

              {/* Steps block */}
              {selectedArticle.steps && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase text-text-muted tracking-wider">Step-by-Step Execution Path</h4>
                  <div className="space-y-2">
                    {selectedArticle.steps.map((st, idx) => (
                      <div key={idx} className="flex gap-3 items-start bg-navy-900/40 p-3 rounded-xl border border-white/5">
                        <span className="w-5 h-5 bg-brand-teal text-navy-900 rounded-full flex items-center justify-center font-bold text-[9px] shrink-0">
                          {idx + 1}
                        </span>
                        <p className="text-[10px] leading-relaxed text-text-secondary">{st}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Diagram */}
              {selectedArticle.diagram && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase text-text-muted tracking-wider">Workflow Diagram</h4>
                  <div className="bg-navy-900 p-4 rounded-xl border border-white/5 font-mono text-[9px] text-brand-teal text-center select-all whitespace-pre-wrap leading-relaxed">
                    {selectedArticle.diagram}
                  </div>
                </div>
              )}

              {/* Explanatory notes */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-black uppercase text-text-muted tracking-wider">Operational Principles</h4>
                <div className="bg-navy-900 p-4 rounded-xl border border-white/5 leading-relaxed text-text-muted font-normal space-y-2">
                  <p>{selectedArticle.content}</p>
                </div>
              </div>

            </div>

            {/* Right Column - Related Help and troubleshooting context */}
            <div className="bg-navy-900 border border-white/5 p-4 rounded-2xl space-y-5">
              <h4 className="text-[10px] font-black uppercase tracking-wider text-text-muted">Workflow Context</h4>
              
              {/* Linked Platform module */}
              <div className="space-y-1">
                <span className="block text-[9px] uppercase tracking-wider text-text-muted font-bold">Related Platform Workspace</span>
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-brand-teal" />
                  <span className="text-white text-[11px] font-bold">
                    {selectedArticle.category === 'Approvals' && 'Approval Center'}
                    {selectedArticle.category === 'Revisions' && 'Spec Revisions'}
                    {selectedArticle.category === 'Getting Started' && 'Workspace Dashboard'}
                    {selectedArticle.category === 'Vendors' && 'Vendors Portal'}
                    {selectedArticle.category === 'Billing' && 'Billing Workspace'}
                    {selectedArticle.category === 'Troubleshooting' && 'System Audit logs'}
                    {selectedArticle.category === 'Integrations' && 'Operational Connectivity'}
                    {selectedArticle.category === 'Security & RBAC' && 'Roles Configurations'}
                    {!['Approvals','Revisions','Getting Started','Vendors','Billing','Troubleshooting','Integrations','Security & RBAC'].includes(selectedArticle.category) && 'Workspace Dashboard'}
                  </span>
                </div>
              </div>

              {/* Troubleshoot checks */}
              <div className="space-y-2 border-t border-white/5 pt-4">
                <span className="block text-[9px] uppercase tracking-wider text-text-muted font-bold">Critical Guidelines</span>
                <ul className="space-y-2 text-[10px] text-text-muted leading-relaxed font-normal list-disc pl-4">
                  <li>Changes in workflow rules only affect newly created projects or samples.</li>
                  <li>Locked revisions must be unlocked by the designated stage approval gatekeeper.</li>
                  <li>Ensure proper role permissions are assigned before attempting token generation.</li>
                </ul>
              </div>

              {/* Action buttons to go there */}
              <div className="space-y-2 border-t border-white/5 pt-4">
                <button
                  onClick={() => {
                    addToast(`Bypassing help module to active workspace target: ${selectedArticle.category}`, "info");
                    setSelectedArticle(null);
                  }}
                  className="w-full bg-brand-teal hover:bg-brand-teal-hover text-navy-900 py-2.5 rounded-xl font-bold text-[10px] transition-colors flex items-center justify-center gap-1"
                >
                  Navigate to Workspace <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setSelectedArticle(null)}
                  className="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white py-2.5 rounded-xl font-bold text-[10px] transition-colors"
                >
                  Dismiss Guide
                </button>
              </div>

            </div>

          </div>
        )}
      </Modal>

      {/* Support Ticket Creation Modal */}
      <Modal
        isOpen={supportModalOpen}
        onClose={() => setSupportModalOpen(false)}
        title="Open Support Ticket"
        size="md"
      >
        <form onSubmit={handleContactSubmit} className="space-y-4 text-xs font-semibold text-text-secondary">
          
          {/* Issue Type */}
          <div className="space-y-1">
            <label className="block text-[9px] uppercase tracking-wider text-text-muted">Classification</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'bug', label: 'Bug Report' },
                { id: 'workflow', label: 'Stuck Workflow' },
                { id: 'feature', label: 'Feature Idea' }
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSupportForm({ ...supportForm, type: opt.id })}
                  className={cn(
                    "py-2 rounded-lg border text-[10px] text-center transition-all font-bold",
                    supportForm.type === opt.id 
                      ? "bg-brand-teal/10 border-brand-teal text-brand-teal" 
                      : "bg-navy-900 border-white/5 text-text-muted hover:text-white"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subject */}
          <div className="space-y-1">
            <label className="block text-[9px] uppercase tracking-wider text-text-muted">Subject / Short Description</label>
            <input
              type="text"
              required
              value={supportForm.subject}
              onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
              placeholder="e.g. Revision Locking fails during vendor QC review"
              className="w-full bg-navy-900 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal/50"
            />
          </div>

          {/* Details */}
          <div className="space-y-1">
            <label className="block text-[9px] uppercase tracking-wider text-text-muted">Bottleneck Details & Reproduction Steps</label>
            <textarea
              required
              rows={4}
              value={supportForm.description}
              onChange={(e) => setSupportForm({ ...supportForm, description: e.target.value })}
              placeholder="Detail exactly what stage the workflow is stuck in, including project IDs or sample IDs if relevant."
              className="w-full bg-navy-900 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal/50 resize-none font-normal"
            />
          </div>

          {/* Urgency */}
          <div className="space-y-1">
            <label className="block text-[9px] uppercase tracking-wider text-text-muted">Operational Urgency</label>
            <select
              value={supportForm.urgency}
              onChange={(e) => setSupportForm({ ...supportForm, urgency: e.target.value })}
              className="w-full bg-navy-900 border border-white/5 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-teal/50 cursor-pointer"
            >
              <option value="low">Low (Standard documentation question)</option>
              <option value="medium">Medium (Workflow obstacle / blocked QA task)</option>
              <option value="high">High (Production deadline at risk - priority support)</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-2 justify-end pt-2 border-t border-white/5">
            <button
              type="button"
              onClick={() => setSupportModalOpen(false)}
              className="bg-navy-900 border border-white/5 hover:bg-white/5 text-white px-4 py-2 rounded-xl text-[10px] font-black transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-brand-teal hover:bg-brand-teal-hover text-navy-900 px-5 py-2 rounded-xl text-[10px] font-black transition-colors flex items-center gap-1.5"
            >
              Send Request <Send className="w-3.5 h-3.5" />
            </button>
          </div>

        </form>
      </Modal>

    </div>
  );
}
