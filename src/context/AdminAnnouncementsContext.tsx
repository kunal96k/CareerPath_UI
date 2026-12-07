import React, { createContext, useContext, useState } from 'react';
import {
  SEEDED_ADMIN_ANNOUNCEMENTS,
  type AdminAnnouncementRecord,
  type AnnouncementAttachment,
  type AnnouncementCategory,
  type AnnouncementStatus,
  type AudienceType,
} from '../data/adminAnnouncementsMockData';
import {
  ANNOUNCEMENTS_REFERENCE_DATE,
  ANNOUNCEMENTS_REFERENCE_ISO,
  formatAudienceLabel,
} from '../utils/adminAnnouncementsHelpers';
import { getSafeExternalUrl, sanitizePlainText } from '../utils/inputSecurity';
import { useNotifications } from './NotificationContext';

export interface SaveAnnouncementPayload {
  title: string;
  category: AnnouncementCategory;
  shortDescription: string;
  content: string;
  featuredImageUrl?: string;
  attachments: AnnouncementAttachment[];
  audienceType: AudienceType;
  targetCourses: string[];
  targetBatches: string[];
  targetStudentIds: string[];
  status: AnnouncementStatus;
  publishMode: 'immediate' | 'scheduled';
  publishDateTime: string;
  expiryDateTime?: string;
  isPinned: boolean;
  commentsEnabled: boolean;
  sendInAppNotification: boolean;
  sendEmailNotification: boolean;
  notifyTargetAudience: boolean;
  resendNotificationOnEdit?: boolean;
}

interface AdminAnnouncementsContextValue {
  announcements: AdminAnnouncementRecord[];
  getAnnouncementById: (id: string) => AdminAnnouncementRecord | undefined;
  addAnnouncement: (payload: SaveAnnouncementPayload) => AdminAnnouncementRecord;
  updateAnnouncement: (id: string, payload: SaveAnnouncementPayload) => void;
  publishAnnouncement: (id: string, notify?: boolean) => void;
  scheduleAnnouncement: (id: string, publishDateTime: string, expiryDateTime?: string) => void;
  unpublishAnnouncement: (id: string) => void;
  duplicateAnnouncement: (id: string) => AdminAnnouncementRecord | undefined;
  archiveAnnouncement: (id: string) => void;
  deleteAnnouncement: (id: string) => void;
}

const AdminAnnouncementsContext = createContext<AdminAnnouncementsContextValue | undefined>(
  undefined
);

const CURRENT_ADMIN = 'Kunal Patil';

function formatNowStamp(): string {
  const time = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `06 Dec 2026, ${time}`;
}

