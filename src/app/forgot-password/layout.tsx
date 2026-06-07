import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Forgot Password | TextileOps",
  description: "",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
