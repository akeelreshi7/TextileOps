import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refund Policy — TextileOps",
  description: "Review the TextileOps Refund Policy to understand our rules on trial periods, billing, cancellations, and refunds.",
};

export default function RefundPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
