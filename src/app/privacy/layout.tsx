import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Privacy Policy | TextileOps",
  description: "Read the TextileOps Privacy Policy to understand how we collect, secure, process, and protect your company data and personal information.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
