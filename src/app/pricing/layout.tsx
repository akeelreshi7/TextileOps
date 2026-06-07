import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Transparent Pricing Plans | TextileOps",
  description: "Simple, transparent monthly pricing plans built for textile and upholstery teams of all sizes. Choose between Starter, Growth, and Enterprise.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
