import { prisma } from '../db/prisma';
import { RevisionRepository } from '../repositories/revision.repository';
import { AuditService } from '../audit/audit.service';

export const RevisionService = {
  async getRevisions(companyId: string, filters?: {
    sampleId?: string;
    status?: string;
    revisionType?: string;
  }) {
    return RevisionRepository.findAll(companyId, filters);
  },

  async getRevision(id: string, companyId: string) {
    return RevisionRepository.findById(id, companyId);
  },

  async createRevision(
    userId: string,
    companyId: string,
    data: {
      sampleId: string;
      note: string;
      reason?: string;
      revisionType: 'CLIENT' | 'INTERNAL' | 'QA' | 'PRODUCTION' | 'VENDOR';
      composition?: string;
      gsm?: number;
      color?: string;
      weaveType?: string;
      finishType?: string;
      vendor?: string;
      images?: string[];
      snapshot?: any;
      approvalId?: string;
      basedOnRevisionId?: string;
    }
  ) {
    // 1. Fetch next version number
    const versionNumber = await RevisionRepository.getNextVersionNumber(data.sampleId);

    // 2. Create the snapshot entry
    const revision = await RevisionRepository.create({
      sampleId: data.sampleId,
      versionNumber,
      note: data.note,
      reason: data.reason || null,
      status: 'PENDING',
      revisionType: data.revisionType,
      userId,
      composition: data.composition || null,
      gsm: data.gsm || null,
      color: data.color || null,
      weaveType: data.weaveType || null,
      finishType: data.finishType || null,
      vendor: data.vendor || null,
      images: data.images || [],
      snapshot: data.snapshot || null,
      basedOnRevisionId: data.basedOnRevisionId || null,
      approvalId: data.approvalId || null,
    });

    // 3. Log the change to the system audit trail
    await AuditService.log({
      action: 'REVISION_CREATED',
      entityType: 'SampleRevision',
      entityId: revision.id,
      userId,
      details: { sampleId: data.sampleId, versionNumber, revisionType: data.revisionType },
    });

    return revision;
  },

  async approveRevision(id: string, userId: string, companyId: string) {
    const revision = await RevisionRepository.findById(id, companyId) as any;
    if (!revision) throw new Error("Revision not found");
    if (revision.isLocked) throw new Error("Revision is locked and immutable");

    const updated = await RevisionRepository.update(id, {
      status: 'APPROVED',
    });

    await AuditService.log({
      action: 'REVISION_APPROVED',
      entityType: 'SampleRevision',
      entityId: id,
      userId,
      details: { versionNumber: revision.versionNumber },
    });

    return updated;
  },

  async lockRevision(id: string, userId: string, companyId: string) {
    const revision = await RevisionRepository.findById(id, companyId) as any;
    if (!revision) throw new Error("Revision not found");

    const updated = await RevisionRepository.update(id, {
      status: 'PRODUCTION_READY',
      isLocked: true,
    });

    await AuditService.log({
      action: 'REVISION_LOCKED',
      entityType: 'SampleRevision',
      entityId: id,
      userId,
      details: { versionNumber: revision.versionNumber, status: 'PRODUCTION_READY' },
    });

    return updated;
  },

  async restoreRevision(id: string, userId: string, companyId: string) {
    // 1. Fetch exact snapshot base version
    const baseRevision = await RevisionRepository.findById(id, companyId) as any;
    if (!baseRevision) throw new Error("Base version not found");

    // 2. Fetch next version number for that sample
    const nextVer = await RevisionRepository.getNextVersionNumber(baseRevision.sampleId);

    // 3. Create the NEW derived revision
    const newRevision = await RevisionRepository.create({
      sampleId: baseRevision.sampleId,
      versionNumber: nextVer,
      note: `Restored specifications from Version ${baseRevision.versionNumber}`,
      reason: `Operational restoration requested based on past iteration ${baseRevision.id}`,
      status: 'PENDING',
      revisionType: 'INTERNAL',
      userId,
      composition: baseRevision.composition,
      gsm: baseRevision.gsm,
      color: baseRevision.color,
      weaveType: baseRevision.weaveType,
      finishType: baseRevision.finishType,
      vendor: baseRevision.vendor,
      images: baseRevision.images,
      snapshot: baseRevision.snapshot,
      basedOnRevisionId: baseRevision.id,
    });

    // 4. Propagate parameters back into active working specs of the parent sample
    await (prisma.sample.update as any)({
      where: { id: baseRevision.sampleId },
      data: {
        composition: baseRevision.composition,
        gsm: baseRevision.gsm,
        color: baseRevision.color,
        weaveType: baseRevision.weaveType,
        finishType: baseRevision.finishType,
        vendorId: baseRevision.sample.vendorId, // Preserve active relationships
      },
    });

    // 5. Log audit trail
    await AuditService.log({
      action: 'REVISION_RESTORED',
      entityType: 'SampleRevision',
      entityId: newRevision.id,
      userId,
      details: { restoredFrom: baseRevision.id, restoredFromVersion: baseRevision.versionNumber, newVersion: nextVer },
    });

    return newRevision;
  },

  async addComment(
    revisionId: string,
    userId: string,
    companyId: string,
    content: string,
    isInternal: boolean
  ) {
    const revision = await RevisionRepository.findById(revisionId, companyId);
    if (!revision) throw new Error("Revision not found");

    const comment = await RevisionRepository.addComment(revisionId, userId, content, isInternal);

    await AuditService.log({
      action: 'REVISION_COMMENT_ADDED',
      entityType: 'SampleRevision',
      entityId: revisionId,
      userId,
      details: { isInternal },
    });

    return comment;
  },
};
