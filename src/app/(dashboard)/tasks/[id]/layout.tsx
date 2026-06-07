import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Task Details & Execution | TextileOps",
  description: "Verify action requirements, status updates, completion logs, and priority status for this task.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
