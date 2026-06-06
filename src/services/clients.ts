import { Client } from '@/types';

function mapPrismaToUIClient(prismaClient: any): Client {
  return {
    ...prismaClient,
    projectsCount: prismaClient._count?.projects || 0,
    lastActivity: 'Active',
    avatarColor: 'bg-sky-500',
    contact: prismaClient.contactName || '',
    projects: prismaClient.projects || [],
  };
}

export const clientsService = {
  async getAll(): Promise<Client[]> {
    const res = await fetch('/api/clients');
    if (!res.ok) throw new Error('Failed to fetch clients');
    const data = await res.json();
    return data.map(mapPrismaToUIClient);
  },

  async getById(id: string): Promise<Client | undefined> {
    const res = await fetch(`/api/clients/${id}`);
    if (!res.ok) {
      if (res.status === 404) return undefined;
      throw new Error('Failed to fetch client');
    }
    const data = await res.json();
    return mapPrismaToUIClient(data);
  },

  async create(client: Partial<Client>): Promise<Client> {
    const res = await fetch('/api/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(client),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to create client');
    }
    const data = await res.json();
    return mapPrismaToUIClient(data);
  },

  async updateProfile(id: string, updates: Partial<Client>): Promise<Client | undefined> {
    const res = await fetch(`/api/clients/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update client');
    const data = await res.json();
    return mapPrismaToUIClient(data);
  },

  async delete(id: string): Promise<void> {
    const res = await fetch(`/api/clients/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete client');
  },
};
