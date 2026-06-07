import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Version Control & Revisions | TextileOps",
  description: "Trace exact spec sheet snapshots, revision reasons, version number increments, and locked states.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
