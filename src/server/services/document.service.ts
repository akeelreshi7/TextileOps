import { DocumentRepository } from '../repositories/document.repository';
import { PlanService } from './plan.service';
import { deleteFile } from '../storage/r2';

export const DocumentService = {
  async getDocumentsList(companyId: string, filters: { status?: string } = {}) {
    return DocumentRepository.findAll(companyId, filters);
  },

  async getDocumentDetails(id: string, companyId: string) {
    const doc = await DocumentRepository.findById(id, companyId);
    if (!doc) return null;

    // Find the root ancestor in the version lineage tree
    let root = doc;
    while (root.parentId) {
      const parent = await DocumentRepository.findById(root.parentId, companyId);
      if (!parent) break;
      root = parent;
    }

    // Load all nodes linked to this root ancestor
    const allVersions = await (DocumentRepository as any).findAll(companyId, { status: 'ALL' });
    const versionTree = allVersions.filter((d: any) => d.parentId === root.id || d.id === root.id);

    return {
      ...doc,
      lineage: versionTree.sort((a: any, b: any) => b.version - a.version)
    };
  },

  async createDocument(companyId: string, userId: string, data: {
    name: string;
    type: string;
    s3Key: string;
    bucket: string;
    mimeType: string;
    sizeBytes: number;
    visibility?: string;
    checksum?: string;
    hash?: string;
    sampleId?: string;
    projectId?: string;
    approvalId?: string;
    revisionId?: string;
    vendorId?: string;
  }) {
    // Check storage limits (everything in R2 counts)
    await PlanService.checkStorageLimit(companyId, data.sizeBytes);

    return DocumentRepository.create({
      companyId,
      name: data.name,
      type: data.type,
      s3Key: data.s3Key,
      bucket: data.bucket,
      mimeType: data.mimeType,
      sizeBytes: data.sizeBytes,
      visibility: data.visibility || 'INTERNAL',
      checksum: data.checksum,
      hash: data.hash,
      uploadedById: userId,
      sampleId: data.sampleId,
      projectId: data.projectId,
      approvalId: data.approvalId,
      revisionId: data.revisionId,
      vendorId: data.vendorId,
      version: 1
    });
  },

  async createNewVersion(id: string, companyId: string, userId: string, data: {
    name: string;
    s3Key: string;
    bucket: string;
    mimeType: string;
    sizeBytes: number;
    checksum?: string;
    hash?: string;
  }) {
    // Check storage limits
    await PlanService.checkStorageLimit(companyId, data.sizeBytes);

    const parentDoc = await DocumentRepository.findById(id, companyId);
    if (!parentDoc) throw new Error('Parent document not found');

    // Create the new document version pointing to the parent
    const newDoc = await DocumentRepository.create({
      companyId,
      name: data.name,
      type: parentDoc.type,
      s3Key: data.s3Key,
      bucket: data.bucket,
      mimeType: data.mimeType,
      sizeBytes: data.sizeBytes,
      visibility: parentDoc.visibility,
      checksum: data.checksum,
      hash: data.hash,
      uploadedById: userId,
      sampleId: parentDoc.sampleId,
      projectId: parentDoc.projectId,
      approvalId: parentDoc.approvalId,
      revisionId: parentDoc.revisionId,
      vendorId: parentDoc.vendorId,
      parentId: parentDoc.id,
      version: parentDoc.version + 1
    });

    // Mark parent status as LOCKED to preserve historical version audit trail
    await DocumentRepository.update(parentDoc.id, companyId, {
      status: 'LOCKED'
    });

    return newDoc;
  },

  async archiveDocument(id: string, companyId: string) {
    return DocumentRepository.update(id, companyId, {
      status: 'ARCHIVED',
      archivedAt: new Date()
    });
  },

  // ─── Soft Delete ────────────────────────────────────────────────
  /**
   * Soft-delete a document: marks it as ARCHIVED and sets deletedAt.
   * R2 object is NOT removed yet — retained for 7 days.
   */
  async softDelete(id: string, companyId: string) {
    return DocumentRepository.update(id, companyId, {
      status: 'ARCHIVED',
      archivedAt: new Date(),
      deletedAt: new Date(),
    });
  },

  // ─── Change Visibility ────────────────────────────────────────
  /**
   * Update document visibility level (INTERNAL, CLIENT_VISIBLE, VENDOR_VISIBLE).
   */
  async changeVisibility(id: string, companyId: string, visibility: string) {
    return DocumentRepository.updateVisibility(id, companyId, visibility);
  },

  // ─── Permanent Deletion (Cron) ─────────────────────────────────
  /**
   * Find and permanently delete documents whose soft-delete retention
   * has expired (7 days). Deletes R2 objects first, then DB records.
   *
   * Returns the count of permanently deleted documents.
   */
  async permanentlyDeleteExpired(): Promise<number> {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const expiredDocs = await DocumentRepository.findExpiredSoftDeletes(sevenDaysAgo);

    let deletedCount = 0;
    for (const doc of expiredDocs) {
      try {
        // 1. Delete R2 object first
        if (doc.s3Key) {
          await deleteFile(doc.s3Key);
        }
        // 2. Hard-delete DB record
        await DocumentRepository.hardDelete(doc.id);
        deletedCount++;
      } catch (error) {
        // Log but don't stop — process remaining documents
        console.error(`[DocumentCleanup] Failed to permanently delete document ${doc.id}:`, error);
      }
    }

    return deletedCount;
  },
};
