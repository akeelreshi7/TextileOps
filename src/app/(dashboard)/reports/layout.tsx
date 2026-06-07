import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Executive Report Snapshots | TextileOps",
  description: "Central archive of compiled operational summaries, audit files, and PDF snapshots.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
