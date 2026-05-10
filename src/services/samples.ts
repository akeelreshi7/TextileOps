import { Sample, SampleRevision } from '@/types';

const mockSamples: Sample[] = [];
const mockRevisions: Record<string, SampleRevision[]> = {};

export const samplesService = {
  async getAll(): Promise<Sample[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return [...mockSamples];
  },

  async getById(id: string): Promise<Sample | undefined> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockSamples.find(s => s.id === id) || mockSamples[0];
  },

  async getRevisions(sampleId: string): Promise<SampleRevision[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockRevisions[sampleId] || [];
  },

  async create(sample: Partial<Sample>): Promise<Sample> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const newSample: Sample = {
      id: `SAM-${String(mockSamples.length + 1).padStart(3, '0')}`,
      name: sample.name || 'Untitled Sample',
      type: sample.type || 'Woven',
      composition: sample.composition || '',
      color: sample.color || '',
      gsm: sample.gsm || 0,
      status: 'draft',
      images: [],
      current_version: 1,
      tags: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...sample,
    } as Sample;
    mockSamples.unshift(newSample);
    return newSample;
  },

  async update(id: string, updates: Partial<Sample>): Promise<Sample | undefined> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const index = mockSamples.findIndex(s => s.id === id);
    if (index !== -1) {
      mockSamples[index] = { ...mockSamples[index], ...updates, updated_at: new Date().toISOString() };
      return mockSamples[index];
    }
    return undefined;
  },

  async delete(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const index = mockSamples.findIndex(s => s.id === id);
    if (index !== -1) {
      mockSamples[index].status = 'archived';
    }
  },
};
