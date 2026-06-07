import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Operational Intelligence Analytics | TextileOps",
  description: "Dynamic tracing of bottleneck frequency, vendor SLA response times, and team capacity.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
