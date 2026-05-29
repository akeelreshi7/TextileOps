import { ClientRepository } from '../repositories/client.repository';
import { AuditService } from '../audit/audit.service';
import { ClientHealthService } from './client-health.service';
import type { Prisma } from '@prisma/client';

export const ClientService = {
  async getClients(companyId: string) {
    const clients = await ClientRepository.findAll(companyId);
    return Promise.all(clients.map(async (client) => {
      const health = await ClientHealthService.calculateHealth(client.id, companyId);
      return { ...client, health };
    }));
  },

  async getClientById(id: string, companyId: string) {
    const client = await ClientRepository.findById(id, companyId);
    if (!client) return null;
    const health = await ClientHealthService.calculateHealth(client.id, companyId);
    return { ...client, health };
  },

  async createClient(
    userId: string,
    companyId: string,
    data: Omit<Prisma.ClientUncheckedCreateInput, 'companyId'>
  ) {
    const { health, notes, ...prismaData } = data as any;
    const client = await ClientRepository.create({
      ...prismaData,
      companyId,
    });

    await AuditService.log({
      action: 'CLIENT_CREATED',
      entityType: 'Client',
      entityId: client.id,
      userId,
      details: { name: client.name },
    });

    return client;
  },

  async updateClient(
    id: string,
    userId: string,
    companyId: string,
    data: Prisma.ClientUpdateInput
  ) {
    const { health, notes, ...prismaData } = data as any;
    const client = await ClientRepository.update(id, companyId, prismaData);

    await AuditService.log({
      action: 'CLIENT_UPDATED',
      entityType: 'Client',
      entityId: client.id,
      userId,
      details: { name: client.name },
    });

    return client;
  },
};
