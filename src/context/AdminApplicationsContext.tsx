import React, { createContext, useContext, useState } from 'react';
import {
  SEEDED_ADMIN_APPLICATIONS,
  type AdminApplicationStatus,
  type AdminManagedApplication,
  type ApplicationOfferDetails,
  type OfferResponseStatus,
  type RejectionCategory,
} from '../data/adminApplicationsMockData';
import {
  APPLICATIONS_REFERENCE_DATE,
  canTransitionApplicationStatus,
} from '../utils/adminApplicationsHelpers';
import { sanitizePlainText } from '../utils/inputSecurity';
import { useNotifications } from './NotificationContext';

export interface StatusUpdateOptions {
  reason?: string;
  internalRemark?: string;
  rejectionCategory?: RejectionCategory;
  authorizedOverride?: boolean;
  companyName?: string;
  jobTitle?: string;
  studentName?: string;
}

export interface IssueOfferPayload {
  offeredDesignation: string;
  offeredCtc: string;
  offerIssueDate: string;
  offerResponseDeadline: string;
  offerLetterFileName?: string;
  offerNotes?: string;
  companyName?: string;
  jobTitle?: string;
  studentName?: string;
}

interface AdminApplicationsContextValue {
  applications: AdminManagedApplication[];
  getApplicationById: (id: string) => AdminManagedApplication | undefined;
  updateApplicationStatus: (
    applicationId: string,
    nextStatus: AdminApplicationStatus,
    options?: StatusUpdateOptions
  ) => { ok: boolean; error?: string };
  issueOffer: (applicationId: string, payload: IssueOfferPayload) => { ok: boolean; error?: string };
  updateOfferResponse: (
    applicationId: string,
    responseStatus: OfferResponseStatus,
    note?: string
  ) => void;
  uploadOfferLetter: (applicationId: string, fileName: string) => void;
  addInternalNote: (applicationId: string, text: string) => void;
  markReviewSubStatus: (applicationId: string, subStatus: 'Pending Review' | 'Reviewed') => void;
}

const AdminApplicationsContext = createContext<AdminApplicationsContextValue | undefined>(
  undefined
);

const CURRENT_ADMIN_NAME = 'Kunal Patil';
const CURRENT_ADMIN_ROLE = 'Lead Placement Coordinator';

function formatCurrentTimestampDisplay(): string {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `06 Dec 2026, ${time}`;
}

