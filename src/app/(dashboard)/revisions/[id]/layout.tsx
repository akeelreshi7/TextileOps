import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Specification Comparison Diff | TextileOps",
  description: "Investigate spec sheet modifications, compare version differences side-by-side, and lock revisions.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
