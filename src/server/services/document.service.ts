import { DocumentRepository } from '../repositories/document.repository';
import { PlanService } from './plan.service';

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
  }
};
