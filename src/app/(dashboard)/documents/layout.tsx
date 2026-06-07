import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Document Control Center | TextileOps",
  description: "Central archive for CAD files, spec sheets, origin certificates, and version history logs.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
