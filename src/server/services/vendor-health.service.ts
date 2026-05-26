import { prisma } from '../db/prisma';

export type ComputedVendorHealth =
  | 'HEALTHY'
  | 'DELAYED'
  | 'QA_RISK'
  | 'BLOCKING_PRODUCTION'
  | 'SUSPENDED'
  | 'BLACKLISTED'
  | 'INACTIVE';

export const VendorHealthService = {
  /**
   * Dynamically computes a vendor's health based on their active sourcing tasks and QA events.
   * Does NOT persist to DB to maintain 100% real-time operational accuracy.
   */
  async calculateHealth(vendorId: string, companyId: string): Promise<ComputedVendorHealth> {
    const vendor = await prisma.vendor.findFirst({
      where: { id: vendorId, companyId },
      include: {
        tasks: {
          where: {
            status: {
              notIn: ['COMPLETED', 'ARCHIVED']
            }
          }
        }
      }
    } as any);

    if (!vendor) return 'HEALTHY';

    // Handle structural status limits first
    const vendorStatus = (vendor as any).status;
    if (vendorStatus === 'BLACKLISTED') return 'BLACKLISTED';
    if (vendorStatus === 'SUSPENDED') return 'SUSPENDED';
    if (vendorStatus === 'INACTIVE') return 'INACTIVE';

    const now = new Date();
    const tasksList = ((vendor as any).tasks || []) as any[];

    // 1. BLOCKING_PRODUCTION: Any open task associated with this vendor that is explicitly BLOCKED
    const blockingTasks = tasksList.filter((t: any) => t.status === 'BLOCKED');
    if (blockingTasks.length > 0) {
      return 'BLOCKING_PRODUCTION';
    }

    // 2. QA_RISK: Any unresolved QA task
    const qaRiskTasks = tasksList.filter((t: any) => t.type === 'QA');
    if (qaRiskTasks.length > 0) {
      return 'QA_RISK';
    }

    // 3. DELAYED: Any task waiting for vendor response for > 48 hours or past due date
    const delayedTasks = tasksList.filter((t: any) => {
      // Overdue by due date
      if (t.dueDate && new Date(t.dueDate).getTime() < now.getTime()) {
        return true;
      }
      // Delayed response: in WAITING status for > 48 hours
      if (t.status === 'WAITING' && t.updatedAt) {
        const hoursWaiting = (now.getTime() - new Date(t.updatedAt).getTime()) / (1000 * 60 * 60);
        if (hoursWaiting > 48) {
          return true;
        }
      }
      return false;
    });

    if (delayedTasks.length > 0) {
      return 'DELAYED';
    }

    return 'HEALTHY';
  }
};
