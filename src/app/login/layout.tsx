import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Secure Sign In | TextileOps Portal",
  description: "Login to your secure TextileOps workspace to coordinate fabric requests, lock spec sheet revisions, and verify client approvals.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
