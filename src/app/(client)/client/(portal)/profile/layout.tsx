import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "My Profile | TextileOps Portal",
  description: "",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
