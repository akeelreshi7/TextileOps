import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Execution Engine Tasks | TextileOps",
  description: "Checklist of operational actions, task status, due dates, and assignee coordinators.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
