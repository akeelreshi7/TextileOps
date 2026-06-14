import { Metadata } from 'next';
import { prisma } from '@/server/db/prisma';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata(
  { params }: Props
): Promise<Metadata> {
  const { id } = await params;
  
  const vendor = await prisma.vendor.findUnique({
    where: { id },
    select: { name: true }
  });

  return {
    title: `${vendor?.name || 'Supplier'} — Supplier Workspace | TextileOps`,
    description: `Manage supplier profile, documents, and operations for ${vendor?.name || 'this supplier'}.`,
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
