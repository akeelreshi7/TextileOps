import { Sample, SampleRevision } from '@/types';

const stageToStatusMap: Record<string, string> = {
  DRAFT: 'draft',
  INTERNAL_QC: 'internal_review',
  QA_REVIEW: 'qa_review',
  READY_TO_SEND: 'ready_to_send',
  BUYER_PENDING: 'client_review',
  REVISION_REQUIRED: 'revision_requested',
  BUYER_APPROVED: 'approved',
  PRODUCTION_READY: 'production_ready',
  ARCHIVED: 'archived',
  REJECTED: 'rejected'
};

const mapPrismaToUISample = (prismaSample: any): Sample => ({
  ...prismaSample,
  current_version: prismaSample.currentVersion || prismaSample.revisions?.length || 1,
  created_at: prismaSample.createdAt || prismaSample.created_at,
  updated_at: prismaSample.updatedAt || prismaSample.updated_at,
  
  status: stageToStatusMap[prismaSample.stage] || prismaSample.status || 'draft',
  stage: prismaSample.stage,
  sku: prismaSample.sku || `SAM-${prismaSample.id?.slice(0, 4).toUpperCase()}`,
  priority: prismaSample.priority || 'medium',
  weaveType: prismaSample.weaveType || prismaSample.type || 'Plain',
  finishType: prismaSample.finishType || prismaSample.finish || 'None',
  pattern: prismaSample.pattern || 'Solid',
  deadline: prismaSample.deadline ? new Date(prismaSample.deadline).toISOString().split('T')[0] : '',
  clientVisible: prismaSample.clientVisible ?? false,
  
  // Textile-Specific Fields
  sampleType: prismaSample.sampleType || 'proto',
  knitType: prismaSample.knitType || null,
  yarnCount: prismaSample.yarnCount || null,
  yarnType: prismaSample.yarnType || null,
  shrinkageWarp: prismaSample.shrinkageWarp ?? null,
  shrinkageWeft: prismaSample.shrinkageWeft ?? null,
  stretchPercent: prismaSample.stretchPercent ?? null,
  fabricConstruction: prismaSample.fabricConstruction || null,
  dyeLot: prismaSample.dyeLot || null,
  pantoneRef: prismaSample.pantoneRef || null,
  colorRef: prismaSample.colorRef || null,
  washTreatment: prismaSample.washTreatment || null,
  supplierBatch: prismaSample.supplierBatch || null,
  colorApprovalStatus: prismaSample.colorApprovalStatus || null,
  
  vendor_id: prismaSample.vendorId || prismaSample.vendor_id,
  vendor_name: prismaSample.vendor?.name || prismaSample.vendor_name || '',
  project_id: prismaSample.projectId || prismaSample.project_id,
  client_id: prismaSample.project?.clientId || prismaSample.clientId || prismaSample.client_id || '',
  
  images: prismaSample.images || [],
  tags: prismaSample.tags || [],
});

export const samplesService = {
  async getAll(): Promise<Sample[]> {
    const res = await fetch('/api/samples');
    if (!res.ok) throw new Error('Failed to fetch samples');
    const data = await res.json();
    return data.map(mapPrismaToUISample);
  },

  async getById(id: string): Promise<Sample | undefined> {
    const res = await fetch(`/api/samples/${id}`);
    if (!res.ok) {
      if (res.status === 404) return undefined;
      throw new Error('Failed to fetch sample');
    }
    const data = await res.json();
    return mapPrismaToUISample(data);
  },

  async getRevisions(sampleId: string): Promise<SampleRevision[]> {
    const res = await fetch(`/api/samples/${sampleId}`);
    if (!res.ok) throw new Error('Failed to fetch revisions');
    const data = await res.json();
    return (data.revisions || []).map((rev: any) => ({
      ...rev,
      sample_id: rev.sampleId,
      date: rev.createdAt,
      user: rev.user?.name || 'Unknown',
    }));
  },

  async create(sample: Partial<Sample>): Promise<Sample> {
    const res = await fetch('/api/samples', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sample),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to create sample');
    }
    const data = await res.json();
    return mapPrismaToUISample(data);
  },

  async update(id: string, updates: Partial<Sample>): Promise<Sample | undefined> {
    const res = await fetch(`/api/samples/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to update sample');
    }
    const data = await res.json();
    return mapPrismaToUISample(data);
  },

  async delete(id: string): Promise<void> {
    const res = await fetch(`/api/samples/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete sample');
  },

  async duplicate(id: string): Promise<Sample> {
    const source = await this.getById(id);
    if (!source) throw new Error('Source sample not found');

    const cloneData: any = {
      name: `${source.name} - COPY`,
      type: 'FABRIC', // Hardcoded as in new/page.tsx
      composition: source.composition || 'Unknown',
      color: source.color || 'Pending',
      gsm: Number(source.gsm) || 0,
      width: source.width || null,
      finish: source.finish || null,
      stage: 'DRAFT', // Replaced status: 'draft'
      sku: source.sku ? `${source.sku}-COPY` : `SAM-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      priority: source.priority || 'medium',
      weaveType: source.weaveType || null,
      finishType: source.finishType || null,
      pattern: source.pattern || null,
      clientVisible: source.clientVisible ?? false,
      
      // Textile-specific fields
      sampleType: source.sampleType || 'proto',
      knitType: source.knitType || null,
      yarnCount: source.yarnCount || null,
      yarnType: source.yarnType || null,
      shrinkageWarp: source.shrinkageWarp ? Number(source.shrinkageWarp) : null,
      shrinkageWeft: source.shrinkageWeft ? Number(source.shrinkageWeft) : null,
      stretchPercent: source.stretchPercent ? Number(source.stretchPercent) : null,
      fabricConstruction: source.fabricConstruction || null,
      dyeLot: null,
      pantoneRef: source.pantoneRef || null,
      colorRef: source.colorRef || null,
      washTreatment: source.washTreatment || null,
      supplierBatch: null,
      colorApprovalStatus: 'pending_lab_dip',
      
      // Relations mapped properly (using JS property names from the UI object source)
      projectId: source.project_id || null,
      vendorId: source.vendor_id || null,
      clientId: source.client_id || null,
      userId: null,
      internalNotes: source.internalNotes || null,
      images: source.images || [],
      tags: source.tags || [],
    };

    return this.create(cloneData);
  },
};
