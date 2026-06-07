import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Vendor Portal Sign In | TextileOps",
  description: "",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
