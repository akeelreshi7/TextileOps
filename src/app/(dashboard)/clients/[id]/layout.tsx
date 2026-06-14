import { Metadata } from 'next';
import { prisma } from '@/server/db/prisma';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata(
  { params }: Props
): Promise<Metadata> {
  const { id } = await params;
  
  const client = await prisma.client.findUnique({
    where: { id },
    select: { name: true }
  });

  return {
    title: `${client?.name || 'Client'} — Workspace Dashboard | TextileOps`,
    description: `Manage client profile, documents, and operations for ${client?.name || 'this client'}.`,
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
