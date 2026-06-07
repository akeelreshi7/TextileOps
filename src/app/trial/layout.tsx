import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Start Your 7-Day Free Trial | TextileOps",
  description: "",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
