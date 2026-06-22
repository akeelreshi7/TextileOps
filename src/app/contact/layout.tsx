import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the TextileOps team for support.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
