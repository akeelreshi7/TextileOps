import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Initiate Fabric Specification | TextileOps",
  description: "Create a new textile spec sheet. Register fiber composition, weight, weave pattern, and vendor constraints.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
