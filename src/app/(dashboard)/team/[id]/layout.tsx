import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Staff Profile & Workload Utilization | TextileOps",
  description: "Analyze staff workload status, open tasks counts, RBAC permissions matrix, and coordination feed.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
