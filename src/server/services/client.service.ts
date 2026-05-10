import { ClientRepository } from '../repositories/client.repository';
import { AuditService } from '../audit/audit.service';
import type { Prisma } from '@prisma/client';

export const ClientService = {
  async getClients(companyId: string) {
    return ClientRepository.findAll(companyId);
  },

  async getClientById(id: string, companyId: string) {
    return ClientRepository.findById(id, companyId);
  },

  async createClient(
    userId: string,
    companyId: string,
    data: Omit<Prisma.ClientUncheckedCreateInput, 'companyId'>
  ) {
    const client = await ClientRepository.create({
      ...data,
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
    const client = await ClientRepository.update(id, companyId, data);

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
