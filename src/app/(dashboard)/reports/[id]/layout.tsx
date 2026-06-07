import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Operational Report Inspector | TextileOps",
  description: "Examine report snapshot variables, download PDF reports, and view detailed query bounds.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
