import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Client Sign-Off Portal | TextileOps",
  description: "Secure external portal for client buyers to review specifications, submit change feedback, or sign off approvals.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
