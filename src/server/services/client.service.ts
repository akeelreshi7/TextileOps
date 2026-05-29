import { ClientRepository } from '../repositories/client.repository';
import { AuditService } from '../audit/audit.service';
import { ClientHealthService } from './client-health.service';
import type { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';
import { deleteFile as deleteObject } from '../storage/r2';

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

  async deleteClient(id: string, userId: string, companyId: string) {
    // 1. Gather all R2 object keys to delete
    const keysToDelete = new Set<string>();

    // Fetch Client approvals and their documents
    const approvals = await prisma.approval.findMany({
      where: { clientId: id, companyId },
      include: { documents: true }
    });
    for (const app of approvals) {
      for (const doc of app.documents) {
        if (doc.s3Key) keysToDelete.add(doc.s3Key);
      }
    }

    // Fetch Client projects, their documents, and samples
    const projects = await prisma.project.findMany({
      where: { clientId: id, companyId },
      include: {
        documents: true,
        samples: {
          include: {
            documents: true,
            revisions: true
          }
        }
      }
    });

    for (const proj of projects) {
      for (const doc of proj.documents) {
        if (doc.s3Key) keysToDelete.add(doc.s3Key);
      }
      for (const sample of proj.samples) {
        // Sample revisions' images
        if (sample.revisions) {
          for (const rev of sample.revisions) {
            if (rev.images) {
              for (const img of rev.images as string[]) {
                const key = extractR2Key(img);
                if (key) keysToDelete.add(key);
              }
            }
          }
        }
        // Sample documents
        for (const doc of sample.documents) {
          if (doc.s3Key) keysToDelete.add(doc.s3Key);
        }
      }
    }

    // Helper to extract R2 key
    function extractR2Key(imageUrl: string): string | null {
      const index = imageUrl.indexOf("uploads/");
      if (index !== -1) {
        return imageUrl.substring(index);
      }
      return null;
    }

    // 2. Delete all collected objects from R2
    for (const key of keysToDelete) {
      try {
        await deleteObject(key);
      } catch (err) {
        console.error(`Failed to delete object ${key} from R2:`, err);
      }
    }

    // 3. Delete records from database
    const client = await ClientRepository.deleteCascade(id, companyId);

    // 4. Log audit log
    await AuditService.log({
      action: 'CLIENT_DELETED',
      entityType: 'Client',
      entityId: id,
      userId,
      details: { name: client.name },
    });

    return client;
  },
};
