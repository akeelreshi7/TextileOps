import { Notification } from '@/types';

function mapPrismaToUINotification(n: any): Notification {
  return {
    ...n,
    created_at: typeof n.createdAt?.toISOString === 'function' ? n.createdAt.toISOString() : n.createdAt,
    entity_id: n.entityId,
    entity_type: n.entityType,
  };
}

export const notificationsService = {
  async getAll(): Promise<Notification[]> {
    const res = await fetch('/api/notifications');
    if (!res.ok) throw new Error('Failed to fetch notifications');
    const data = await res.json();
    return data.map(mapPrismaToUINotification);
  },

  async getUnread(): Promise<Notification[]> {
    const notifications = await this.getAll();
    return notifications.filter(n => !n.read);
  },

  async markAsRead(id: string): Promise<void> {
    const res = await fetch(`/api/notifications/${id}`, {
      method: 'PATCH',
    });
    if (!res.ok) throw new Error('Failed to mark notification as read');
  },

  async markAllAsRead(): Promise<void> {
    const res = await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark-all-read' }),
    });
    if (!res.ok) throw new Error('Failed to mark all as read');
  },

  async delete(id: string): Promise<void> {
    const res = await fetch(`/api/notifications/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete notification');
  },

  async getUnreadCount(): Promise<number> {
    const unread = await this.getUnread();
    return unread.length;
  },
};