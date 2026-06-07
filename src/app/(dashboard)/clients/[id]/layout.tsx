import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "{client.name} — Workspace Dashboard | TextileOps",
  description: "",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
