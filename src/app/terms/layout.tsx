import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — TextileOps",
  description: "Terms of Service governing your access to and use of TextileOps, an operational workflow and manufacturing coordination platform by Archenos.",
};

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
