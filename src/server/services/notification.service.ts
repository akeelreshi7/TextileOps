import { prisma } from "@/server/db/prisma";
import { 
  sendApprovalEmail, 
  sendRevisionEmail, 
  sendTaskEmail,
  sendNotificationEmail 
} from "@/lib/email";

export type NotificationType = 
  | 'approval_request' 
  | 'revision_request' 
  | 'task_assigned' 
  | 'mention' 
  | 'overdue_alert' 
  | 'deadline_reminder';

export const NotificationService = {
  async notify(userId: string, type: NotificationType, data: {
    title: string;
    message: string;
    entityId?: string;
    entityType?: string;
    actionLink?: string;
  }) {
    // 1. Store in Database
    const notification = await (prisma as any).notification.create({
      data: {
        userId,
        type,
        title: data.title,
        message: data.message,
        entityId: data.entityId,
        entityType: data.entityType,
      },
      include: {
        user: true
      }
    });

    // 2. Trigger Email via Resend
    if (notification.user.email) {
      try {
        switch (type) {
          case 'approval_request':
            await sendApprovalEmail(notification.user.email, data.title, data.entityId || '');
            break;
          case 'revision_request':
            await sendRevisionEmail(notification.user.email, data.title, data.entityId || '');
            break;
          case 'task_assigned':
            await sendTaskEmail(notification.user.email, data.title, data.entityId || '');
            break;
          default:
            await sendNotificationEmail(
              notification.user.email,
              data.title,
              data.message,
              data.actionLink
            );
        }
      } catch (error) {
        console.error("Failed to send email notification:", error);
      }
    }

    return notification;
  },

  async sendOverdueAlerts() {
    // Logic for cron job to find overdue approvals/tasks
    const overdueApprovals = await prisma.approval.findMany({
      where: {
        status: { notIn: ['APPROVED', 'EXPIRED', 'REJECTED'] as import('@prisma/client').ApprovalStatus[] },
        deadline: { lt: new Date() }
      },
      include: {
        company: { include: { users: { where: { role: 'ADMIN' } } } },
        sample: true
      }
    });

    for (const approval of overdueApprovals) {
      for (const admin of approval.company.users) {
        if (admin.email) {
          await sendNotificationEmail(
            admin.email,
            `Overdue Approval: ${approval.sample.name}`,
            `The approval for "${approval.sample.name}" is overdue. Please take action immediately.`,
            `${process.env.NEXTAUTH_URL}/approvals/${approval.id}`,
            'alerts'
          );
        }
      }
    }
  }
};
