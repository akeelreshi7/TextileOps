import { prisma } from '../db/prisma';

export type ComputedClientHealth = 
  | 'HEALTHY' 
  | 'WAITING_RESPONSE' 
  | 'APPROVAL_DELAYED' 
  | 'HIGH_REVISION_LOAD' 
  | 'AT_RISK';

export const ClientHealthService = {
  /**
   * Dynamically computes a client's health based on their active workflows.
   * Does NOT persist to DB to maintain 100% real-time operational accuracy.
   */
  async calculateHealth(clientId: string, companyId: string): Promise<ComputedClientHealth> {
    const client = await prisma.client.findFirst({
      where: { id: clientId, companyId },
      include: {
        approvals: {
          where: { status: 'client_reviewing' },
        },
        projects: {
          include: {
            samples: {
              include: {
                revisions: {
                  where: { status: 'PENDING' }
                }
              }
            }
          }
        }
      }
    });

    if (!client || client.status !== 'ACTIVE') return 'HEALTHY';

    const now = new Date();
    
    // Check for Delayed Approvals (>48 hours)
    const delayedApprovals = client.approvals.filter((app: any) => {
      if (!app.updatedAt) return false;
      const hoursWaiting = (now.getTime() - app.updatedAt.getTime()) / (1000 * 60 * 60);
      return hoursWaiting > 48;
    });

    if (delayedApprovals.length > 0) {
      if (delayedApprovals.length > 2) return 'AT_RISK';
      return 'APPROVAL_DELAYED';
    }

    // Check for High Revision Load across projects
    let totalOpenRevisions = 0;
    client.projects.forEach((p: any) => {
      p.samples?.forEach((s: any) => {
        totalOpenRevisions += (s.revisions?.length || 0);
      });
    });

    if (totalOpenRevisions >= 3) {
      return 'HIGH_REVISION_LOAD';
    }

    // Waiting Response fallback
    if (client.approvals.length > 0) {
      return 'WAITING_RESPONSE';
    }

    return 'HEALTHY';
  }
};
