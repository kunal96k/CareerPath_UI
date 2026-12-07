import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_STUDENT_APPLICATIONS,
  type StudentApplication,
} from '../data/applicationsMockData';
import {
  DASHBOARD_STUDENT,
  type ApplicationRecord,
  type DashboardStudent,
  type StatMetric,
} from '../data/dashboardMockData';
import type { JobListing } from '../data/jobsMockData';
import { STUDENT_FULL_PROFILE, type StudentFullProfile } from '../data/studentMockData';
import {
  buildApplicationFromJob,
  canWithdrawApplication,
  computeApplicationStats,
  withdrawApplicationRecord,
} from '../utils/applicationsFilter';
import { useNotifications } from './NotificationContext';
import { useStudentProfile } from './StudentProfileContext';

export interface AccountPreferences {
  emailNotifications: boolean;
  jobAlerts: boolean;
  applicationUpdates: boolean;
}

interface PortalContextValue {
  student: DashboardStudent;
  fullProfile: StudentFullProfile;
  stats: StatMetric[];
  applications: StudentApplication[];
  recentApplications: ApplicationRecord[];
  appliedJobIds: string[];
  preferences: AccountPreferences;
  applyToJob: (job: JobListing, options?: { resumeFileName?: string; message?: string }) => boolean;
  withdrawApplication: (applicationId: string, reason: string) => boolean;
  updatePreferences: (next: AccountPreferences) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const { pushNotification } = useNotifications();
  const { profile, completion, uploadResume } = useStudentProfile();
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [applications, setApplications] = useState<StudentApplication[]>(
    INITIAL_STUDENT_APPLICATIONS
  );
  const [preferences, setPreferences] = useState<AccountPreferences>({
    emailNotifications: true,
    jobAlerts: true,
    applicationUpdates: true,
  });

  const activeResumeFileName = profile.resume?.fileName ?? 'No resume uploaded';
  const activeResumeUploadedAt = profile.resume?.uploadedAt ?? 'Not uploaded';

  const applyToJob = (
    job: JobListing,
    options?: { resumeFileName?: string; message?: string }
  ): boolean => {
    if (appliedJobIds.includes(job.id) || !job.isOpen || !job.eligible) {
      return false;
    }

    const todayLabel = 'Dec 04, 2026';
    const submittedResumeCopy =
      options?.resumeFileName || profile.resume?.fileName || DASHBOARD_STUDENT.resumeFileName;

    if (options?.resumeFileName && options.resumeFileName !== profile.resume?.fileName) {
      uploadResume({
        fileName: options.resumeFileName,
        fileSizeBytes: profile.resume?.fileSizeBytes ?? 254000,
        fileSize: profile.resume?.fileSize ?? '248 KB',
        fileFormat: 'PDF',
        uploadedAt: todayLabel,
        headline:
          profile.resume?.headline ??
          `${profile.personal.trainingCourse} · ${profile.personal.batch}`,
        summary: profile.resume?.summary ?? profile.personal.careerObjective,
      });
    }

    setAppliedJobIds((prev) => [...prev, job.id]);

    const nextSeq = 1043 + appliedJobIds.length;
    const newApplication = buildApplicationFromJob(
      job,
      submittedResumeCopy,
      options?.message,
      nextSeq
    );

    setApplications((prev) => [newApplication, ...prev]);

    pushNotification({
      id: `NTF-APPLY-${job.id}-${Date.now()}`,
      title: 'Your application has been successfully submitted',
      message: `Your application for ${job.designation} at ${job.company} has been recorded.`,
      fullMessage: `Your application (${newApplication.id}) for ${job.designation} at ${job.company} (${job.location} · ${job.workMode}) was submitted successfully using ${submittedResumeCopy}. Track its status in My Applications.`,
      category: 'application',
      createdDate: todayLabel,
      createdTime: 'Just now',
      createdIso: new Date('2026-12-04T15:00:00Z').toISOString(),
      relativeTime: 'Just now',
      read: false,
      companyName: job.company,
      jobId: job.id,
      jobDesignation: job.designation,
      applicationId: newApplication.id,
      actionType: 'view-application',
      actionLabel: 'View Application',
      secondaryActionType: 'view-timeline',
      secondaryActionLabel: 'View Timeline',
    });

    return true;
  };

  const withdrawApplication = (applicationId: string, reason: string): boolean => {
    const target = applications.find((item) => item.id === applicationId);
    if (!target) return false;
    if (!canWithdrawApplication(target).allowed) return false;

    setApplications((prev) =>
      prev.map((item) =>
        item.id === applicationId ? withdrawApplicationRecord(item, reason) : item
      )
    );

    pushNotification({
      id: `NTF-WITHDRAW-${applicationId}-${Date.now()}`,
      title: 'Your application status has been updated',
      message: `Your application for ${target.designation} at ${target.company} is now marked as Withdrawn.`,
      fullMessage: `You withdrew your application (${target.id}) for ${target.designation} at ${target.company}. The withdrawal event has been recorded on your application timeline.`,
      category: 'application',
      createdDate: 'Dec 04, 2026',
      createdTime: 'Just now',
      createdIso: new Date('2026-12-04T15:05:00Z').toISOString(),
      relativeTime: 'Just now',
      read: false,
      companyName: target.company,
      jobDesignation: target.designation,
      applicationId: target.id,
      actionType: 'view-application',
      actionLabel: 'View Application',
      secondaryActionType: 'view-timeline',
      secondaryActionLabel: 'View Timeline',
    });

    return true;
  };

