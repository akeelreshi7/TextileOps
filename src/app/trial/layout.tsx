import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Start Free Trial",
  description: "Claim your 7-day free trial of TextileOps. Access all the features instantly. No credit card required. Start your risk-free trial today!",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
