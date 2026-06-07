import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Forensic Compliance Audit Logs | TextileOps",
  description: "Immutable ledger tracking configuration, workspace, security, and administrative actions.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
