import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  SEEDED_ADMIN_NOTIFICATIONS,
  type AdminNotificationRecord,
} from '../data/adminNotificationsMockData';
import {
  dismissAdminNotification,
  markAllNotificationsRead,
  markNotificationRead,
  markNotificationUnread,
  toggleNotificationRead,
} from '../utils/adminNotificationsHelpers';

interface AdminNotificationsContextValue {
  notifications: AdminNotificationRecord[];
  unreadInboxCount: number;
  getNotificationById: (id: string) => AdminNotificationRecord | undefined;
  markAdminInboxRead: (id: string) => void;
  markAdminInboxUnread: (id: string) => void;
  toggleAdminInboxRead: (id: string) => void;
  markAllAdminInboxRead: () => void;
  dismissNotification: (id: string) => void;
}

const AdminNotificationsContext = createContext<AdminNotificationsContextValue | undefined>(
  undefined
);

export function AdminNotificationsProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<AdminNotificationRecord[]>(
    SEEDED_ADMIN_NOTIFICATIONS
  );

  const unreadInboxCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const getNotificationById = useCallback(
    (id: string) => notifications.find((item) => item.id === id),
    [notifications]
  );

  const markAdminInboxRead = useCallback((id: string) => {
    setNotifications((prev) => markNotificationRead(prev, id));
  }, []);

  const markAdminInboxUnread = useCallback((id: string) => {
    setNotifications((prev) => markNotificationUnread(prev, id));
  }, []);

  const toggleAdminInboxRead = useCallback((id: string) => {
    setNotifications((prev) => toggleNotificationRead(prev, id));
  }, []);

  const markAllAdminInboxRead = useCallback(() => {
    setNotifications((prev) => markAllNotificationsRead(prev));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => dismissAdminNotification(prev, id));
  }, []);

  const value = useMemo<AdminNotificationsContextValue>(
    () => ({
      notifications,
      unreadInboxCount,
      getNotificationById,
      markAdminInboxRead,
      markAdminInboxUnread,
      toggleAdminInboxRead,
      markAllAdminInboxRead,
      dismissNotification,
    }),
    [
      notifications,
      unreadInboxCount,
      getNotificationById,
      markAdminInboxRead,
      markAdminInboxUnread,
      toggleAdminInboxRead,
      markAllAdminInboxRead,
      dismissNotification,
    ]
  );

  return (
    <AdminNotificationsContext.Provider value={value}>
      {children}
    </AdminNotificationsContext.Provider>
  );
}

export function useAdminNotifications() {
  const ctx = useContext(AdminNotificationsContext);
  if (!ctx) {
    throw new Error('useAdminNotifications must be used within AdminNotificationsProvider');
  }
  return ctx;
}
