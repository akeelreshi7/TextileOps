import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Supplier & Mill Registry | TextileOps",
  description: "Directory of material suppliers, fabric weaving mills, QA performance scores, and contact profiles.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