export function AdminAnnouncementsProvider({ children }: { children: React.ReactNode }) {
  const [announcements, setAnnouncements] = useState<AdminAnnouncementRecord[]>(
    SEEDED_ADMIN_ANNOUNCEMENTS
  );
  const { pushNotification } = useNotifications();

  const getAnnouncementById = (id: string) => announcements.find((a) => a.id === id);

  const emitStudentInAppNotification = (ann: AdminAnnouncementRecord) => {
    const categoryMap: 'job' | 'application' | 'interview' | 'placement' | 'announcement' =
      ann.category === 'Job Opportunity'
        ? 'job'
        : ann.category === 'Interview Announcement'
          ? 'interview'
          : ann.category === 'Placement Update'
            ? 'placement'
            : 'announcement';

    pushNotification({
      id: `notif-ann-${Date.now()}`,
      title: `${ann.isPinned ? '[Important] ' : ''}${ann.title}`,
      message: ann.shortDescription || ann.content.slice(0, 140),
      fullMessage: `${ann.content}\n\nAudience: ${formatAudienceLabel(ann)} · Posted by ${ann.publishedBy ?? ann.createdBy}`,
      category: categoryMap,
      createdDate: 'Dec 06, 2026',
      createdTime: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
      createdIso: `${ANNOUNCEMENTS_REFERENCE_DATE}T12:00:00Z`,
      relativeTime: 'Just now',
      read: false,
      actionType: 'view-announcement',
      actionLabel: 'Read Announcement',
    });
  };

  const addAnnouncement = (payload: SaveAnnouncementPayload): AdminAnnouncementRecord => {
    const stamp = formatNowStamp();
    const nextNum = 106 + announcements.length;
    const safeImage = payload.featuredImageUrl
      ? getSafeExternalUrl(payload.featuredImageUrl) ?? undefined
      : undefined;

    const shouldNotify =
      payload.status === 'Published' &&
      payload.notifyTargetAudience &&
      payload.sendInAppNotification;

    const record: AdminAnnouncementRecord = {
      id: `ann-${Date.now()}`,
      code: `ANN-2026-${nextNum}`,
      title: sanitizePlainText(payload.title),
      category: payload.category,
      shortDescription: sanitizePlainText(payload.shortDescription),
      content: sanitizePlainText(payload.content, { multiline: true }),
      featuredImageUrl: safeImage,
      attachments: payload.attachments,
      audienceType: payload.audienceType,
      targetCourses:
        payload.audienceType === 'Selected Courses' ? payload.targetCourses : [],
      targetBatches:
        payload.audienceType === 'Selected Batches' ? payload.targetBatches : [],
      targetStudentIds:
        payload.audienceType === 'Selected Students' ? payload.targetStudentIds : [],
      status: payload.status,
      publishMode: payload.publishMode,
      publishDateTime:
        payload.publishMode === 'immediate' && payload.status === 'Published'
          ? ANNOUNCEMENTS_REFERENCE_ISO
          : payload.publishDateTime || ANNOUNCEMENTS_REFERENCE_ISO,
      expiryDateTime: payload.expiryDateTime || undefined,
      isPinned: payload.isPinned,
      commentsEnabled: payload.commentsEnabled,
      sendInAppNotification: payload.sendInAppNotification,
      sendEmailNotification: payload.sendEmailNotification,
      notifyTargetAudience: payload.notifyTargetAudience,
      notificationSentAt: shouldNotify ? stamp : undefined,
      createdBy: CURRENT_ADMIN,
      publishedBy: payload.status === 'Published' ? CURRENT_ADMIN : undefined,
      updatedBy: CURRENT_ADMIN,
      createdDate: ANNOUNCEMENTS_REFERENCE_DATE,
      lastUpdated: ANNOUNCEMENTS_REFERENCE_DATE,
      history: [
        {
          id: `ah-${Date.now()}`,
          action:
            payload.status === 'Published'
              ? 'Published'
              : payload.status === 'Scheduled'
                ? 'Scheduled'
                : 'Created',
          actor: CURRENT_ADMIN,
          timestamp: stamp,
          summary:
            payload.status === 'Published'
              ? `Published announcement to ${formatAudienceLabel(payload)}.`
              : payload.status === 'Scheduled'
                ? `Scheduled announcement for ${payload.publishDateTime} (${formatAudienceLabel(payload)}).`
                : `Saved announcement draft (${formatAudienceLabel(payload)}).`,
        },
      ],
    };

    setAnnouncements((prev) => [record, ...prev]);

    if (shouldNotify) {
      emitStudentInAppNotification(record);
    }

    return record;
  };

  const updateAnnouncement = (id: string, payload: SaveAnnouncementPayload) => {
    const stamp = formatNowStamp();
    const safeImage = payload.featuredImageUrl
      ? getSafeExternalUrl(payload.featuredImageUrl) ?? undefined
      : undefined;

    let notifyRecord: AdminAnnouncementRecord | null = null;

    setAnnouncements((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const wasAlreadyPublished = item.status === 'Published';
        // Never send duplicate notifications when editing an already-published announcement
        // unless the admin explicitly opted in via resendNotificationOnEdit!
        const shouldNotifyNow =
          payload.status === 'Published' &&
          payload.notifyTargetAudience &&
          payload.sendInAppNotification &&
          (!wasAlreadyPublished || Boolean(payload.resendNotificationOnEdit));

        const updated: AdminAnnouncementRecord = {
          ...item,
          title: sanitizePlainText(payload.title),
          category: payload.category,
          shortDescription: sanitizePlainText(payload.shortDescription),
          content: sanitizePlainText(payload.content, { multiline: true }),
          featuredImageUrl: safeImage,
          attachments: payload.attachments,
          audienceType: payload.audienceType,
          targetCourses:
            payload.audienceType === 'Selected Courses' ? payload.targetCourses : [],
          targetBatches:
            payload.audienceType === 'Selected Batches' ? payload.targetBatches : [],
          targetStudentIds:
            payload.audienceType === 'Selected Students' ? payload.targetStudentIds : [],
          status: payload.status,
          publishMode: payload.publishMode,
          publishDateTime:
            payload.publishMode === 'immediate' &&
            payload.status === 'Published' &&
            !wasAlreadyPublished
              ? ANNOUNCEMENTS_REFERENCE_ISO
              : payload.publishDateTime || item.publishDateTime,
          expiryDateTime: payload.expiryDateTime || undefined,
          isPinned: payload.isPinned,
          commentsEnabled: payload.commentsEnabled,
          sendInAppNotification: payload.sendInAppNotification,
          sendEmailNotification: payload.sendEmailNotification,
          notifyTargetAudience: payload.notifyTargetAudience,
          notificationSentAt: shouldNotifyNow ? stamp : item.notificationSentAt,
          publishedBy:
            payload.status === 'Published'
              ? item.publishedBy ?? CURRENT_ADMIN
              : item.publishedBy,
          updatedBy: CURRENT_ADMIN,
          lastUpdated: ANNOUNCEMENTS_REFERENCE_DATE,
          history: [
            ...item.history,
            {
              id: `ah-${Date.now()}`,
              action:
                payload.status === 'Published' && !wasAlreadyPublished
                  ? 'Published'
                  : payload.status === 'Scheduled'
                    ? 'Scheduled'
                    : 'Updated',
              actor: CURRENT_ADMIN,
              timestamp: stamp,
              summary: `Updated announcement (Status: ${payload.status}, Audience: ${formatAudienceLabel(payload)}).`,
            },
          ],
        };

        if (shouldNotifyNow) {
          notifyRecord = updated;
        }
        return updated;
      })
    );

    if (notifyRecord) {
      emitStudentInAppNotification(notifyRecord);
    }
  };

  const publishAnnouncement = (id: string, notify = true) => {
    const stamp = formatNowStamp();
    let targetToNotify: AdminAnnouncementRecord | null = null;

    setAnnouncements((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const alreadySent = Boolean(item.notificationSentAt);
        const shouldNotify =
          notify &&
          !alreadySent &&
          item.notifyTargetAudience &&
          item.sendInAppNotification;
        const updated: AdminAnnouncementRecord = {
          ...item,
          status: 'Published',
          publishMode: 'immediate',
          publishDateTime: ANNOUNCEMENTS_REFERENCE_ISO,
          publishedBy: CURRENT_ADMIN,
          updatedBy: CURRENT_ADMIN,
          lastUpdated: ANNOUNCEMENTS_REFERENCE_DATE,
          notificationSentAt: shouldNotify ? stamp : item.notificationSentAt,
          history: [
            ...item.history,
            {
              id: `ah-${Date.now()}`,
              action: 'Published',
              actor: CURRENT_ADMIN,
              timestamp: stamp,
              summary: `Published announcement immediately to ${formatAudienceLabel(item)}.`,
            },
          ],
        };
        if (shouldNotify) targetToNotify = updated;
        return updated;
      })
    );

    if (targetToNotify) {
      emitStudentInAppNotification(targetToNotify);
    }
  };

  const scheduleAnnouncement = (
    id: string,
    publishDateTime: string,
    expiryDateTime?: string
  ) => {
    const stamp = formatNowStamp();
    setAnnouncements((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'Scheduled',
              publishMode: 'scheduled',
              publishDateTime,
              expiryDateTime: expiryDateTime || item.expiryDateTime,
              updatedBy: CURRENT_ADMIN,
              lastUpdated: ANNOUNCEMENTS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ah-${Date.now()}`,
                  action: 'Scheduled',
                  actor: CURRENT_ADMIN,
                  timestamp: stamp,
                  summary: `Scheduled publication for ${publishDateTime}.`,
                },
              ],
            }
          : item
      )
    );
  };

  const unpublishAnnouncement = (id: string) => {
    const stamp = formatNowStamp();
    setAnnouncements((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'Draft',
              updatedBy: CURRENT_ADMIN,
              lastUpdated: ANNOUNCEMENTS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ah-${Date.now()}`,
                  action: 'Unpublished',
                  actor: CURRENT_ADMIN,
                  timestamp: stamp,
                  summary: 'Unpublished announcement and returned to Draft state.',
                },
              ],
            }
          : item
      )
    );
  };

  const duplicateAnnouncement = (id: string): AdminAnnouncementRecord | undefined => {
    const source = announcements.find((a) => a.id === id);
    if (!source) return undefined;
    const stamp = formatNowStamp();
    const copy: AdminAnnouncementRecord = {
      ...source,
      id: `ann-${Date.now()}`,
      code: `ANN-2026-${106 + announcements.length}`,
      title: `${source.title} (Copy)`,
      status: 'Draft',
      publishMode: 'immediate',
      notificationSentAt: undefined,
      publishedBy: undefined,
      createdBy: CURRENT_ADMIN,
      updatedBy: CURRENT_ADMIN,
      createdDate: ANNOUNCEMENTS_REFERENCE_DATE,
      lastUpdated: ANNOUNCEMENTS_REFERENCE_DATE,
      history: [
        {
          id: `ah-${Date.now()}`,
          action: 'Duplicated',
          actor: CURRENT_ADMIN,
          timestamp: stamp,
          summary: `Duplicated as Draft from ${source.code}.`,
        },
      ],
    };
    setAnnouncements((prev) => [copy, ...prev]);
    return copy;
  };

  const archiveAnnouncement = (id: string) => {
    const stamp = formatNowStamp();
    setAnnouncements((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'Archived',
              isPinned: false,
              updatedBy: CURRENT_ADMIN,
              lastUpdated: ANNOUNCEMENTS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ah-${Date.now()}`,
                  action: 'Archived',
                  actor: CURRENT_ADMIN,
                  timestamp: stamp,
                  summary: 'Announcement archived and removed from active student view.',
                },
              ],
            }
          : item
      )
    );
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <AdminAnnouncementsContext.Provider
      value={{
        announcements,
        getAnnouncementById,
        addAnnouncement,
        updateAnnouncement,
        publishAnnouncement,
        scheduleAnnouncement,
        unpublishAnnouncement,
        duplicateAnnouncement,
        archiveAnnouncement,
        deleteAnnouncement,
      }}
    >
      {children}
    </AdminAnnouncementsContext.Provider>
  );
}

export function useAdminAnnouncements() {
  const ctx = useContext(AdminAnnouncementsContext);
  if (!ctx) {
    throw new Error('useAdminAnnouncements must be used within AdminAnnouncementsProvider');
  }
  return ctx;
}
