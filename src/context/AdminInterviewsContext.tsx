import React, { createContext, useContext, useState } from 'react';
import {
  SEEDED_ADMIN_INTERVIEWS,
  type AdminInterviewRecord,
  type InterviewFeedback,
  type InterviewMode,
  type InterviewPanelMember,
  type InterviewResult,
  type InterviewRound,
  type InterviewType,
} from '../data/adminInterviewsMockData';
import {
  INTERVIEWS_REFERENCE_DATE,
  formatTimeRange,
} from '../utils/adminInterviewsHelpers';
import { formatIsoDateDisplay } from '../utils/adminStudentsHelpers';
import { sanitizePlainText } from '../utils/inputSecurity';
import { useNotifications } from './NotificationContext';

export interface ScheduleInterviewPayload {
  applicationId: string;
  studentRecordId: string;
  jobId: string;
  companyId: string;
  title: string;
  round: InterviewRound;
  interviewType: InterviewType;
  mode: InterviewMode;
  date: string;
  startTime: string;
  endTime: string;
  timeZone: string;
  meetingPlatform?: string;
  meetingUrl?: string;
  meetingInstructions?: string;
  venue?: string;
  address?: string;
  reportingInstructions?: string;
  phoneContactDetails?: string;
  callingInstructions?: string;
  panelName: string;
  panelMembers: InterviewPanelMember[];
  instructionsForStudent: string;
  documentsToBring: string;
  preparationGuidelines: string;
  internalAdminNotes: string;
  notifyStudent: boolean;
  notifyPanel: boolean;
  sendEmail: boolean;
  sendInApp: boolean;
  isDraft?: boolean;
  companyName?: string;
  jobTitle?: string;
}

export interface RescheduleInterviewPayload {
  date: string;
  startTime: string;
  endTime: string;
  meetingUrl?: string;
  venue?: string;
  phoneContactDetails?: string;
  reason: string;
  companyName?: string;
  jobTitle?: string;
}

export interface SubmitFeedbackPayload {
  technicalKnowledge: number;
  communicationSkills: number;
  problemSolvingSkills: number;
  subjectKnowledge: number;
  confidence: number;
  overallPerformance: number;
  interviewerComments: string;
  strengths: string;
  areasForImprovement: string;
  internalFeedbackOnly: boolean;
  approvedForStudentView: boolean;
  result: InterviewResult;
  resultRemark?: string;
}

interface AdminInterviewsContextValue {
  interviews: AdminInterviewRecord[];
  getInterviewById: (id: string) => AdminInterviewRecord | undefined;
  scheduleInterview: (payload: ScheduleInterviewPayload) => AdminInterviewRecord;
  updateInterview: (id: string, payload: ScheduleInterviewPayload) => void;
  rescheduleInterview: (id: string, payload: RescheduleInterviewPayload) => void;
  cancelInterview: (
    id: string,
    reason: string,
    meta?: { companyName?: string; jobTitle?: string }
  ) => void;
  markInterviewCompleted: (id: string) => void;
  confirmInterviewAttendance: (id: string) => void;
  submitInterviewFeedback: (id: string, payload: SubmitFeedbackPayload) => void;
  updateInterviewResult: (id: string, result: InterviewResult, remark?: string) => void;
}

const AdminInterviewsContext = createContext<AdminInterviewsContextValue | undefined>(undefined);

const CURRENT_ADMIN_NAME = 'Kunal Patil';

function formatNowDisplay(): string {
  const time = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `06 Dec 2026, ${time}`;
}

