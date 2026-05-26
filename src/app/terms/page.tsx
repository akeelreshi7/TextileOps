'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Menu,
  X,
  Search,
  ArrowUp,
  Info,
  ExternalLink,
  ChevronRight,
  Shield,
  FileText,
  HelpCircle,
  BookOpen,
  ArrowUpRight
} from 'lucide-react';

interface TermSection {
  id: string;
  num: number;
  title: string;
  tldr: string;
  keywords: string[];
  searchContent: string;
  content: React.ReactNode;
}

export default function TermsPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileTocOpen, setIsMobileTocOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('about');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Define the 29 sections of the Terms of Service
  const SECTIONS: TermSection[] = [
    {
      id: "about",
      num: 1,
      title: "About TextileOps",
      tldr: "TextileOps is a cloud-based operational workflow platform for textile manufacturing, owned and operated by Archenos.",
      keywords: ["project", "workflow", "revision", "archenos", "analytics", "collaboration", "api", "reporting", "export", "dashboard"],
      searchContent: "TextileOps is a cloud-based operational workflow and manufacturing coordination platform designed for textile manufacturers, sourcing companies, production coordinators, vendors, suppliers, quality assurance teams, operational departments, and related businesses. Project management approval workflows revision and version control systems operational task coordination manufacturing document management audit logging workflow tracking analytics operational reporting vendor client collaboration portals notifications workflow automation apis integrations file storage operational exports team collaboration systems.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            TextileOps is a cloud-based operational workflow and manufacturing coordination platform designed for textile manufacturers, sourcing companies, production coordinators, vendors, suppliers, quality assurance teams, operational departments, and related businesses.
          </p>
          <p className="leading-relaxed font-semibold text-white">The Services may include:</p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-text-secondary pl-2 border-l-2 border-brand-teal/30">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              Project management
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              Approval workflows
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              Revision and version control
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              Operational task coordination
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              Manufacturing document management
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              Audit logging and tracking
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              Analytics and reporting
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              Vendor and client collaboration
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              Notifications and automation
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              APIs and integrations
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              File storage and exports
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
              Team collaboration systems
            </li>
          </ul>
          <p className="leading-relaxed mt-4">
            TextileOps is operated by <a href="https://www.archenos.com" target="_blank" rel="noopener noreferrer" className="text-brand-teal hover:text-brand-teal-hover transition-colors font-bold inline-flex items-center gap-1">Archenos <ArrowUpRight className="w-3.5 h-3.5" /></a>.
          </p>
        </div>
      )
    },
    {
      id: "eligibility",
      num: 2,
      title: "Eligibility",
      tldr: "You must have the legal capacity and authority to bind your organization to these Terms.",
      keywords: ["eligible", "binding", "authority", "laws", "organization", "corporate"],
      searchContent: "You may use the Services only if: You are legally capable of entering into a binding agreement. You are authorized to act on behalf of your organization or business. Your use of the Services complies with all applicable laws and regulations. By using TextileOps on behalf of an organization, you represent and warrant that you have authority to bind that organization to these Terms.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">You may use the Services only if:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>You are legally capable of entering into a binding agreement.</li>
            <li>You are authorized to act on behalf of your organization or business.</li>
            <li>Your use of the Services complies with all applicable laws and regulations.</li>
          </ul>
          <p className="leading-relaxed mt-2 text-sm text-text-muted">
            By using TextileOps on behalf of an organization, you represent and warrant that you have authority to bind that organization to these Terms.
          </p>
        </div>
      )
    },
    {
      id: "organizational-accounts",
      num: 3,
      title: "Organizational Accounts",
      tldr: "Organizations are fully responsible for workspace security, user permissions, and all activities under their account.",
      keywords: ["workspaces", "security", "permissions", "roles", "employee", "contractor", "compliance"],
      searchContent: "Organizations may create operational workspaces within TextileOps. Organizations are responsible for: Maintaining account security Managing user permissions and roles Monitoring authorized access Ensuring compliance with internal operational policies All activities performed under their workspace. Organizations remain fully responsible for actions performed by employees, contractors, vendors, clients, coordinators, or invited users within their workspace.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            Organizations may create operational workspaces within TextileOps.
          </p>
          <p className="leading-relaxed font-semibold text-white">Organizations are responsible for:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Maintaining account security and access control.</li>
            <li>Managing user permissions, seats, and roles dynamically.</li>
            <li>Monitoring authorized access to protect sensitive manufacturing details.</li>
            <li>Ensuring compliance with internal organizational policies and standards.</li>
            <li>All activities performed under their created workspace.</li>
          </ul>
          <p className="leading-relaxed text-sm bg-navy-800 border border-white/5 rounded-lg p-3 text-text-secondary italic">
            Organizations remain fully responsible for actions performed by employees, contractors, vendors, clients, coordinators, or invited users within their workspace.
          </p>
        </div>
      )
    },
    {
      id: "user-accounts",
      num: 4,
      title: "User Accounts & Security",
      tldr: "Keep your credentials secure. Immediately notify us of any compromise. We reserve the right to suspend accounts.",
      keywords: ["login", "credentials", "passwords", "api keys", "tokens", "unauthorized", "compromise", "suspend", "security"],
      searchContent: "You are responsible for maintaining the confidentiality of: Login credentials Passwords API keys Authentication tokens Access devices. You agree to immediately notify Archenos if you suspect: Unauthorized access Credential compromise Suspicious activity Security vulnerabilities. Archenos reserves the right to suspend, restrict, or terminate access where security risks or suspicious activity are detected.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            You are responsible for maintaining the confidentiality of login credentials, passwords, API keys, authentication tokens, and access devices.
          </p>
          <p className="leading-relaxed">
            You agree to immediately notify Archenos if you suspect:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Unauthorized access to your user account or workspace.</li>
            <li>Credential compromise or password leaks.</li>
            <li>Suspicious activity within your operational workflows.</li>
            <li>Security vulnerabilities in our API or dashboards.</li>
          </ul>
          <p className="leading-relaxed text-brand-teal text-sm font-semibold">
            Archenos reserves the right to suspend, restrict, or terminate access where security risks or suspicious activity are detected.
          </p>
        </div>
      )
    },
    {
      id: "subscription-plans",
      num: 5,
      title: "Subscription Plans",
      tldr: "We offer multiple subscription tiers with varying features, limits, and pricing which may change over time.",
      keywords: ["billing", "pricing", "plans", "seats", "features", "storage", "modules", "integrations"],
      searchContent: "TextileOps may offer multiple subscription plans with varying: Operational modules Storage limits Member or seat limits Integrations API access Reporting capabilities Automation features Support levels Portal access. Features and pricing may change over time. Certain features may only be available on higher-tier subscription plans.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            TextileOps may offer multiple subscription plans with varying operational modules, storage limits, member or seat limits, integrations, API access, reporting capabilities, automation features, support levels, and portal access.
          </p>
          <p className="leading-relaxed text-text-secondary">
            Features and pricing may change over time. Certain premium features or integrations may only be available on higher-tier subscription plans.
          </p>
        </div>
      )
    },
    {
      id: "free-trial",
      num: 6,
      title: "Free Trial",
      tldr: "Trials typically last 14 days and may automatically transition to paid subscriptions unless canceled.",
      keywords: ["free trial", "14 days", "cancel", "credit card", "automatic renewal", "limitations"],
      searchContent: "TextileOps may provide limited free trials for eligible organizations. Unless otherwise specified: Free trials last for 14 calendar days. A valid payment method may be required to activate a trial. Trial accounts may contain storage, export, automation, API, or member limitations. Trial eligibility may be restricted to one organization or one user. If you do not cancel before the trial period expires, your selected subscription may automatically begin and your payment method may be charged accordingly. You are solely responsible for canceling before the trial ends if you do not wish to continue using the Services.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            TextileOps may provide limited free trials for eligible organizations. Unless otherwise specified:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Free trials last for <strong className="text-white">14 calendar days</strong>.</li>
            <li>A valid payment method may be required to activate a trial.</li>
            <li>Trial accounts may contain storage, export, automation, API, or member limitations.</li>
            <li>Trial eligibility may be restricted to one organization or one user.</li>
          </ul>
          <p className="leading-relaxed text-sm bg-brand-teal/10 border border-brand-teal/20 rounded-lg p-3 text-text-secondary">
            <strong>Warning:</strong> If you do not cancel before the trial period expires, your selected subscription may automatically begin and your payment method may be charged. You are solely responsible for canceling before the trial ends.
          </p>
        </div>
      )
    },
    {
      id: "billing-payments",
      num: 7,
      title: "Billing & Payments",
      tldr: "Subscriptions are billed on a recurring basis. Failure to complete payments will restrict access or suspend your workspace.",
      keywords: ["recurring", "billing cycle", "card", "tax", "taxes", "renewals", "suspension", "overage", "storage", "seats"],
      searchContent: "Subscriptions are billed on a recurring basis according to the selected billing cycle. By subscribing to TextileOps, you authorize TextileOps, Archenos, and its payment providers to charge your selected payment method for: Subscription renewals Applicable taxes Usage overages Additional storage Additional seats or members Add-on services Other authorized charges. Failure to complete payment may result in: Restricted access Workspace suspension Loss of features Account termination. All prices are exclusive of applicable taxes unless otherwise stated.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            Subscriptions are billed on a recurring basis according to the selected billing cycle. By subscribing, you authorize us to charge your payment method for:
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-text-secondary pl-2 border-l-2 border-brand-teal/30">
            <li>• Subscription renewals</li>
            <li>• Applicable taxes</li>
            <li>• Usage overages</li>
            <li>• Additional storage</li>
            <li>• Additional seats or members</li>
            <li>• Add-on services</li>
          </ul>
          <p className="leading-relaxed text-text-secondary mt-2">
            Failure to complete payment may result in restricted access, workspace suspension, loss of features, or account termination. All prices are exclusive of applicable taxes unless otherwise stated.
          </p>
        </div>
      )
    },
    {
      id: "payment-providers",
      num: 8,
      title: "Payment Providers",
      tldr: "Payments are securely processed via Paddle. We do not store complete payment card data.",
      keywords: ["paddle", "credit card", "security", "privacy policy", "processor"],
      searchContent: "Payments for TextileOps are processed through third-party payment providers including Paddle and its associated infrastructure partners. Your use of payment systems may also be governed by the terms and privacy policies of Paddle. Archenos does not directly store complete payment card information.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            Payments for TextileOps are processed through third-party payment providers including{' '}
            <a href="https://www.paddle.com?utm_source=chatgpt.com" target="_blank" rel="noopener noreferrer" className="text-brand-teal hover:underline inline-flex items-center gap-1">Paddle <ArrowUpRight className="w-3 h-3" /></a>{' '}
            and its associated infrastructure partners.
          </p>
          <p className="leading-relaxed text-text-secondary">
            Your use of payment systems may also be governed by the terms and privacy policies of Paddle.
          </p>
          <p className="leading-relaxed text-sm text-text-muted mt-2">
            Archenos does not directly store complete payment card information.
          </p>
        </div>
      )
    },
    {
      id: "refund-policy",
      num: 9,
      title: "Refund Policy",
      tldr: "Payments are generally non-refundable. Exceptional refund cases are reviewed at Archenos's sole discretion.",
      keywords: ["refunds", "non-refundable", "exceptional", "duplicate charge", "renewal error", "annual subscription"],
      searchContent: "Due to the nature of digital operational software services, subscription payments are generally non-refundable once a billing cycle has started. However, TextileOps may review refund requests on a case-by-case basis under exceptional circumstances, including: Duplicate charges Accidental renewals Billing errors Significant technical failures preventing reasonable platform usage. Refund decisions remain at the sole discretion of Archenos except where refunds are required by applicable law. Annual subscriptions may be eligible for limited prorated refund consideration depending on: Workspace activity Storage consumption Generated exports Operational usage Integrations utilized Number of active members.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            Due to the nature of digital operational software services, subscription payments are generally non-refundable once a billing cycle has started.
          </p>
          <p className="leading-relaxed text-text-secondary">
            However, we may review refund requests on a case-by-case basis under exceptional circumstances, including:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Duplicate charges or billing errors.</li>
            <li>Accidental subscription renewals.</li>
            <li>Significant technical failures preventing reasonable platform usage.</li>
          </ul>
          <p className="leading-relaxed">
            Annual subscriptions may be eligible for limited prorated refund consideration depending on workspace activity, storage consumption, generated exports, and integrations utilized.
          </p>
        </div>
      )
    },
    {
      id: "cancellation",
      num: 10,
      title: "Cancellation",
      tldr: "Cancel anytime to stop recurring charges. Access remains active until the end of your billing cycle.",
      keywords: ["cancel", "subscription", "billing cycle", "terminate", "retention", "deactivate"],
      searchContent: "You may cancel your subscription at any time through your account settings or billing portal. Upon cancellation: Your subscription remains active until the end of the billing period. Future recurring billing stops. Certain features may become inaccessible after expiration. Archenos may retain operational records, backups, audit logs, or archived data for compliance, recovery, security, or legal purposes.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            You may cancel your subscription at any time through your account settings or billing portal.
          </p>
          <p className="leading-relaxed font-semibold text-white">Upon cancellation:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Your subscription remains active until the end of the current billing period.</li>
            <li>Future recurring billing stops.</li>
            <li>Certain features may become inaccessible after expiration.</li>
          </ul>
          <p className="leading-relaxed text-sm text-text-muted">
            Archenos may retain operational records, backups, audit logs, or archived data for compliance, recovery, security, or legal purposes.
          </p>
        </div>
      )
    },
    {
      id: "usage-limits",
      num: 11,
      title: "Usage Limits",
      tldr: "Subscription plans have storage, seat, and API limits. Exceeding limits requires upgrades or additional fees.",
      keywords: ["capacity", "seats", "api request", "automations", "exports", "limitations", "excessive", "overage"],
      searchContent: "Subscription plans may include limitations relating to: Storage capacity Member seats Active projects API requests Workflow automations Reports Exports Integrations Portal access Document retention. Exceeding operational limits may: Restrict additional usage Require plan upgrades Trigger additional fees.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            Subscription plans may include limitations relating to storage capacity, member seats, active projects, API requests, workflow automations, reports, exports, integrations, portal access, and document retention.
          </p>
          <p className="leading-relaxed text-brand-teal">
            Exceeding operational limits may restrict additional usage, require plan upgrades, or trigger additional fees.
          </p>
        </div>
      )
    },
    {
      id: "acceptable-use",
      num: 12,
      title: "Acceptable Use",
      tldr: "Do not misuse the services, attack infrastructure, scrape data, reverse engineer, or engage in illegal activities.",
      keywords: ["prohibited", "misuse", "malicious", "hacking", "scraping", "reverse engineer", "abuse", "fraud"],
      searchContent: "You agree not to: Misuse the Services Interfere with platform stability Upload malicious code Attempt unauthorized access Reverse engineer the Services Abuse APIs or integrations Circumvent operational restrictions Overload infrastructure systems Scrape or harvest data without authorization. You may not use TextileOps for: Fraudulent activities Illegal conduct Harmful automation Malicious operational behavior Security attacks Infrastructure abuse.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed font-semibold text-white">You agree not to:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Interfere with platform stability or overload infrastructure.</li>
            <li>Upload malicious code, viruses, or trojan horses.</li>
            <li>Attempt unauthorized access or circumvent security.</li>
            <li>Reverse engineer, decompile, or copy operational frameworks.</li>
            <li>Abuse APIs, automation modules, or integrations.</li>
            <li>Scrape or harvest data without explicit written authorization.</li>
          </ul>
          <p className="leading-relaxed font-semibold text-white mt-4">You may not use TextileOps for:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Fraudulent activities or illegal conduct.</li>
            <li>Harmful automation, spamming, or security attacks.</li>
            <li>Any conduct that disrupts the platform for other users.</li>
          </ul>
        </div>
      )
    },
    {
      id: "abuse-prevention",
      num: 13,
      title: "Abuse Prevention",
      tldr: "We reserve the right to suspend or ban accounts involved in fraud, trial abuse, scraping, or security threats.",
      keywords: ["suspend", "trial abuse", "chargebacks", "scraping", "termination", "threats", "fraud"],
      searchContent: "Archenos reserves the right to suspend or terminate accounts involved in: Fraudulent activity Excessive trial abuse Repeated chargebacks Unauthorized scraping Operational misuse Abusive storage consumption Platform disruption Security threats Malicious automation. Where permitted by law, such actions may result in immediate suspension without refund.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            Archenos reserves the right to suspend or terminate accounts involved in:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary grid grid-cols-1 md:grid-cols-2 gap-1">
            <li>• Fraudulent activity</li>
            <li>• Excessive trial abuse</li>
            <li>• Repeated chargebacks</li>
            <li>• Unauthorized scraping</li>
            <li>• Operational misuse</li>
            <li>• Abusive storage consumption</li>
            <li>• Platform disruption</li>
            <li>• Security threats</li>
            <li>• Malicious automation</li>
          </ul>
          <p className="leading-relaxed text-sm bg-status-urgent/10 border border-status-urgent/20 text-text-secondary rounded-lg p-3">
            <strong>Critical:</strong> Where permitted by law, such actions may result in immediate workspace suspension without refund.
          </p>
        </div>
      )
    },
    {
      id: "customer-data",
      num: 14,
      title: "Customer Data & Content",
      tldr: "You own your data. You grant us a limited license to process and display it to operate the platform.",
      keywords: ["ownership", "license", "storage", "backup", "accuracy", "upload", "rights"],
      searchContent: "You retain ownership of organizational data uploaded or created within TextileOps. You grant Archenos a limited license to: Host Process Store Transmit Backup Display such data solely for operating, supporting, securing, and improving the Services. You are solely responsible for: Uploaded content Operational records Data legality Data accuracy Obtaining required permissions.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            You retain ownership of organizational data uploaded or created within TextileOps.
          </p>
          <p className="leading-relaxed">
            You grant Archenos a limited, worldwide license to host, process, store, transmit, backup, and display such data <strong className="text-white">solely</strong> for operating, supporting, securing, and improving the Services.
          </p>
          <p className="leading-relaxed font-semibold text-white">You are solely responsible for:</p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>All uploaded content and operational records.</li>
            <li>The legality and accuracy of your data.</li>
            <li>Obtaining all necessary permissions from third parties.</li>
          </ul>
        </div>
      )
    },
    {
      id: "documents-records",
      num: 15,
      title: "Documents, Reports & Operational Records",
      tldr: "Workflow approvals and audit logs may remain immutable to maintain operational and audit integrity.",
      keywords: ["approvals", "revisions", "audit logs", "immutable", "backups", "traceability", "compliance"],
      searchContent: "TextileOps may generate or store: Approvals Revisions Reports Audit logs Workflow records Operational histories Documents Analytics snapshots. Some operational records may remain immutable for: Auditability Compliance Workflow traceability Operational integrity. Deleted records may temporarily persist within backups or archived infrastructure systems.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            TextileOps may generate or store approvals, revisions, reports, audit logs, workflow records, operational histories, documents, and analytics snapshots.
          </p>
          <p className="leading-relaxed bg-navy-800 border border-white/5 p-3 rounded-lg text-sm text-text-secondary">
            <strong>Immutability Notice:</strong> Some operational records may remain immutable for auditability, compliance, workflow traceability, and operational integrity. Deleted records may temporarily persist within backups.
          </p>
        </div>
      )
    },
    {
      id: "infrastructure-providers",
      num: 16,
      title: "Infrastructure & Third-Party Services",
      tldr: "We utilize robust cloud infrastructure, but no online service is 100% secure or guarantees continuous uptime.",
      keywords: ["cloudflare", "vercel", "supabase", "aws", "storage", "email", "security", "safeguards"],
      searchContent: "TextileOps may utilize third-party providers including: Cloudflare Vercel Supabase AWS-compatible storage providers Email delivery systems Monitoring services Analytics providers. While Archenos implements commercially reasonable safeguards, no online platform can guarantee complete security or uninterrupted availability.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            TextileOps may utilize third-party providers including:
          </p>
          <ul className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm text-text-secondary pl-2 border-l-2 border-brand-teal/30 mb-4">
            <li>
              <a href="https://www.cloudflare.com?utm_source=chatgpt.com" target="_blank" rel="noopener noreferrer" className="text-brand-teal hover:underline inline-flex items-center gap-1">Cloudflare <ArrowUpRight className="w-3.5 h-3.5" /></a>
            </li>
            <li>
              <a href="https://vercel.com?utm_source=chatgpt.com" target="_blank" rel="noopener noreferrer" className="text-brand-teal hover:underline inline-flex items-center gap-1">Vercel <ArrowUpRight className="w-3.5 h-3.5" /></a>
            </li>
            <li>
              <a href="https://supabase.com?utm_source=chatgpt.com" target="_blank" rel="noopener noreferrer" className="text-brand-teal hover:underline inline-flex items-center gap-1">Supabase <ArrowUpRight className="w-3.5 h-3.5" /></a>
            </li>
            <li>AWS S3 compatible storage</li>
            <li>Email delivery systems</li>
            <li>Monitoring providers</li>
          </ul>
          <p className="leading-relaxed text-sm text-text-muted">
            While Archenos implements commercially reasonable safeguards, no online platform can guarantee complete security or uninterrupted availability.
          </p>
        </div>
      )
    },
    {
      id: "integrations-apis",
      num: 17,
      title: "Integrations & APIs",
      tldr: "Integrations are provided for convenience. We are not responsible for third-party service failures or data loss.",
      keywords: ["integrations", "apis", "external", "third-party tools", "failures", "downtime"],
      searchContent: "TextileOps may support integrations with: Communication systems Email providers Automation platforms Storage systems APIs External enterprise tools. Archenos is not responsible for: Third-party downtime Integration failures External data loss Actions performed by external providers. Use of third-party integrations may also be governed by separate third-party terms.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            TextileOps may support integrations with communication systems, email providers, automation platforms, storage systems, APIs, and external enterprise tools.
          </p>
          <p className="leading-relaxed font-semibold text-white">Archenos is not responsible for:</p>
          <ul className="list-disc pl-6 space-y-1 text-text-secondary">
            <li>Third-party downtime or outages.</li>
            <li>Integration failures.</li>
            <li>External data loss.</li>
            <li>Actions performed by external providers.</li>
          </ul>
          <p className="leading-relaxed text-sm text-text-muted mt-2">
            Use of third-party integrations may also be governed by separate third-party terms.
          </p>
        </div>
      )
    },
    {
      id: "availability-changes",
      num: 18,
      title: "Availability & Service Changes",
      tldr: "We continuously update features and perform maintenance. Downtime may occur.",
      keywords: ["maintenance", "features", "updates", "upgrades", "availability", "downtime"],
      searchContent: "Archenos may: Improve workflows Modify interfaces Add or remove features Update operational systems Perform maintenance Suspend portions of the Services. We do not guarantee uninterrupted or error-free operation. Infrastructure upgrades, maintenance, incidents, or provider outages may temporarily affect availability.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            Archenos may improve workflows, modify interfaces, add or remove features, update operational systems, perform maintenance, or suspend portions of the Services.
          </p>
          <p className="leading-relaxed text-text-secondary">
            We do not guarantee uninterrupted or error-free operation. Infrastructure upgrades, scheduled maintenance, security incidents, or provider outages may temporarily affect availability.
          </p>
        </div>
      )
    },
    {
      id: "intellectual-property",
      num: 19,
      title: "Intellectual Property",
      tldr: "TextileOps codebase, designs, branding, and workflow structures are the sole property of Archenos.",
      keywords: ["intellectual property", "trademarks", "copyright", "proprietary", "logos", "workflows", "branding"],
      searchContent: "TextileOps and all related systems, including: Software Workflows Operational frameworks Branding Logos APIs Reports Interfaces Documentation Analytics systems are owned by Archenos and protected under applicable intellectual property laws. You may not: Reproduce Distribute Reverse engineer Resell Create derivative works Copy operational frameworks without prior written authorization.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            TextileOps and all related systems (software, workflows, operational frameworks, branding, logos, APIs, reports, interfaces, documentation, and analytics systems) are owned by Archenos and protected under intellectual property laws.
          </p>
          <p className="leading-relaxed font-semibold text-white">You may not:</p>
          <ul className="list-disc pl-6 space-y-1 text-text-secondary">
            <li>Reproduce or distribute any part of the service.</li>
            <li>Reverse engineer, decompile, or disassemble our code.</li>
            <li>Resell or create derivative works.</li>
            <li>Copy our operational frameworks or user interfaces.</li>
          </ul>
        </div>
      )
    },
    {
      id: "confidentiality",
      num: 20,
      title: "Confidentiality",
      tldr: "Both parties agree to protect proprietary business data, workflows, and technical details.",
      keywords: ["confidential", "nda", "secrets", "manufacturing", "workflows", "pricing"],
      searchContent: "Both parties agree to protect confidential information disclosed during use of the Services. Confidential information includes: Operational workflows Manufacturing processes Internal business information Technical infrastructure Pricing information Customer data Trade secrets. Confidentiality obligations survive termination of the agreement.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            Both parties agree to protect confidential information disclosed during use of the Services.
          </p>
          <p className="leading-relaxed font-semibold text-white">Confidential information includes:</p>
          <ul className="list-disc pl-6 space-y-1 text-text-secondary">
            <li>Operational workflows and manufacturing processes.</li>
            <li>Internal business information and pricing plans.</li>
            <li>Technical infrastructure and API frameworks.</li>
            <li>Customer data and trade secrets.</li>
          </ul>
          <p className="leading-relaxed text-sm text-text-muted mt-2">
            Confidentiality obligations survive termination of the agreement.
          </p>
        </div>
      )
    },
    {
      id: "audit-logs",
      num: 21,
      title: "Audit Logs & Monitoring",
      tldr: "Audit logs are automatically generated for security, billing events, and workflow integrity.",
      keywords: ["monitoring", "audit logs", "history", "compliance", "fraud prevention", "tracking"],
      searchContent: "TextileOps may automatically generate audit logs relating to: Workflow actions Approvals Revisions Exports Document access Login activity Permissions Billing events API usage Operational activities. These logs may be used for: Security Compliance Fraud prevention Operational integrity Service improvement.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            TextileOps may automatically generate audit logs relating to:
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-1 text-sm text-text-secondary pl-2 border-l-2 border-brand-teal/30">
            <li>• Workflow actions and approvals</li>
            <li>• Revisions and exports</li>
            <li>• Document access and permission changes</li>
            <li>• Login activity and device identification</li>
            <li>• Billing events and API usage</li>
          </ul>
          <p className="leading-relaxed text-sm text-text-muted mt-2">
            These logs may be used for security, compliance, fraud prevention, operational integrity, and service improvement.
          </p>
        </div>
      )
    },
    {
      id: "suspension-termination",
      num: 22,
      title: "Suspension & Termination",
      tldr: "Violating terms or missing payments can lead to suspension or data deletion.",
      keywords: ["terminate", "suspend", "unpaid", "fraud", "deactivate", "data deletion"],
      searchContent: "Archenos reserves the right to suspend or terminate access where: These Terms are violated Payment obligations remain unpaid Fraudulent activity occurs Abuse is detected Security risks are identified. Termination may result in: Restricted access Workspace deactivation Scheduled deletion of operational data after retention periods.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            Archenos reserves the right to suspend or terminate access where:
          </p>
          <ul className="list-disc pl-6 space-y-1 text-text-secondary">
            <li>These Terms are violated.</li>
            <li>Payment obligations remain unpaid.</li>
            <li>Fraudulent activity occurs or abuse is detected.</li>
            <li>Security risks or credential leaks are identified.</li>
          </ul>
          <p className="leading-relaxed mt-2">
            Termination may result in restricted access, workspace deactivation, and scheduled deletion of operational data after retention periods.
          </p>
        </div>
      )
    },
    {
      id: "disclaimer-warranties",
      num: 23,
      title: "Disclaimer of Warranties",
      tldr: "The platform is provided 'as is'. We disclaim all merchantability, availability, or operational outcome guarantees.",
      keywords: ["disclaimer", "as is", "warranties", "guarantees", "outcomes", "merchantability"],
      searchContent: "TextileOps is provided on an as is and as available basis. To the maximum extent permitted by law, Archenos disclaims all warranties including: Merchantability Fitness for a particular purpose Non-infringement Uninterrupted availability. Archenos does not guarantee: Operational outcomes Manufacturing results Continuous availability Error-free analytics Uninterrupted workflows.",
      content: (
        <div className="space-y-4 font-mono text-xs bg-navy-800 border border-white/5 rounded-lg p-3 text-text-secondary">
          <p className="mb-2 uppercase font-bold tracking-wider text-white">Disclaimer of Warranties</p>
          <p className="mb-2">
            TEXTILEOPS IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS. TO THE MAXIMUM EXTENT PERMITTED BY LAW, ARCHENOS DISCLAIMS ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, AND UNINTERRUPTED AVAILABILITY.
          </p>
          <p>
            ARCHENOS DOES NOT GUARANTEE OPERATIONAL OUTCOMES, MANUFACTURING RESULTS, CONTINUOUS AVAILABILITY, ERROR-FREE ANALYTICS, OR UNINTERRUPTED WORKFLOWS.
          </p>
        </div>
      )
    },
    {
      id: "limitation-liability",
      num: 24,
      title: "Limitation of Liability",
      tldr: "Our total liability is strictly capped at the amount paid by you over the preceding 12 months.",
      keywords: ["liability", "cap", "damages", "consequential", "delays", "lost profits", "business interruption"],
      searchContent: "To the maximum extent permitted by law, Archenos and TextileOps shall not be liable for: Indirect damages Operational delays Production losses Lost profits Lost data Business interruption Consequential damages. Our total liability relating to the Services shall not exceed the total amount paid by you to TextileOps during the 12 months preceding the event giving rise to liability.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            To the maximum extent permitted by law, Archenos and TextileOps shall not be liable for:
          </p>
          <ul className="list-disc pl-6 space-y-1 text-text-secondary">
            <li>Indirect or consequential damages.</li>
            <li>Operational delays or production losses.</li>
            <li>Lost profits or lost data.</li>
            <li>Business interruption.</li>
          </ul>
          <p className="leading-relaxed text-sm bg-brand-teal/10 border border-brand-teal/20 text-white rounded-lg p-3">
            <strong>Liability Cap:</strong> Our total liability relating to the Services shall not exceed the total amount paid by you to TextileOps during the 12 months preceding the event giving rise to liability.
          </p>
        </div>
      )
    },
    {
      id: "indemnification",
      num: 25,
      title: "Indemnification",
      tldr: "You agree to hold us harmless from claims arising out of your misuse of the platform or violation of terms.",
      keywords: ["indemnify", "indemnity", "hold harmless", "claims", "misuse", "conduct"],
      searchContent: "You agree to indemnify and hold harmless Archenos, TextileOps, affiliates, employees, contractors, and partners from claims arising from: Your misuse of the Services Violations of these Terms Uploaded content Illegal conduct Operational misuse.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            You agree to indemnify and hold harmless Archenos, TextileOps, affiliates, employees, contractors, and partners from claims arising from:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-text-secondary">
            <li>Your misuse of the Services.</li>
            <li>Violations of these Terms.</li>
            <li>Uploaded content or intellectual property disputes.</li>
            <li>Illegal conduct or operational misuse.</li>
          </ul>
        </div>
      )
    },
    {
      id: "governing-law",
      num: 26,
      title: "Governing Law",
      tldr: "Terms are governed by the laws of Archenos's jurisdiction, and disputes will be resolved in authorized courts.",
      keywords: ["governing law", "jurisdiction", "disputes", "courts", "arbitration"],
      searchContent: "These Terms shall be governed and interpreted in accordance with the laws applicable to Archenos operations, without regard to conflict of law principles. Disputes shall be resolved through authorized courts or dispute resolution procedures.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            These Terms shall be governed and interpreted in accordance with the laws applicable to Archenos operations, without regard to conflict of law principles.
          </p>
          <p className="leading-relaxed text-text-secondary">
            Disputes shall be resolved through authorized courts or dispute resolution procedures within the relevant jurisdiction.
          </p>
        </div>
      )
    },
    {
      id: "changes-terms",
      num: 27,
      title: "Changes to These Terms",
      tldr: "We may update these Terms at any time. Continued use of the platform constitutes agreement.",
      keywords: ["updates", "changes", "modify", "notification", "announcement", "agreement"],
      searchContent: "Archenos may modify these Terms periodically. Material updates may be communicated through: Platform notifications Email notices Website announcements. Continued use of TextileOps after updated Terms become effective constitutes acceptance of the revised Terms.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            Archenos may modify these Terms periodically. Material updates may be communicated through:
          </p>
          <ul className="list-disc pl-6 space-y-1 text-text-secondary">
            <li>Platform dashboard notifications.</li>
            <li>Email notices directly to account administrators.</li>
            <li>Website announcements on the login portal.</li>
          </ul>
          <p className="leading-relaxed mt-2 text-sm text-text-muted">
            Continued use of TextileOps after updated Terms become effective constitutes acceptance of the revised Terms.
          </p>
        </div>
      )
    },
    {
      id: "contact-information",
      num: 28,
      title: "Contact Information",
      tldr: "For billing, compliance, support, or legal inquiries, reach out to our dedicated email addresses.",
      keywords: ["contact", "support", "legal", "address", "email", "archenos"],
      searchContent: "For billing, operational, legal, or compliance inquiries: Archenos Website: Archenos Platform: TextileOps Support: textileops@archenos.com Legal: legal@archenos.com.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed font-semibold text-white">For billing, operational, legal, or compliance inquiries:</p>
          <div className="bg-navy-800 border border-white/5 rounded-lg p-5 space-y-3 text-sm text-text-secondary">
            <p><strong>Archenos</strong></p>
            <p>Website: <a href="https://archenos.com?utm_source=chatgpt.com" target="_blank" rel="noopener noreferrer" className="text-brand-teal hover:underline font-bold">archenos.com</a></p>
            <p>Platform: <a href="https://textileops.com?utm_source=chatgpt.com" target="_blank" rel="noopener noreferrer" className="text-brand-teal hover:underline font-bold">textileops.com</a></p>
            <p>Support: <a href="mailto:textileops@archenos.com" className="text-brand-teal hover:underline font-bold">textileops@archenos.com</a></p>
            <p>Legal: <a href="mailto:legal@archenos.com" className="text-brand-teal hover:underline font-bold">legal@archenos.com</a></p>
          </div>
        </div>
      )
    },
    {
      id: "entire-agreement",
      num: 29,
      title: "Entire Agreement",
      tldr: "These Terms constitute the entire agreement between you and Archenos regarding TextileOps.",
      keywords: ["entire agreement", "supersede", "prior understandings", "arrangements"],
      searchContent: "These Terms constitute the complete agreement between you and Archenos regarding the use of TextileOps and supersede prior agreements, communications, understandings, or arrangements relating to the Services.",
      content: (
        <div className="space-y-4">
          <p className="leading-relaxed">
            These Terms constitute the complete agreement between you and Archenos regarding the use of TextileOps and supersede all prior agreements, communications, understandings, or arrangements relating to the Services.
          </p>
        </div>
      )
    }
  ];

  // Intersection Observer for highlighting table of contents
  useEffect(() => {
    if (searchQuery) return; // Disable observer sync during active searching to avoid jumpy highlights

    const observer = new IntersectionObserver(
      (entries) => {
        // Find the first entry that is intersecting
        const visibleEntry = entries.find((entry) => entry.isIntersecting);
        if (visibleEntry) {
          setActiveSection(visibleEntry.target.id);
        }
      },
      {
        rootMargin: '-15% 0px -55% 0px', // Center-ish of the viewport triggers active
        threshold: 0.1
      }
    );

    SECTIONS.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [searchQuery]);

  // Back to Top button scroll handler
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 450);

      // Calculate scroll progress
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress((window.scrollY / totalHeight) * 100);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Filter sections based on search query
  const filteredSections = SECTIONS.filter(section => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      section.title.toLowerCase().includes(q) ||
      section.tldr.toLowerCase().includes(q) ||
      section.keywords.some(k => k.toLowerCase().includes(q)) ||
      section.searchContent.toLowerCase().includes(q)
    );
  });

  const handleScrollTo = (id: string) => {
    setIsMobileTocOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 140; // accounted for fixed header height
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      setActiveSection(id);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-navy-900 text-white selection:bg-brand-teal selection:text-navy-900 relative overflow-hidden">
      <title>Terms of Service | TextileOps</title>
      <meta name="description" content="Review the TextileOps Terms of Service, billing agreement, user terms, and legal governance rules for using the platform." />
      {/* Background Orbs */}
      <div className="absolute top-[8%] left-[-10%] w-[35rem] h-[35rem] bg-brand-teal/5 rounded-full blur-[140px] pointer-events-none animate-pulse duration-[8s]" />
      <div className="absolute top-[40%] right-[-10%] w-[45rem] h-[45rem] bg-indigo-500/5 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[10%] w-[35rem] h-[35rem] bg-brand-teal/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Dynamic Scroll Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-[3px] bg-white/5 z-55">
        <div
          className="h-full bg-gradient-to-r from-brand-teal via-brand-teal-hover to-indigo-500 transition-all duration-100 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Header */}
      <header className="fixed top-[3px] left-0 right-0 z-50 bg-navy-900/80 backdrop-blur-md border-b border-navy-600 h-[72px]">
        <div className="max-w-7xl mx-auto px-8 md:px-12 h-full flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight shrink-0">
            <div className="relative w-8 h-8 shrink-0">
              <Image
                src="/logo.svg"
                alt="TextileOps Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="whitespace-nowrap">Textile<span className="text-brand-teal">Ops</span></div>
          </Link>

          <nav className="hidden lg:flex gap-8 items-center text-[15px] font-medium text-text-secondary">
            <Link href="/#product" className="hover:text-brand-teal transition-colors">Product</Link>
            <Link href="/#features" className="hover:text-brand-teal transition-colors">Features</Link>
            <Link href="/pricing" className="hover:text-brand-teal transition-colors">Pricing</Link>
            <Link href="/#demo" className="hover:text-brand-teal transition-colors">Demo</Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-6">
              <Link href="/login" className="text-[15px] font-semibold hover:text-brand-teal transition-colors">Login</Link>
              <Link href="/#demo" className="bg-gradient-to-r from-brand-teal to-[#2563EB] text-white px-5 py-2.5 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all transform hover:scale-105">
                Book Demo
              </Link>
            </div>

            <button
              className="lg:hidden p-2 text-text-secondary hover:text-brand-teal transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle navigation menu"
              id="menu-toggle-btn"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 right-0 bg-navy-800 border-b border-navy-600 py-6 px-6 space-y-6 shadow-2xl animate-in slide-in-from-top duration-300">
            <nav className="flex flex-col gap-4 text-lg font-medium">
              <Link href="/#product" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Product</Link>
              <Link href="/#features" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Features</Link>
              <Link href="/pricing" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Pricing</Link>
              <Link href="/#demo" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Demo</Link>
              <hr className="border-navy-600" />
              <Link href="/login" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Login</Link>
            </nav>
            <Link
              href="/#demo"
              onClick={() => setIsMenuOpen(false)}
              className="block w-full bg-gradient-to-r from-brand-teal to-[#2563EB] text-white text-center py-3 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8]"
            >
              Book Demo
            </Link>
          </div>
        )}
      </header>

      {/* Main Page Layout */}
      <main className="pt-36 pb-28 max-w-7xl mx-auto px-6 md:px-12">

        {/* Page Hero Header */}
        <div className="relative mb-16 py-8 border-b border-white/5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-teal/10 text-brand-teal rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">
            <Shield className="w-3.5 h-3.5" /> Legal Portal
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-white via-white to-text-secondary bg-clip-text text-transparent">
            Terms of Service
          </h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-muted">
            <p><strong>Effective Date:</strong> May 2026</p>
            <span className="text-white/20 hidden sm:inline">•</span>
            <p><strong>Last Updated:</strong> May 2026</p>
          </div>
        </div>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 items-start">

          {/* Sticky Left Sidebar Navigation (TOC + Search) */}
          <aside className="hidden lg:block lg:col-span-1 sticky top-32 max-h-[calc(100vh-10rem)] flex flex-col gap-6">

            {/* Search Box */}
            <div className="glass-card p-4 border border-white/10 shadow-lg relative group">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted group-focus-within:text-brand-teal transition-colors" />
                <input
                  type="text"
                  placeholder="Search legal terms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-navy-900/50 border border-white/5 focus:border-brand-teal/50 rounded-lg text-sm placeholder:text-text-muted text-white transition-all outline-none"
                  id="desktop-legal-search"
                />
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-white transition-colors"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {searchQuery && (
                <div className="mt-2.5 text-xs text-text-muted flex justify-between items-center">
                  <span>Found {filteredSections.length} match{filteredSections.length !== 1 ? 'es' : ''}</span>
                  <button onClick={clearSearch} className="text-brand-teal hover:underline text-[10px]">Reset</button>
                </div>
              )}
            </div>

            {/* Table of Contents List */}
            <div className="glass-card p-5 border border-white/5 flex-1 overflow-y-auto max-h-[calc(100vh-18rem)] scrollbar-thin">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-teal mb-4 pb-2 border-b border-white/5">
                <BookOpen className="w-4 h-4" /> Table of Contents
              </div>
              <ul className="space-y-1 text-sm">
                {filteredSections.map((section) => (
                  <li key={section.id}>
                    <button
                      onClick={() => handleScrollTo(section.id)}
                      className={`w-full text-left py-1.5 px-3 rounded-md transition-all flex items-center justify-between group ${activeSection === section.id && !searchQuery
                        ? 'bg-brand-teal/10 text-brand-teal font-semibold border-l-2 border-brand-teal pl-2.5'
                        : 'text-text-muted hover:text-text-secondary hover:bg-white/[0.02]'
                        }`}
                    >
                      <span className="truncate">
                        {section.num}. {section.title}
                      </span>
                      <ChevronRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity ${activeSection === section.id ? 'text-brand-teal opacity-100' : 'text-text-muted'
                        }`} />
                    </button>
                  </li>
                ))}
                {filteredSections.length === 0 && (
                  <li className="text-xs text-text-muted py-4 text-center">No sections found.</li>
                )}
              </ul>
            </div>
          </aside>

          {/* Right Content Column */}
          <div className="lg:col-span-3 space-y-12">

            {/* Search on mobile */}
            <div className="lg:hidden glass-card p-4 border border-white/10 shadow-lg mb-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search legal terms (e.g. Paddle, refund)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 bg-navy-900/50 border border-white/5 focus:border-brand-teal/50 rounded-lg text-sm text-white outline-none"
                  id="mobile-legal-search"
                />
                {searchQuery && (
                  <button onClick={clearSearch} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-text-muted">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              {searchQuery && (
                <div className="mt-2 text-xs text-text-muted flex justify-between items-center">
                  <span>Found {filteredSections.length} matches</span>
                  <button onClick={clearSearch} className="text-brand-teal hover:underline">Clear</button>
                </div>
              )}
            </div>

            {/* Document Content List */}
            <div className="space-y-12">
              {filteredSections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className={`scroll-mt-36 p-6 md:p-8 rounded-2xl border transition-all duration-300 ${activeSection === section.id && !searchQuery
                    ? 'bg-white/[0.02] border-brand-teal/20 shadow-[0_0_30px_rgba(0,209,193,0.02)]'
                    : 'border-white/5 bg-transparent'
                    }`}
                >
                  {/* Section Title */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-colors ${activeSection === section.id && !searchQuery
                      ? 'bg-brand-teal text-navy-900'
                      : 'bg-white/5 text-text-secondary'
                      }`}>
                      {section.num}
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                      {section.title}
                    </h2>
                  </div>

                  {/* Section Grid with Content and TL;DR side-by-side on larger screens */}
                  <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">

                    {/* Main Legal Content */}
                    <div className="xl:col-span-2 text-text-secondary text-base leading-relaxed prose prose-invert prose-teal max-w-none">
                      {section.content}
                    </div>

                    {/* Quick TL;DR box */}
                    <div className="xl:col-span-1 bg-white/[0.01] border border-white/[0.04] rounded-xl p-4 flex gap-3">
                      <div className="mt-0.5 shrink-0">
                        <Info className="w-4 h-4 text-brand-teal" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-brand-teal uppercase tracking-widest block mb-1">Key Takeaway</span>
                        <p className="text-xs text-text-secondary leading-relaxed font-medium">
                          {section.tldr}
                        </p>
                      </div>
                    </div>

                  </div>
                </section>
              ))}

              {filteredSections.length === 0 && (
                <div className="text-center py-20 bg-white/[0.01] border border-white/5 rounded-2xl">
                  <HelpCircle className="w-12 h-12 text-brand-teal mx-auto mb-4 opacity-80" />
                  <h3 className="text-lg font-bold text-white mb-2">No matching sections found</h3>
                  <p className="text-sm text-text-muted max-w-md mx-auto mb-6">
                    We couldn't find any terms matching &quot;{searchQuery}&quot;. Please check the spelling or try searching for keywords like &quot;Paddle&quot;, &quot;refund&quot;, or &quot;trial&quot;.
                  </p>
                  <button
                    onClick={clearSearch}
                    className="bg-brand-teal text-navy-900 px-5 py-2 rounded-lg font-bold text-sm hover:bg-brand-teal-hover transition-all"
                  >
                    View All Sections
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Floating TOC Trigger */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
        <button
          onClick={() => setIsMobileTocOpen(true)}
          className="bg-navy-800 border border-brand-teal/30 text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-2 text-sm font-bold backdrop-blur-md"
          id="mobile-toc-trigger"
        >
          <BookOpen className="w-4 h-4 text-brand-teal" />
          Explore Sections ({filteredSections.length})
        </button>
      </div>

      {/* Mobile TOC Drawer Modal */}
      {isMobileTocOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center lg:hidden">
          <div className="bg-navy-800 border-t border-white/10 rounded-t-3xl w-full max-h-[80vh] flex flex-col animate-in slide-in-from-bottom duration-300">
            <div className="p-5 border-b border-white/5 flex justify-between items-center">
              <div className="flex items-center gap-2 font-bold text-brand-teal">
                <BookOpen className="w-5 h-5" /> Explore Terms
              </div>
              <button
                onClick={() => setIsMobileTocOpen(false)}
                className="p-1 rounded-lg bg-white/5 text-text-secondary hover:text-white"
                aria-label="Close sections list"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-navy-900/50">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search sections..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-navy-800 border border-white/5 focus:border-brand-teal/50 rounded-lg text-sm text-white"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {filteredSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => handleScrollTo(section.id)}
                  className={`w-full text-left py-3 px-4 rounded-xl flex items-center justify-between text-sm ${activeSection === section.id
                    ? 'bg-brand-teal/10 text-brand-teal font-semibold'
                    : 'text-text-secondary hover:bg-white/5'
                    }`}
                >
                  <span className="truncate">{section.num}. {section.title}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ))}
              {filteredSections.length === 0 && (
                <p className="text-center text-xs text-text-muted py-6">No matching sections found.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 lg:bottom-10 lg:right-10 z-40 bg-brand-teal text-navy-900 p-3.5 rounded-full shadow-2xl hover:bg-brand-teal-hover transition-all transform hover:scale-110 active:scale-95 animate-in fade-in zoom-in duration-200"
          aria-label="Scroll back to top"
          id="back-to-top-btn"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Footer */}
      <footer className="py-20 border-t border-white/10 bg-navy-900 relative z-10">
        <div className="max-w-7xl mx-auto px-8 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-20">
            <div className="col-span-2">
              <Link href="/" className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight mb-8 shrink-0">
                <div className="relative w-8 h-8 shrink-0">
                  <Image
                    src="/logo.svg"
                    alt="TextileOps Logo"
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="whitespace-nowrap">Textile<span className="text-brand-teal">Ops</span></div>
              </Link>
              <p className="text-text-muted text-base max-w-sm leading-relaxed">
                The world's leading fabric sampling management system for professional textile teams.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Product</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/#product" className="hover:text-brand-teal">Overview</Link></li>
                <li><Link href="/#features" className="hover:text-brand-teal">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-brand-teal">Pricing</Link></li>
                <li><Link href="/#demo" className="hover:text-brand-teal">Demo</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Company</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/about" className="hover:text-brand-teal">About</Link></li>
                <li><Link href="/contact" className="hover:text-brand-teal">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Legal</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/privacy" className="hover:text-brand-teal">Privacy</Link></li>
                <li><Link href="/terms" className="text-brand-teal">Terms</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-12 border-t border-white/5 text-center text-text-muted text-sm">
            <p>&copy; {new Date().getFullYear()} TextileOps. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
