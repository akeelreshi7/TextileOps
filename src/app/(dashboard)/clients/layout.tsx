import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Relationship Operations Directory | TextileOps",
  description: "List of active buyer client partner accounts, overall account health status, and active project counts.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
