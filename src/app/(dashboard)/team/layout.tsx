import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Workforce & Accountability | TextileOps",
  description: "Manage coordinator staff accounts, role designations, dynamic workload capacity, and availability.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
