import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about TextileOps, our mission, and our philosophy.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