export function AdminInterviewsProvider({ children }: { children: React.ReactNode }) {
  const [interviews, setInterviews] = useState<AdminInterviewRecord[]>(SEEDED_ADMIN_INTERVIEWS);
  const { pushNotification } = useNotifications();

  const getInterviewById = (id: string) => interviews.find((item) => item.id === id);

  const notifyStudentInterview = (
    interview: Pick<
      AdminInterviewRecord,
      'id' | 'interviewCode' | 'companyId' | 'jobId' | 'applicationId' | 'round' | 'date' | 'startTime' | 'endTime' | 'mode'
    >,
    eventTitle: string,
    summary: string,
    meta?: { companyName?: string; jobTitle?: string }
  ) => {
    const companyName = meta?.companyName ?? 'Hiring Partner';
    const jobTitle = meta?.jobTitle ?? 'Applied Role';
    const timeLabel = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    pushNotification({
      id: `notif-int-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${eventTitle} — ${companyName}`,
      message: summary,
      fullMessage: `${summary} (${interview.interviewCode} · ${interview.round} on ${formatIsoDateDisplay(interview.date)}, ${formatTimeRange(interview.startTime, interview.endTime)} · ${interview.mode}).`,
      category: 'interview',
      createdDate: 'Dec 06, 2026',
      createdTime: timeLabel,
      createdIso: `${INTERVIEWS_REFERENCE_DATE}T12:00:00Z`,
      relativeTime: 'Just now',
      read: false,
      companyId: interview.companyId,
      companyName,
      jobId: interview.jobId,
      jobDesignation: jobTitle,
      applicationId: interview.applicationId,
      actionType: 'view-application',
      actionLabel: 'View Interview Details',
    });
  };

  const scheduleInterview = (payload: ScheduleInterviewPayload): AdminInterviewRecord => {
    const nextNum = 306 + interviews.length;
    const timestamp = formatNowDisplay();
    const record: AdminInterviewRecord = {
      id: `int-${Date.now()}`,
      interviewCode: `INT-2026-${nextNum}`,
      applicationId: payload.applicationId,
      studentRecordId: payload.studentRecordId,
      jobId: payload.jobId,
      companyId: payload.companyId,
      title: sanitizePlainText(payload.title),
      round: payload.round,
      interviewType: payload.interviewType,
      mode: payload.mode,
      date: payload.date,
      startTime: payload.startTime,
      endTime: payload.endTime,
      timeZone: payload.timeZone || 'IST (UTC+05:30)',
      meetingPlatform: payload.meetingPlatform,
      meetingUrl: payload.meetingUrl?.trim() || undefined,
      meetingInstructions: payload.meetingInstructions
        ? sanitizePlainText(payload.meetingInstructions, { multiline: true })
        : undefined,
      venue: payload.venue ? sanitizePlainText(payload.venue) : undefined,
      address: payload.address ? sanitizePlainText(payload.address) : undefined,
      reportingInstructions: payload.reportingInstructions
        ? sanitizePlainText(payload.reportingInstructions, { multiline: true })
        : undefined,
      phoneContactDetails: payload.phoneContactDetails
        ? sanitizePlainText(payload.phoneContactDetails)
        : undefined,
      callingInstructions: payload.callingInstructions
        ? sanitizePlainText(payload.callingInstructions, { multiline: true })
        : undefined,
      panelName: sanitizePlainText(payload.panelName || 'Placement Interview Panel'),
      panelMembers: payload.panelMembers,
      instructionsForStudent: sanitizePlainText(payload.instructionsForStudent, { multiline: true }),
      documentsToBring: sanitizePlainText(payload.documentsToBring, { multiline: true }),
      preparationGuidelines: sanitizePlainText(payload.preparationGuidelines, { multiline: true }),
      internalAdminNotes: sanitizePlainText(payload.internalAdminNotes, { multiline: true }),
      notifyStudent: payload.notifyStudent,
      notifyPanel: payload.notifyPanel,
      sendEmail: payload.sendEmail,
      sendInApp: payload.sendInApp,
      status: 'Scheduled',
      result: 'Pending',
      confirmationStatus: payload.isDraft ? 'Pending Confirmation' : 'Confirmed',
      isDraft: payload.isDraft,
      createdDate: INTERVIEWS_REFERENCE_DATE,
      scheduledBy: CURRENT_ADMIN_NAME,
      lastUpdated: INTERVIEWS_REFERENCE_DATE,
      history: [
        {
          id: `ih-${Date.now()}`,
          eventType: 'Scheduled',
          actor: CURRENT_ADMIN_NAME,
          timestamp,
          isoDate: INTERVIEWS_REFERENCE_DATE,
          summary: `${payload.isDraft ? 'Saved draft schedule' : 'Scheduled'} ${payload.round} for ${formatIsoDateDisplay(payload.date)}, ${formatTimeRange(payload.startTime, payload.endTime)} (${payload.mode}).`,
        },
      ],
    };

    setInterviews((prev) => [record, ...prev]);

    if (payload.notifyStudent && payload.sendInApp && !payload.isDraft) {
      notifyStudentInterview(
        record,
        'Interview Scheduled',
        `Your ${record.round} for ${payload.jobTitle ?? 'Applied Role'} is scheduled on ${formatIsoDateDisplay(record.date)} at ${formatTimeRange(record.startTime, record.endTime)}.`,
        { companyName: payload.companyName, jobTitle: payload.jobTitle }
      );
    }

    return record;
  };

  const updateInterview = (id: string, payload: ScheduleInterviewPayload) => {
    const timestamp = formatNowDisplay();
    setInterviews((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          applicationId: payload.applicationId,
          studentRecordId: payload.studentRecordId,
          jobId: payload.jobId,
          companyId: payload.companyId,
          title: sanitizePlainText(payload.title),
          round: payload.round,
          interviewType: payload.interviewType,
          mode: payload.mode,
          date: payload.date,
          startTime: payload.startTime,
          endTime: payload.endTime,
          timeZone: payload.timeZone || item.timeZone,
          meetingPlatform: payload.meetingPlatform,
          meetingUrl: payload.meetingUrl?.trim() || undefined,
          meetingInstructions: payload.meetingInstructions
            ? sanitizePlainText(payload.meetingInstructions, { multiline: true })
            : undefined,
          venue: payload.venue ? sanitizePlainText(payload.venue) : undefined,
          address: payload.address ? sanitizePlainText(payload.address) : undefined,
          reportingInstructions: payload.reportingInstructions
            ? sanitizePlainText(payload.reportingInstructions, { multiline: true })
            : undefined,
          phoneContactDetails: payload.phoneContactDetails
            ? sanitizePlainText(payload.phoneContactDetails)
            : undefined,
          callingInstructions: payload.callingInstructions
            ? sanitizePlainText(payload.callingInstructions, { multiline: true })
            : undefined,
          panelName: sanitizePlainText(payload.panelName || item.panelName),
          panelMembers: payload.panelMembers,
          instructionsForStudent: sanitizePlainText(payload.instructionsForStudent, { multiline: true }),
          documentsToBring: sanitizePlainText(payload.documentsToBring, { multiline: true }),
          preparationGuidelines: sanitizePlainText(payload.preparationGuidelines, { multiline: true }),
          internalAdminNotes: sanitizePlainText(payload.internalAdminNotes, { multiline: true }),
          notifyStudent: payload.notifyStudent,
          notifyPanel: payload.notifyPanel,
          sendEmail: payload.sendEmail,
          sendInApp: payload.sendInApp,
          isDraft: payload.isDraft,
          lastUpdated: INTERVIEWS_REFERENCE_DATE,
          history: [
            ...item.history,
            {
              id: `ih-${Date.now()}`,
              eventType: 'Edited',
              actor: CURRENT_ADMIN_NAME,
              timestamp,
              isoDate: INTERVIEWS_REFERENCE_DATE,
              summary: `Updated interview schedule, panel, or instructions (${formatIsoDateDisplay(payload.date)}, ${formatTimeRange(payload.startTime, payload.endTime)}).`,
            },
          ],
        };
      })
    );
  };

  const rescheduleInterview = (id: string, payload: RescheduleInterviewPayload) => {
    const existing = interviews.find((i) => i.id === id);
    if (!existing || existing.status === 'Completed' || existing.status === 'Cancelled') return;

    const timestamp = formatNowDisplay();
    const cleanReason = sanitizePlainText(payload.reason, { multiline: true });
    const previousSlot = `${formatIsoDateDisplay(existing.date)} · ${formatTimeRange(existing.startTime, existing.endTime)}`;
    const newSlot = `${formatIsoDateDisplay(payload.date)} · ${formatTimeRange(payload.startTime, payload.endTime)}`;

    setInterviews((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              date: payload.date,
              startTime: payload.startTime,
              endTime: payload.endTime,
              meetingUrl: payload.meetingUrl !== undefined ? payload.meetingUrl.trim() || undefined : item.meetingUrl,
              venue: payload.venue !== undefined ? sanitizePlainText(payload.venue) || undefined : item.venue,
              phoneContactDetails:
                payload.phoneContactDetails !== undefined
                  ? sanitizePlainText(payload.phoneContactDetails) || undefined
                  : item.phoneContactDetails,
              status: 'Rescheduled',
              lastUpdated: INTERVIEWS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ih-${Date.now()}`,
                  eventType: 'Rescheduled',
                  actor: CURRENT_ADMIN_NAME,
                  timestamp,
                  isoDate: INTERVIEWS_REFERENCE_DATE,
                  summary: `Rescheduled from ${previousSlot} to ${newSlot}.`,
                  previousSlot,
                  newSlot,
                  reason: cleanReason,
                },
              ],
            }
          : item
      )
    );

    if (existing.notifyStudent && existing.sendInApp) {
      notifyStudentInterview(
        { ...existing, date: payload.date, startTime: payload.startTime, endTime: payload.endTime },
        'Interview Rescheduled',
        `Your ${existing.round} was rescheduled to ${newSlot}. Reason: ${cleanReason}`,
        { companyName: payload.companyName, jobTitle: payload.jobTitle }
      );
    }
  };

  const cancelInterview = (
    id: string,
    reason: string,
    meta?: { companyName?: string; jobTitle?: string }
  ) => {
    const existing = interviews.find((i) => i.id === id);
    if (!existing || existing.status === 'Completed') return;

    const timestamp = formatNowDisplay();
    const cleanReason = sanitizePlainText(reason, { multiline: true });

    // Never permanently delete — preserve original schedule and full audit history.
    setInterviews((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'Cancelled',
              cancellationReason: cleanReason,
              cancelledDate: INTERVIEWS_REFERENCE_DATE,
              lastUpdated: INTERVIEWS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ih-${Date.now()}`,
                  eventType: 'Cancelled',
                  actor: CURRENT_ADMIN_NAME,
                  timestamp,
                  isoDate: INTERVIEWS_REFERENCE_DATE,
                  summary: `Interview cancelled (original slot ${formatIsoDateDisplay(item.date)} ${formatTimeRange(item.startTime, item.endTime)} preserved).`,
                  reason: cleanReason,
                },
              ],
            }
          : item
      )
    );

    if (existing.notifyStudent && existing.sendInApp) {
      notifyStudentInterview(
        existing,
        'Interview Cancelled',
        `Your ${existing.round} scheduled on ${formatIsoDateDisplay(existing.date)} was cancelled. Reason: ${cleanReason}`,
        meta
      );
    }
  };

  const markInterviewCompleted = (id: string) => {
    const timestamp = formatNowDisplay();
    setInterviews((prev) =>
      prev.map((item) =>
        item.id === id && item.status !== 'Completed' && item.status !== 'Cancelled'
          ? {
              ...item,
              status: 'Completed',
              completedDate: INTERVIEWS_REFERENCE_DATE,
              lastUpdated: INTERVIEWS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ih-${Date.now()}`,
                  eventType: 'Completed',
                  actor: CURRENT_ADMIN_NAME,
                  timestamp,
                  isoDate: INTERVIEWS_REFERENCE_DATE,
                  summary: 'Interview marked as Completed. Feedback can now be submitted.',
                },
              ],
            }
          : item
      )
    );
  };

  const confirmInterviewAttendance = (id: string) => {
    const timestamp = formatNowDisplay();
    setInterviews((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              confirmationStatus: 'Confirmed',
              lastUpdated: INTERVIEWS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ih-${Date.now()}`,
                  eventType: 'Edited',
                  actor: CURRENT_ADMIN_NAME,
                  timestamp,
                  isoDate: INTERVIEWS_REFERENCE_DATE,
                  summary: 'Student and panel slot confirmation verified.',
                },
              ],
            }
          : item
      )
    );
  };

  const submitInterviewFeedback = (id: string, payload: SubmitFeedbackPayload) => {
    const timestamp = formatNowDisplay();
    const feedback: InterviewFeedback = {
      technicalKnowledge: payload.technicalKnowledge,
      communicationSkills: payload.communicationSkills,
      problemSolvingSkills: payload.problemSolvingSkills,
      subjectKnowledge: payload.subjectKnowledge,
      confidence: payload.confidence,
      overallPerformance: payload.overallPerformance,
      interviewerComments: sanitizePlainText(payload.interviewerComments, { multiline: true }),
      strengths: sanitizePlainText(payload.strengths, { multiline: true }),
      areasForImprovement: sanitizePlainText(payload.areasForImprovement, { multiline: true }),
      internalFeedbackOnly: payload.internalFeedbackOnly,
      approvedForStudentView: payload.approvedForStudentView,
      submittedBy: CURRENT_ADMIN_NAME,
      submittedDate: INTERVIEWS_REFERENCE_DATE,
      submittedTimestamp: timestamp,
    };
    const cleanRemark = payload.resultRemark
      ? sanitizePlainText(payload.resultRemark, { multiline: true })
      : undefined;

    setInterviews((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'Scheduled' || item.status === 'Rescheduled' ? 'Completed' : item.status,
              completedDate: item.completedDate ?? INTERVIEWS_REFERENCE_DATE,
              feedback,
              result: payload.result,
              resultRemark: cleanRemark ?? item.resultRemark,
              lastUpdated: INTERVIEWS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ih-${Date.now()}`,
                  eventType: 'Feedback Submitted',
                  actor: CURRENT_ADMIN_NAME,
                  timestamp,
                  isoDate: INTERVIEWS_REFERENCE_DATE,
                  summary: `Structured feedback saved (Overall ${payload.overallPerformance}/5). Interview result: ${payload.result}.`,
                  reason: cleanRemark,
                },
              ],
            }
          : item
      )
    );
  };

  const updateInterviewResult = (id: string, result: InterviewResult, remark?: string) => {
    const timestamp = formatNowDisplay();
    const cleanRemark = remark ? sanitizePlainText(remark, { multiline: true }) : undefined;
    setInterviews((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              result,
              resultRemark: cleanRemark ?? item.resultRemark,
              lastUpdated: INTERVIEWS_REFERENCE_DATE,
              history: [
                ...item.history,
                {
                  id: `ih-${Date.now()}`,
                  eventType: 'Result Updated',
                  actor: CURRENT_ADMIN_NAME,
                  timestamp,
                  isoDate: INTERVIEWS_REFERENCE_DATE,
                  summary: `Interview round result updated to "${result}". (Application status remains managed in Applications module.)`,
                  reason: cleanRemark,
                },
              ],
            }
          : item
      )
    );
  };

  return (
    <AdminInterviewsContext.Provider
      value={{
        interviews,
        getInterviewById,
        scheduleInterview,
        updateInterview,
        rescheduleInterview,
        cancelInterview,
        markInterviewCompleted,
        confirmInterviewAttendance,
        submitInterviewFeedback,
        updateInterviewResult,
      }}
    >
      {children}
    </AdminInterviewsContext.Provider>
  );
}

export function useAdminInterviews() {
  const ctx = useContext(AdminInterviewsContext);
  if (!ctx) {
    throw new Error('useAdminInterviews must be used within AdminInterviewsProvider');
  }
  return ctx;
}
