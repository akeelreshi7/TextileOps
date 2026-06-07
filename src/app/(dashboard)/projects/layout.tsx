import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Active Projects Board | TextileOps",
  description: "Manage active fabric manufacturing projects, workflow status stages, client accounts, and production timelines.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
