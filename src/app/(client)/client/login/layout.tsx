import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Client Portal Sign In | TextileOps",
  description: "Sign in to your TextileOps Client Portal to track fabric sample requests, review approvals, and manage orders with your textile supplier.",
  alternates: {
    canonical: "https://clients.textileops.com/login",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
