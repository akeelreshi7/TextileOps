import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Client Approval Case File | TextileOps",
  description: "Review details, comments history, decision checklists, and status transitions for this approval.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
