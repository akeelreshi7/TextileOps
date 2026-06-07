import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Notifications Center | TextileOps",
  description: "Stay updated on approval decisions, revision requests, task assignments, and deadline warnings.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
