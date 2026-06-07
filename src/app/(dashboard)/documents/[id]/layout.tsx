import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Document Controls & Metadata | TextileOps",
  description: "Inspect document file scopes, creator records, version iterations, and attached relations.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
