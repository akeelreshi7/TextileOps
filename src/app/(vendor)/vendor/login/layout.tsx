import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Vendor Portal Sign In | TextileOps",
  description: "Sign in to your TextileOps Vendor Portal to manage production orders, upload documents, and coordinate with textile manufacturers.",
  alternates: {
    canonical: "https://vendors.textileops.com/login",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
