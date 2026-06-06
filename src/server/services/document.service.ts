import { DocumentRepository } from '../repositories/document.repository';
import { PlanGuard } from './plan-guard';
import { deleteFile } from '../storage/r2';
import { UsageService } from './usage.service';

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
    taskId?: string;
  }) {
    // Check storage limits and workspace writability
    await PlanGuard.assertCanUpload(companyId, data.sizeBytes);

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
      taskId: data.taskId,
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
    // Check storage limits and workspace writability
    await PlanGuard.assertCanUpload(companyId, data.sizeBytes);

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

  // ─── Hard Delete (Immediate Purge) ──────────────────────────────
  /**
   * Hard-delete a document: instantly removes it from R2, purges the DB record,
   * and immediately recalculates the storage usage.
   */
  async deleteDocument(id: string, companyId: string) {
    const doc = await DocumentRepository.findById(id, companyId);
    if (!doc) throw new Error('Document not found');

    // 1. Delete R2 object
    if (doc.s3Key) {
      try {
        await deleteFile(doc.s3Key);
      } catch (error) {
        console.error(`[DocumentService] Failed to delete R2 object ${doc.s3Key}:`, error);
      }
    }

    // 2. Hard-delete DB record
    const deletedDoc = await DocumentRepository.hardDelete(id);

    // 3. Recalculate usage instantly
    await UsageService.recalculateStorage(companyId);

    return deletedDoc;
  },

  // ─── Change Visibility ────────────────────────────────────────
  /**
   * Update document visibility level (INTERNAL, CLIENT_VISIBLE, VENDOR_VISIBLE).
   */
  async changeVisibility(id: string, companyId: string, visibility: string) {
    return DocumentRepository.updateVisibility(id, companyId, visibility);
  },
};
