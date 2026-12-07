import React, { createContext, useContext, useState } from 'react';
import {
  SEEDED_ADMIN_PLACEMENTS,
  type AcademicYear,
  type AdminPlacementRecord,
  type JoiningStatus,
  type PlacementDocument,
  type PlacementEmploymentType,
  type PlacementStatus,
  type PlacementWorkMode,
  type SalaryType,
} from '../data/adminPlacementsMockData';
import {
  CURRENT_ACADEMIC_YEAR,
  PLACEMENTS_REFERENCE_DATE,
  formatCompensationDisplay,
} from '../utils/adminPlacementsHelpers';
import { sanitizePlainText } from '../utils/inputSecurity';
import { useNotifications } from './NotificationContext';

export interface SavePlacementPayload {
  studentRecordId: string;
  companyId: string;
  jobId?: string;
  applicationId?: string;
  interviewId?: string;
  academicYear: AcademicYear;
  jobTitle: string;
  designation: string;
  department: string;
  employmentType: PlacementEmploymentType;
  workLocation: string;
  workMode: PlacementWorkMode;
  salaryType: SalaryType;
  annualCtcLpa?: number;
  monthlyAmount?: number;
  fixedComponentLpa?: number;
  variableComponentLpa?: number;
  additionalBenefits?: string;
  currency: string;
  compensationRemarks?: string;
  offerDate: string;
  offerAcceptanceDate?: string;
  placementDate: string;
  expectedJoiningDate?: string;
  actualJoiningDate?: string;
  placementStatus: PlacementStatus;
  joiningStatus: JoiningStatus;
  documents: PlacementDocument[];
  internalRemarks: string;
  verificationNotes: string;
  isDraft?: boolean;
  companyName?: string;
}

interface AdminPlacementsContextValue {
  placements: AdminPlacementRecord[];
  getPlacementById: (id: string) => AdminPlacementRecord | undefined;
  addPlacement: (payload: SavePlacementPayload) => AdminPlacementRecord;
  updatePlacement: (id: string, payload: SavePlacementPayload) => void;
  updateJoiningStatus: (
    id: string,
    joiningStatus: JoiningStatus,
    actualJoiningDate?: string,
    note?: string
  ) => void;
  cancelPlacement: (id: string, reason: string) => void;
  archivePlacement: (id: string) => void;
}

const AdminPlacementsContext = createContext<AdminPlacementsContextValue | undefined>(undefined);

const CURRENT_ADMIN_NAME = 'Kunal Patil';

function formatNowDisplay(): string {
  const time = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `06 Dec 2026, ${time}`;
}

