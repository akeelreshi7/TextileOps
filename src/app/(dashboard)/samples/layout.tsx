import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Fabric Specifications Library | TextileOps",
  description: "Textile-native fabric specification library. Manage yarn counts, GSM weights, Pantone references, dye lots, and buyer approvals.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
