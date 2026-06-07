import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "{vendor.name} — Supplier Workspace | TextileOps",
  description: "",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
