import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Guides & Documentation | TextileOps',
  description: 'Official guides and documentation for TextileOps. Learn how to manage vendors, samples, and workflows.',
};

export default function GuideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
