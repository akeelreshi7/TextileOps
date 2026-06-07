import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Coordinator Messages | TextileOps Supplier Portal",
  description: "",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
