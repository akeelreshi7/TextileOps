import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Supplier Portal Tasks | TextileOps",
  description: "",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
