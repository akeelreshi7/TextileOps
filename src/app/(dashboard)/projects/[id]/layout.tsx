import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Project Specification Hub | TextileOps",
  description: "Detailed workspace for tracking technical fabric specifications, approval logs, and coordinator tasks for this project.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
