import { Client } from '@/types';

let mockClientsStore: Client[] = [];

export const clientsService = {
  async getAll(): Promise<Client[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return [...mockClientsStore];
  },

  async getById(id: string): Promise<Client | undefined> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockClientsStore.find(c => c.id === id) || mockClientsStore[0];
  },

  async create(client: Partial<Client>): Promise<Client> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const newClient: Client = {
      id: String(mockClientsStore.length + 1),
      name: client.name || 'New Client',
      industry: client.industry || 'General',
      contact: client.contact || '',
      email: client.email || '',
      location: client.location || '',
      status: 'prospect',
      projectsCount: 0,
      lastActivity: 'Just now',
      avatarColor: 'bg-sky-500',
      projects: [],
      ...client,
    } as Client;
    mockClientsStore.unshift(newClient);
    return newClient;
  },

  async updateProfile(id: string, updates: Partial<Client>): Promise<Client | undefined> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const index = mockClientsStore.findIndex(c => c.id === id);
    if (index !== -1) {
      mockClientsStore[index] = { ...mockClientsStore[index], ...updates };
      return mockClientsStore[index];
    }
    return undefined;
  },
};