export function AdminPlacementsProvider({ children }: { children: React.ReactNode }) {
  const [placements, setPlacements] = useState<AdminPlacementRecord[]>(SEEDED_ADMIN_PLACEMENTS);
  const { pushNotification } = useNotifications();

  const getPlacementById = (id: string) => placements.find((p) => p.id === id);

  const addPlacement = (payload: SavePlacementPayload): AdminPlacementRecord => {
    const nextNum = 407 + placements.length;
    const timestamp = formatNowDisplay();
    const isCancelledOrNotJoined =
      payload.placementStatus === 'Placement Cancelled' ||
      payload.placementStatus === 'Not Joined';
    const record: AdminPlacementRecord = {
      id: `plc-${Date.now()}`,
      placementCode: `PLC-${payload.academicYear.slice(0, 4)}-${nextNum}`,
      studentRecordId: payload.studentRecordId,
      companyId: payload.companyId,
      jobId: payload.jobId,
      applicationId: payload.applicationId,
      interviewId: payload.interviewId,
      academicYear: payload.academicYear,
      jobTitle: sanitizePlainText(payload.jobTitle || payload.designation),
      designation: sanitizePlainText(payload.designation),
      department: sanitizePlainText(payload.department),
      employmentType: payload.employmentType,
      workLocation: sanitizePlainText(payload.workLocation),
      workMode: payload.workMode,
      salaryType: payload.salaryType,
      annualCtcLpa: payload.salaryType === 'Annual CTC' ? payload.annualCtcLpa : undefined,
      monthlyAmount: payload.salaryType !== 'Annual CTC' ? payload.monthlyAmount : undefined,
      fixedComponentLpa:
        payload.salaryType === 'Annual CTC' ? payload.fixedComponentLpa : undefined,
      variableComponentLpa:
        payload.salaryType === 'Annual CTC' ? payload.variableComponentLpa : undefined,
      additionalBenefits: payload.additionalBenefits
        ? sanitizePlainText(payload.additionalBenefits, { multiline: true })
        : undefined,
      currency: payload.currency || 'INR (₹)',
      compensationRemarks: payload.compensationRemarks
        ? sanitizePlainText(payload.compensationRemarks, { multiline: true })
        : undefined,
      offerDate: payload.offerDate,
      offerAcceptanceDate: payload.offerAcceptanceDate || undefined,
      placementDate: payload.placementDate,
      expectedJoiningDate: payload.expectedJoiningDate || undefined,
      actualJoiningDate: payload.actualJoiningDate || undefined,
      placementStatus: payload.placementStatus,
      joiningStatus: payload.joiningStatus,
      isVerifiedPlacement: !payload.isDraft && !isCancelledOrNotJoined,
      isHistorical: payload.academicYear !== CURRENT_ACADEMIC_YEAR,
      isArchived: false,
      isDraft: payload.isDraft,
      documents: payload.documents,
      internalRemarks: sanitizePlainText(payload.internalRemarks, { multiline: true }),
      verificationNotes: sanitizePlainText(payload.verificationNotes, { multiline: true }),
      updatedBy: CURRENT_ADMIN_NAME,
      createdDate: PLACEMENTS_REFERENCE_DATE,
      lastUpdated: PLACEMENTS_REFERENCE_DATE,
      history: [
        {
          id: `ph-${Date.now()}`,
          eventType: 'Created',
          actor: CURRENT_ADMIN_NAME,
          timestamp,
          isoDate: PLACEMENTS_REFERENCE_DATE,
          summary: `${payload.isDraft ? 'Saved draft placement' : 'Created verified placement'} for ${sanitizePlainText(payload.designation)} (${formatCompensationDisplay(payload)}).`,
        },
      ],
    };

    setPlacements((prev) => [record, ...prev]);

    if (!payload.isDraft && !isCancelledOrNotJoined) {
      pushNotification({
        id: `notif-plc-${Date.now()}`,
        title: `Placement Confirmed — ${payload.companyName ?? 'Hiring Partner'}`,
        message: `Verified placement recorded for ${record.designation} (${formatCompensationDisplay(record)}).`,
        fullMessage: `Congratulations! Your placement (${record.placementCode}) as ${record.designation} at ${payload.companyName ?? 'Hiring Partner'} (${formatCompensationDisplay(record)}) has been confirmed by TechnoKraft T&P Cell.`,
        category: 'application',
        createdDate: 'Dec 06, 2026',
        createdTime: new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        createdIso: `${PLACEMENTS_REFERENCE_DATE}T12:00:00Z`,
        relativeTime: 'Just now',
        read: false,
        companyId: record.companyId,
        companyName: payload.companyName ?? 'Hiring Partner',
        jobId: record.jobId,
        jobDesignation: record.designation,
        applicationId: record.applicationId,
        actionType: 'view-application',
        actionLabel: 'View Placement Details',
      });
    }

    return record;
  };

  const updatePlacement = (id: string, payload: SavePlacementPayload) => {
    const timestamp = formatNowDisplay();
    const isCancelledOrNotJoined =
      payload.placementStatus === 'Placement Cancelled' ||
      payload.placementStatus === 'Not Joined';

    setPlacements((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          studentRecordId: payload.studentRecordId,
          companyId: payload.companyId,
          jobId: payload.jobId,
          applicationId: payload.applicationId,
          interviewId: payload.interviewId,
          academicYear: payload.academicYear,
          jobTitle: sanitizePlainText(payload.jobTitle || payload.designation),
          designation: sanitizePlainText(payload.designation),
          department: sanitizePlainText(payload.department),
          employmentType: payload.employmentType,
          workLocation: sanitizePlainText(payload.workLocation),
          workMode: payload.workMode,
          salaryType: payload.salaryType,
          annualCtcLpa: payload.salaryType === 'Annual CTC' ? payload.annualCtcLpa : undefined,
          monthlyAmount: payload.salaryType !== 'Annual CTC' ? payload.monthlyAmount : undefined,
          fixedComponentLpa:
            payload.salaryType === 'Annual CTC' ? payload.fixedComponentLpa : undefined,
          variableComponentLpa:
            payload.salaryType === 'Annual CTC' ? payload.variableComponentLpa : undefined,
          additionalBenefits: payload.additionalBenefits
            ? sanitizePlainText(payload.additionalBenefits, { multiline: true })
            : undefined,
          currency: payload.currency || item.currency,
          compensationRemarks: payload.compensationRemarks
            ? sanitizePlainText(payload.compensationRemarks, { multiline: true })
            : undefined,
          offerDate: payload.offerDate,
          offerAcceptanceDate: payload.offerAcceptanceDate || undefined,
          placementDate: payload.placementDate,
          expectedJoiningDate: payload.expectedJoiningDate || undefined,
          actualJoiningDate: payload.actualJoiningDate || undefined,
          placementStatus: payload.placementStatus,
          joiningStatus: payload.joiningStatus,
          isVerifiedPlacement: !payload.isDraft && !isCancelledOrNotJoined,
          isHistorical: payload.academicYear !== CURRENT_ACADEMIC_YEAR,
          isDraft: payload.isDraft,
          documents: payload.documents,
          internalRemarks: sanitizePlainText(payload.internalRemarks, { multiline: true }),
          verificationNotes: sanitizePlainText(payload.verificationNotes, { multiline: true }),
          updatedBy: CURRENT_ADMIN_NAME,
          lastUpdated: PLACEMENTS_REFERENCE_DATE,
          history: [
            ...item.history,
            {
              id: `ph-${Date.now()}`,
              eventType: 'Updated',
              actor: CURRENT_ADMIN_NAME,
              timestamp,
              isoDate: PLACEMENTS_REFERENCE_DATE,
              summary: `Updated placement details (${sanitizePlainText(payload.designation)}, ${formatCompensationDisplay(payload)}, Status: ${payload.placementStatus}).`,
            },
          ],
        };
      })
    );
  };

  const updateJoiningStatus = (
    id: string,
    joiningStatus: JoiningStatus,
    actualJoiningDate?: string,
    note?: string
  ) => {
    const timestamp = formatNowDisplay();
    const cleanNote = note ? sanitizePlainText(note, { multiline: true }) : undefined;

    setPlacements((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextPlacementStatus: PlacementStatus =
          joiningStatus === 'Joined'
            ? 'Joined'
            : joiningStatus === 'Not Joined'
              ? 'Not Joined'
              : item.placementStatus === 'Joined' || item.placementStatus === 'Not Joined'
                ? 'Joining Pending'
                : item.placementStatus;

        return {
          ...item,
          joiningStatus,
          placementStatus: nextPlacementStatus,
          isVerifiedPlacement: nextPlacementStatus !== 'Not Joined' && nextPlacementStatus !== 'Placement Cancelled',
          actualJoiningDate:
            joiningStatus === 'Joined'
              ? actualJoiningDate || item.actualJoiningDate || PLACEMENTS_REFERENCE_DATE
              : joiningStatus === 'Not Joined'
                ? undefined
                : item.actualJoiningDate,
          updatedBy: CURRENT_ADMIN_NAME,
          lastUpdated: PLACEMENTS_REFERENCE_DATE,
          history: [
            ...item.history,
            {
              id: `ph-${Date.now()}`,
              eventType: 'Joining Updated',
              actor: CURRENT_ADMIN_NAME,
              timestamp,
              isoDate: PLACEMENTS_REFERENCE_DATE,
              summary: `Joining status updated to "${joiningStatus}" (Placement status: ${nextPlacementStatus}).`,
              note: cleanNote,
            },
          ],
        };
      })
    );
  };

  const cancelPlacement = (id: string, reason: string) => {
    const timestamp = formatNowDisplay();
    const cleanReason = sanitizePlainText(reason, { multiline: true });

    // Never permanently delete historical placement records — preserve audit trail with Cancelled status.
    setPlacements((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              placementStatus: 'Placement Cancelled',
              joiningStatus: 'Not Joined',
              isVerifiedPlacement: false,
              updatedBy: CURRENT_ADMIN_NAME,
              lastUpdated: PLACEMENTS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ph-${Date.now()}`,
                  eventType: 'Cancelled',
                  actor: CURRENT_ADMIN_NAME,
                  timestamp,
                  isoDate: PLACEMENTS_REFERENCE_DATE,
                  summary: 'Placement marked as Placement Cancelled (preserved in Placement Records).',
                  note: cleanReason,
                },
              ],
            }
          : item
      )
    );
  };

  const archivePlacement = (id: string) => {
    const timestamp = formatNowDisplay();
    setPlacements((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              isArchived: true,
              isHistorical: true,
              updatedBy: CURRENT_ADMIN_NAME,
              lastUpdated: PLACEMENTS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ph-${Date.now()}`,
                  eventType: 'Archived',
                  actor: CURRENT_ADMIN_NAME,
                  timestamp,
                  isoDate: PLACEMENTS_REFERENCE_DATE,
                  summary: 'Placement record archived for long-term historical retention.',
                },
              ],
            }
          : item
      )
    );
  };

  return (
    <AdminPlacementsContext.Provider
      value={{
        placements,
        getPlacementById,
        addPlacement,
        updatePlacement,
        updateJoiningStatus,
        cancelPlacement,
        archivePlacement,
      }}
    >
      {children}
    </AdminPlacementsContext.Provider>
  );
}

export function useAdminPlacements() {
  const ctx = useContext(AdminPlacementsContext);
  if (!ctx) {
    throw new Error('useAdminPlacements must be used within AdminPlacementsProvider');
  }
  return ctx;
}
