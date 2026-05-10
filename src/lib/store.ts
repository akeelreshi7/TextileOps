import { create } from 'zustand';

interface UIState {
  isSidebarOpen: boolean;
  activeNotificationCount: number;
  toggleSidebar: () => void;
  setNotificationCount: (count: number) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: true,
  activeNotificationCount: 0,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setNotificationCount: (count) => set({ activeNotificationCount: count }),
}));

interface AuthState {
  userRole: 'admin' | 'sales' | 'coordinator' | 'production' | 'client' | null;
  setUserRole: (role: 'admin' | 'sales' | 'coordinator' | 'production' | 'client' | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  userRole: null,
  setUserRole: (role) => set({ userRole: role }),
}));
