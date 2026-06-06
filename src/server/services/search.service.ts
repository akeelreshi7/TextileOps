import { prisma } from "../db/prisma";

export const SearchService = {
  async globalSearch(companyId: string, query: string) {
    if (!query || query.length < 2) return [];

    const [samples, projects, vendors, clients, tasks, approvals] = await Promise.all([
      prisma.sample.findMany({
        where: {
          companyId,
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { composition: { contains: query, mode: 'insensitive' } },
            { color: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 5,
        select: { id: true, name: true, type: true, stage: true }
      }),
      prisma.project.findMany({
        where: {
          companyId,
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 5,
        select: { id: true, name: true, status: true }
      }),
      prisma.vendor.findMany({
        where: {
          companyId,
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { category: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 5,
        select: { id: true, name: true, category: true }
      }),
      prisma.client.findMany({
        where: {
          companyId,
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { industry: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 5,
        select: { id: true, name: true, industry: true }
      }),
      prisma.task.findMany({
        where: {
          companyId,
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 5,
        select: { id: true, title: true, status: true, priority: true }
      }),
      prisma.approval.findMany({
        where: {
          companyId,
          OR: [
            { sample: { name: { contains: query, mode: 'insensitive' } } },
            { client: { name: { contains: query, mode: 'insensitive' } } },
            { status: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: 5,
        include: { sample: { select: { name: true } }, client: { select: { name: true } } }
      })
    ]);

    const results: any[] = [];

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

    if (samples.length > 0) {
      results.push({
        category: "Samples",
        items: samples.map(s => {
          const status = stageToStatusMap[s.stage] || 'draft';
          return {
            id: s.id,
            name: s.name,
            subtitle: `${s.type} • ${status.replace('_', ' ')}`,
            href: `/samples/${s.id}`,
            iconName: "Layers"
          };
        })
      });
    }

    if (projects.length > 0) {
      results.push({
        category: "Projects",
        items: projects.map(p => ({
          id: p.id,
          name: p.name,
          subtitle: p.status,
          href: `/projects/${p.id}`,
          iconName: "Briefcase"
        }))
      });
    }

    if (vendors.length > 0) {
      results.push({
        category: "Vendors",
        items: vendors.map(v => ({
          id: v.id,
          name: v.name,
          subtitle: v.category || "Supplier",
          href: `/vendors`,
          iconName: "Truck"
        }))
      });
    }

    if (clients.length > 0) {
      results.push({
        category: "Clients",
        items: clients.map(c => ({
          id: c.id,
          name: c.name,
          subtitle: c.industry || "Customer",
          href: `/clients`,
          iconName: "Users"
        }))
      });
    }

    if (tasks.length > 0) {
      results.push({
        category: "Tasks",
        items: tasks.map(t => ({
          id: t.id,
          name: t.title,
          subtitle: `${t.priority} priority • ${t.status}`,
          href: `/tasks`,
          iconName: "ListTodo"
        }))
      });
    }

    if (approvals.length > 0) {
      results.push({
        category: "Approvals",
        items: approvals.map(a => ({
          id: a.id,
          name: `${a.sample.name} Approval`,
          subtitle: `Client: ${a.client.name} • ${a.status}`,
          href: `/approvals/${a.id}`,
          iconName: "GitPullRequest"
        }))
      });
    }

    return results;
  }
};