export function AdminApplicationsProvider({ children }: { children: React.ReactNode }) {
  const [applications, setApplications] = useState<AdminManagedApplication[]>(
    SEEDED_ADMIN_APPLICATIONS
  );
  const { pushNotification } = useNotifications();

  const getApplicationById = (id: string) => applications.find((a) => a.id === id);

  const notifyStudentOfStatus = (
    app: AdminManagedApplication,
    nextStatus: AdminApplicationStatus,
    meta?: { companyName?: string; jobTitle?: string; reason?: string }
  ) => {
    const companyName = meta?.companyName ?? 'Hiring Partner';
    const jobTitle = meta?.jobTitle ?? 'Applied Role';
    const timeLabel = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    pushNotification({
      id: `notif-app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: `Application ${nextStatus} — ${companyName}`,
      message: `Your application (${app.applicationCode}) for ${jobTitle} has moved to ${nextStatus}.`,
      fullMessage:
        nextStatus === 'Rejected' && meta?.reason
          ? `Your application (${app.applicationCode}) for ${jobTitle} at ${companyName} was updated to Rejected. Feedback: ${meta.reason}`
          : `Placement Cell updated your application (${app.applicationCode}) for ${jobTitle} at ${companyName} to ${nextStatus}. Check My Applications for the latest timeline.`,
      category: 'application',
      createdDate: 'Dec 06, 2026',
      createdTime: timeLabel,
      createdIso: `${APPLICATIONS_REFERENCE_DATE}T12:00:00Z`,
      relativeTime: 'Just now',
      read: false,
      companyId: app.companyId,
      companyName,
      jobId: app.jobId,
      jobDesignation: jobTitle,
      applicationId: app.id,
      actionType: 'view-application',
      actionLabel: 'View Application',
      secondaryActionType: 'view-timeline',
      secondaryActionLabel: 'View Timeline',
    });
  };

  const updateApplicationStatus = (
    applicationId: string,
    nextStatus: AdminApplicationStatus,
    options?: StatusUpdateOptions
  ): { ok: boolean; error?: string } => {
    const existing = applications.find((a) => a.id === applicationId);
    if (!existing) return { ok: false, error: 'Application record not found.' };

    if (
      !canTransitionApplicationStatus(existing.status, nextStatus, {
        authorizedOverride: options?.authorizedOverride,
      })
    ) {
      return {
        ok: false,
        error: `Cannot transition directly from "${existing.status}" to "${nextStatus}". Follow the standard lifecycle stages.`,
      };
    }

    const timestamp = formatCurrentTimestampDisplay();
    const cleanReason = options?.reason
      ? sanitizePlainText(options.reason, { multiline: true })
      : undefined;
    const cleanRemark = options?.internalRemark
      ? sanitizePlainText(options.internalRemark, { multiline: true })
      : undefined;

    const historyReason =
      nextStatus === 'Rejected' && options?.rejectionCategory
        ? cleanReason
          ? `${options.rejectionCategory}: ${cleanReason}`
          : options.rejectionCategory
        : cleanReason;

    const historyEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      previousStatus: existing.status,
      newStatus: nextStatus,
      changedBy: CURRENT_ADMIN_NAME,
      timestamp,
      isoDate: APPLICATIONS_REFERENCE_DATE,
      reason: historyReason,
      internalRemark: cleanRemark,
    };

    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== applicationId) return app;
        const nextNotes = cleanRemark
          ? [
              {
                id: `note-${Date.now()}`,
                author: CURRENT_ADMIN_NAME,
                role: CURRENT_ADMIN_ROLE,
                timestamp,
                text: cleanRemark,
              },
              ...app.internalNotes,
            ]
          : app.internalNotes;

        return {
          ...app,
          status: nextStatus,
          lastUpdated: APPLICATIONS_REFERENCE_DATE,
          lastUpdatedDisplay: timestamp,
          reviewSubStatus: nextStatus === 'Under Review' ? 'Pending Review' : 'Reviewed',
          shortlistedDate:
            nextStatus === 'Shortlisted' ? APPLICATIONS_REFERENCE_DATE : app.shortlistedDate,
          selectedDate:
            nextStatus === 'Selected' ? APPLICATIONS_REFERENCE_DATE : app.selectedDate,
          rejectedDate:
            nextStatus === 'Rejected' ? APPLICATIONS_REFERENCE_DATE : app.rejectedDate,
          rejectionCategory:
            nextStatus === 'Rejected' ? options?.rejectionCategory : app.rejectionCategory,
          rejectionReason:
            nextStatus === 'Rejected'
              ? cleanReason || options?.rejectionCategory
              : app.rejectionReason,
          history: [...app.history, historyEntry],
          internalNotes: nextNotes,
        };
      })
    );

    notifyStudentOfStatus(existing, nextStatus, {
      companyName: options?.companyName,
      jobTitle: options?.jobTitle,
      reason: historyReason,
    });

    return { ok: true };
  };

  const issueOffer = (
    applicationId: string,
    payload: IssueOfferPayload
  ): { ok: boolean; error?: string } => {
    const existing = applications.find((a) => a.id === applicationId);
    if (!existing) return { ok: false, error: 'Application record not found.' };
    if (!canTransitionApplicationStatus(existing.status, 'Offered')) {
      return {
        ok: false,
        error: `Only Selected applications can be marked as Offered (current status: ${existing.status}).`,
      };
    }

    const timestamp = formatCurrentTimestampDisplay();
    const cleanDesignation = sanitizePlainText(payload.offeredDesignation);
    const cleanCtc = sanitizePlainText(payload.offeredCtc);
    const cleanNotes = payload.offerNotes
      ? sanitizePlainText(payload.offerNotes, { multiline: true })
      : undefined;

    const offerDetails: ApplicationOfferDetails = {
      offeredDesignation: cleanDesignation,
      offeredCtc: cleanCtc,
      offerIssueDate: payload.offerIssueDate,
      offerResponseDeadline: payload.offerResponseDeadline,
      offerResponseStatus: 'Pending',
      offerLetterFileName: payload.offerLetterFileName?.trim() || undefined,
      offerLetterUploadedDate: payload.offerLetterFileName?.trim()
        ? APPLICATIONS_REFERENCE_DATE
        : undefined,
      offerNotes: cleanNotes,
    };

    const historyEntry = {
      id: `hist-${Date.now()}`,
      previousStatus: existing.status,
      newStatus: 'Offered' as const,
      changedBy: CURRENT_ADMIN_NAME,
      timestamp,
      isoDate: APPLICATIONS_REFERENCE_DATE,
      reason: `Offer issued for ${cleanDesignation} (${cleanCtc}). Student response pending.`,
    };

    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId
          ? {
              ...app,
              status: 'Offered',
              // Important rule: issuing an offer never automatically marks student as Placed.
              placementStatus: app.placementStatus,
              lastUpdated: APPLICATIONS_REFERENCE_DATE,
              lastUpdatedDisplay: timestamp,
              offer: offerDetails,
              history: [...app.history, historyEntry],
            }
          : app
      )
    );

    notifyStudentOfStatus(existing, 'Offered', {
      companyName: payload.companyName,
      jobTitle: payload.jobTitle || cleanDesignation,
      reason: `Offer issued (${cleanCtc}). Review and respond in My Applications.`,
    });

    return { ok: true };
  };

  const updateOfferResponse = (
    applicationId: string,
    responseStatus: OfferResponseStatus,
    note?: string
  ) => {
    const timestamp = formatCurrentTimestampDisplay();
    const cleanNote = note ? sanitizePlainText(note, { multiline: true }) : undefined;

    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== applicationId || !app.offer) return app;
        const noteText =
          cleanNote ||
          `Offer response updated to ${responseStatus}. Application status remains Offered; placement confirmation is handled separately in Placements.`;

        return {
          ...app,
          // Keep Application Status strictly as Offered and do NOT auto-mark Placed!
          status: 'Offered',
          lastUpdated: APPLICATIONS_REFERENCE_DATE,
          lastUpdatedDisplay: timestamp,
          offer: {
            ...app.offer,
            offerResponseStatus: responseStatus,
            offerNotes: cleanNote ?? app.offer.offerNotes,
          },
          internalNotes: [
            {
              id: `note-${Date.now()}`,
              author: CURRENT_ADMIN_NAME,
              role: CURRENT_ADMIN_ROLE,
              timestamp,
              text: noteText,
            },
            ...app.internalNotes,
          ],
        };
      })
    );
  };

  const uploadOfferLetter = (applicationId: string, fileName: string) => {
    const timestamp = formatCurrentTimestampDisplay();
    const cleanFile = sanitizePlainText(fileName);
    if (!cleanFile) return;

    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId && app.offer
          ? {
              ...app,
              lastUpdated: APPLICATIONS_REFERENCE_DATE,
              lastUpdatedDisplay: timestamp,
              offer: {
                ...app.offer,
                offerLetterFileName: cleanFile,
                offerLetterUploadedDate: APPLICATIONS_REFERENCE_DATE,
              },
              internalNotes: [
                {
                  id: `note-${Date.now()}`,
                  author: CURRENT_ADMIN_NAME,
                  role: CURRENT_ADMIN_ROLE,
                  timestamp,
                  text: `Uploaded offer letter document: ${cleanFile}`,
                },
                ...app.internalNotes,
              ],
            }
          : app
      )
    );
  };

  const addInternalNote = (applicationId: string, text: string) => {
    const clean = sanitizePlainText(text, { multiline: true });
    if (!clean) return;
    const timestamp = formatCurrentTimestampDisplay();

    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId
          ? {
              ...app,
              lastUpdated: APPLICATIONS_REFERENCE_DATE,
              lastUpdatedDisplay: timestamp,
              internalNotes: [
                {
                  id: `note-${Date.now()}`,
                  author: CURRENT_ADMIN_NAME,
                  role: CURRENT_ADMIN_ROLE,
                  timestamp,
                  text: clean,
                },
                ...app.internalNotes,
              ],
            }
          : app
      )
    );
  };

  const markReviewSubStatus = (
    applicationId: string,
    subStatus: 'Pending Review' | 'Reviewed'
  ) => {
    const timestamp = formatCurrentTimestampDisplay();
    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId
          ? {
              ...app,
              reviewSubStatus: subStatus,
              lastUpdated: APPLICATIONS_REFERENCE_DATE,
              lastUpdatedDisplay: timestamp,
            }
          : app
      )
    );
  };

  return (
    <AdminApplicationsContext.Provider
      value={{
        applications,
        getApplicationById,
        updateApplicationStatus,
        issueOffer,
        updateOfferResponse,
        uploadOfferLetter,
        addInternalNote,
        markReviewSubStatus,
      }}
    >
      {children}
    </AdminApplicationsContext.Provider>
  );
}

export function useAdminApplications() {
  const ctx = useContext(AdminApplicationsContext);
  if (!ctx) {
    throw new Error('useAdminApplications must be used within AdminApplicationsProvider');
  }
  return ctx;
}
