import { Notification } from '@/types';

const STORAGE_KEY = 'textile_ops_notifications';

const DEFAULT_NOTIFICATIONS: Notification[] = [];

const getStoredNotifications = (): Notification[] => {
  if (typeof window === 'undefined') return DEFAULT_NOTIFICATIONS;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_NOTIFICATIONS));
    return DEFAULT_NOTIFICATIONS;
  }
  return JSON.parse(stored);
};

const setStoredNotifications = (notifications: Notification[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  }
};

export const notificationsService = {
  async getAll(): Promise<Notification[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return getStoredNotifications();
  },

  async getUnread(): Promise<Notification[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return getStoredNotifications().filter(n => !n.read);
  },

  async markAsRead(id: string): Promise<void> {
    const notifications = getStoredNotifications();
    const index = notifications.findIndex(n => n.id === id);
    if (index !== -1) {
      notifications[index] = { ...notifications[index], read: true };
      setStoredNotifications(notifications);
    }
  },

  async markAllAsRead(): Promise<void> {
    const notifications = getStoredNotifications().map(n => ({ ...n, read: true }));
    setStoredNotifications(notifications);
  },

  async delete(id: string): Promise<void> {
    const notifications = getStoredNotifications();
    const updated = notifications.filter(n => n.id !== id);
    setStoredNotifications(updated);
  },

  async getUnreadCount(): Promise<number> {
    return getStoredNotifications().filter(n => !n.read).length;
  },
};


