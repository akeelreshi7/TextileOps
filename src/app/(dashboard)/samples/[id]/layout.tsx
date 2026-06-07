import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Fabric Specification Sheet | TextileOps",
  description: "Full fabric specification: yarn count, GSM weight, weave structure, Pantone references, dye lots, shrinkage metrics, and buyer approval status.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
