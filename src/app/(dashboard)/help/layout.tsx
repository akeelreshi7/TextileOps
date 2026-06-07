import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Documentation Help Center | TextileOps",
  description: "Browse how-to guides, FAQ documentation, API specifications, and platform tutorials.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
