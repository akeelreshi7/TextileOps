import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Approval Monitoring Center | TextileOps",
  description: "Review pending client approvals, QA checks, status pipeline transitions, and overdue SLA warnings.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
