import { prisma } from "../db/prisma";
import crypto from "crypto";

export const ApiKeyService = {
  /**
   * Generate a new API key for a company
   * Only allowed for companies on the 'pro' plan
   */
  async createKey(companyId: string, name: string) {
    // 1. Verify company is on enterprise plan
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { plan: true }
    });

    if (company?.plan !== 'ENTERPRISE') {
      throw new Error("API access is only available on the Enterprise plan. Please upgrade your plan.");
    }

    // 2. Generate a secure random key
    // We provide the raw key to the user once, but store a hashed version for security
    const rawKey = `to_${crypto.randomBytes(32).toString('hex')}`;
    const hashedKey = crypto.createHash('sha256').update(rawKey).digest('hex');

    // 3. Store the hashed key
    await prisma.apiKey.create({
      data: {
        key: hashedKey,
        name,
        companyId
      }
    });

    return rawKey; // Return the raw key only once
  },

  /**
   * Validate an API key and return the associated company ID
   */
  async validateKey(rawKey: string) {
    const hashedKey = crypto.createHash('sha256').update(rawKey).digest('hex');

    const apiKey = await prisma.apiKey.findUnique({
      where: { 
        key: hashedKey,
        isActive: true
      },
      include: {
        company: {
          select: { id: true, plan: true }
        }
      }
    });

    if (!apiKey) return null;
    if (apiKey.company.plan !== 'ENTERPRISE') return null;
    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) return null;

    // Update last used at
    await prisma.apiKey.update({
      where: { id: apiKey.id },
      data: { lastUsedAt: new Date() }
    });

    return apiKey.companyId;
  },

  /**
   * List all API keys for a company
   */
  async listKeys(companyId: string) {
    return prisma.apiKey.findMany({
      where: { companyId },
      select: {
        id: true,
        name: true,
        lastUsedAt: true,
        createdAt: true,
        isActive: true
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  /**
   * Revoke an API key
   */
  async revokeKey(companyId: string, apiKeyId: string) {
    return prisma.apiKey.updateMany({
      where: { 
        id: apiKeyId,
        companyId 
      },
      data: { isActive: false }
    });
  }
};
