import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  INITIAL_STUDENT_NOTIFICATIONS,
  type NotificationSettingsState,
  type StudentNotification,
} from '../data/notificationsMockData';
import {
  computeNotificationStats,
  dismissNotificationById,
  markAllNotificationsRead,
  markNotificationReadState,
  type DerivedNotificationStats,
} from '../utils/notificationsFilter';

interface NotificationContextValue {
  notifications: StudentNotification[];
  stats: DerivedNotificationStats;
  settings: NotificationSettingsState;
  markAsRead: (id: string) => void;
  markAsUnread: (id: string) => void;
  toggleRead: (id: string) => void;
  markAllRead: () => void;
  dismissNotification: (id: string) => void;
  pushNotification: (notification: StudentNotification) => void;
  updateSettings: (next: NotificationSettingsState) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<StudentNotification[]>(
    INITIAL_STUDENT_NOTIFICATIONS
  );
  const [settings, setSettings] = useState<NotificationSettingsState>(
    DEFAULT_NOTIFICATION_SETTINGS
  );

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => markNotificationReadState(prev, id, true));
  }, []);

  const markAsUnread = useCallback((id: string) => {
    setNotifications((prev) => markNotificationReadState(prev, id, false));
  }, []);

  const toggleRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const target = prev.find((item) => item.id === id);
      if (!target) return prev;
      return markNotificationReadState(prev, id, !target.read);
    });
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => markAllNotificationsRead(prev));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => dismissNotificationById(prev, id));
  }, []);

  const pushNotification = useCallback((notification: StudentNotification) => {
    setNotifications((prev) => [notification, ...prev]);
  }, []);

  const updateSettings = useCallback((next: NotificationSettingsState) => {
    setSettings(next);
  }, []);

  const stats = useMemo(() => computeNotificationStats(notifications), [notifications]);

  const value = useMemo<NotificationContextValue>(
    () => ({
      notifications,
      stats,
      settings,
      markAsRead,
      markAsUnread,
      toggleRead,
      markAllRead,
      dismissNotification,
      pushNotification,
      updateSettings,
    }),
    [
      notifications,
      stats,
      settings,
      markAsRead,
      markAsUnread,
      toggleRead,
      markAllRead,
      dismissNotification,
      pushNotification,
      updateSettings,
    ]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return ctx;
}