  const updatePreferences = (next: AccountPreferences) => {
    setPreferences(next);
  };

  const student = useMemo<DashboardStudent>(() => {
    const pendingLabels = completion.sections
      .filter((section) => section.status === 'pending')
      .map((section) => section.label);

    return {
      ...DASHBOARD_STUDENT,
      fullName: profile.personal.fullName,
      firstName: profile.personal.firstName || profile.personal.fullName.split(' ')[0] || 'Student',
      email: profile.personal.registeredEmail,
      mobile: profile.personal.primaryMobile,
      studentId: profile.personal.studentId,
      cohort: profile.personal.batch,
      program: profile.personal.trainingCourse,
      avatarUrl: profile.personal.avatarUrl,
      profileCompletion: completion.percentage,
      resumeFileName: activeResumeFileName,
      resumeUpdatedAt: profile.resume ? `Updated ${activeResumeUploadedAt}` : 'Not uploaded yet',
      missingProfileItems: pendingLabels,
    };
  }, [profile, completion, activeResumeFileName, activeResumeUploadedAt]);

  const fullProfile = useMemo<StudentFullProfile>(() => {
    const primaryEdu = profile.education[0];
    const techSkills = profile.skills
      .filter((s) => s.category !== 'Soft Skills')
      .map((s) => s.name);
    const softSkills = profile.skills
      .filter((s) => s.category === 'Soft Skills')
      .map((s) => s.name);

    return {
      ...STUDENT_FULL_PROFILE,
      profileCompletion: completion.percentage,
      personal: {
        ...STUDENT_FULL_PROFILE.personal,
        avatarUrl: profile.personal.avatarUrl,
        fullName: profile.personal.fullName,
        studentId: profile.personal.studentId,
        email: profile.personal.registeredEmail,
        mobile: profile.personal.primaryMobile,
        gender: profile.personal.gender,
        address: [profile.personal.addressLine, profile.personal.city, profile.personal.state]
          .filter(Boolean)
          .join(', '),
      },
      education: primaryEdu
        ? {
            qualification: `${primaryEdu.degreeName}${primaryEdu.specialization ? ` in ${primaryEdu.specialization}` : ''}`,
            college: primaryEdu.collegeName,
            university: primaryEdu.universityBoard,
            passingYear: primaryEdu.passingYear,
            score: primaryEdu.score,
          }
        : STUDENT_FULL_PROFILE.education,
      professional: {
        ...STUDENT_FULL_PROFILE.professional,
        technicalSkills: techSkills,
        softSkills,
        projects: profile.projects.map((p) => ({
          id: p.id,
          title: p.title,
          techStack: p.technologies.join(' · '),
          summary: p.description,
        })),
        certifications: profile.certifications.map((c) => ({
          id: c.id,
          title: c.name,
          issuer: c.issuingOrganization,
          year: c.issueDate.slice(0, 4),
        })),
      },
      resume: {
        ...STUDENT_FULL_PROFILE.resume,
        fileName: activeResumeFileName,
        uploadedAt: activeResumeUploadedAt,
        fileSize: profile.resume?.fileSize ?? '—',
        headline:
          profile.resume?.headline ??
          `${profile.personal.trainingCourse} · ${profile.personal.batch}`,
      },
    };
  }, [profile, completion.percentage, activeResumeFileName, activeResumeUploadedAt]);

  const recentApplications = useMemo<ApplicationRecord[]>(() => {
    return [...applications]
      .sort((a, b) => Date.parse(b.lastUpdatedTimestamp) - Date.parse(a.lastUpdatedTimestamp))
      .slice(0, 4)
      .map((app) => ({
        id: app.id,
        company: app.company,
        companyInitials: app.companyInitials,
        companyTint: app.companyTint,
        designation: app.designation,
        location: `${app.location} · ${app.workMode}`,
        appliedDate: app.appliedDate,
        lastUpdatedDate: app.lastUpdatedDate,
        status: app.status,
        stageNote: app.hrRemarks,
      }));
  }, [applications]);

  const stats = useMemo<StatMetric[]>(() => {
    const derived = computeApplicationStats(applications);
    const weeklyAdditions = appliedJobIds.length;
    return [
      {
        id: 'applications',
        label: 'Total Applications',
        value: derived.totalApplied,
        supportingText: `${3 + weeklyAdditions} submitted this week`,
        accent: 'indigo',
      },
      {
        id: 'review',
        label: 'Under Review',
        value: derived.underReview,
        supportingText: 'Awaiting recruiter update',
        accent: 'amber',
      },
      {
        id: 'interviews',
        label: 'Interviews Scheduled',
        value: derived.interviewsScheduled,
        supportingText:
          derived.interviewsScheduled > 0 ? 'Next round on Dec 05' : 'No rounds scheduled',
        accent: 'sky',
      },
      {
        id: 'offers',
        label: 'Offers Received',
        value: derived.offersReceived,
        supportingText: derived.offersReceived > 0 ? 'Offer review open' : 'No offers yet',
        accent: 'emerald',
      },
    ];
  }, [applications, appliedJobIds.length]);

  const value = useMemo<PortalContextValue>(
    () => ({
      student,
      fullProfile,
      stats,
      applications,
      recentApplications,
      appliedJobIds,
      preferences,
      applyToJob,
      withdrawApplication,
      updatePreferences,
    }),
    [student, fullProfile, stats, applications, recentApplications, appliedJobIds, preferences]
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return ctx;
}
