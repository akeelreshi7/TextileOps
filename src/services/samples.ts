import { Sample, SampleRevision } from '@/types';

const mapPrismaToUISample = (prismaSample: any): Sample => ({
  ...prismaSample,
  current_version: prismaSample.currentVersion || prismaSample.revisions?.length || 1,
  created_at: prismaSample.createdAt || prismaSample.created_at,
  updated_at: prismaSample.updatedAt || prismaSample.updated_at,
  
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
  client_id: prismaSample.project?.clientId || prismaSample.client_id || '',
  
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
    if (!res.ok) throw new Error('Failed to create sample');
    const data = await res.json();
    return mapPrismaToUISample(data);
  },

  async update(id: string, updates: Partial<Sample>): Promise<Sample | undefined> {
    const res = await fetch(`/api/samples/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update sample');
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
      type: source.type,
      composition: source.composition,
      color: source.color,
      gsm: Number(source.gsm),
      width: source.width || '',
      finish: source.finish || '',
      status: 'draft',
      sku: source.sku ? `${source.sku}-COPY` : `SAM-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      priority: source.priority || 'medium',
      weaveType: source.weaveType || 'Plain',
      finishType: source.finishType || 'None',
      pattern: source.pattern || 'Solid',
      clientVisible: source.clientVisible ?? false,
      // Textile-specific fields clone
      sampleType: source.sampleType || 'proto',
      knitType: source.knitType || null,
      yarnCount: source.yarnCount || null,
      yarnType: source.yarnType || null,
      shrinkageWarp: source.shrinkageWarp ?? null,
      shrinkageWeft: source.shrinkageWeft ?? null,
      stretchPercent: source.stretchPercent ?? null,
      fabricConstruction: source.fabricConstruction || null,
      dyeLot: null, // New dye lot for copy
      pantoneRef: source.pantoneRef || null,
      colorRef: source.colorRef || null,
      washTreatment: source.washTreatment || null,
      supplierBatch: null, // New batch for copy
      colorApprovalStatus: null,
      projectId: source.project_id || null,
      vendorId: source.vendor_id || null,
      userId: source.user?.id || source.userId || null,
      internalNotes: source.internalNotes || source.internal_notes || '',
      images: source.images || [],
      tags: source.tags || [],
    };

    return this.create(cloneData);
  },
};
