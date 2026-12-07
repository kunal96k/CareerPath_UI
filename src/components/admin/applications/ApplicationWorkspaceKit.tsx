import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { useAdminApplications } from '../../../context/AdminApplicationsContext';
import { useAdminCompanies } from '../../../context/AdminCompaniesContext';
import { useAdminJobs } from '../../../context/AdminJobsContext';
import { useAdminStudents } from '../../../context/AdminStudentsContext';
import type {
  AdminApplicationStatus,
  AdminManagedApplication,
  ApplicationEligibilityStatus,
  OfferResponseStatus,
} from '../../../data/adminApplicationsMockData';
import type { AdminJobRecord } from '../../../data/adminJobsMockData';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import { JOB_BATCH_OPTIONS, JOB_COURSE_OPTIONS } from '../../../data/adminJobsMockData';
import {
  buildSubmittedResumeDownloadText,
  type ApplicationDateFilter,
  type ApplicationLookupMaps,
  type ApplicationSortOption,
  type ApplicationsFilterCriteria,
} from '../../../utils/adminApplicationsHelpers';
import { AdminJobDetailsModal } from '../jobs/AdminJobDetailsModal';
import { StudentJobPreviewModal } from '../jobs/StudentJobPreviewModal';
import {
  ConfirmDialog,
  downloadTextFile,
  type StatStripItem,
} from '../students/StudentSharedComponents';
import {
  ApplicationDetailsModal,
  type ApplicationDetailsTab,
} from './ApplicationDetailsModal';
import {
  AddInternalRemarkModal,
  IssueOfferModal,
  RejectApplicationModal,
  ScheduleInterviewShortcutModal,
  StudentQuickProfileModal,
  SubmittedResumeModal,
} from './ApplicationSharedComponents';

const STAT_TONE_CLASSES: Record<StatStripItem['tone'], string> = {
  blue: 'bg-blue-50 text-[#2563EB]',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
  indigo: 'bg-indigo-50 text-indigo-700',
  slate: 'bg-slate-100 text-slate-700',
};

/**
 * Responsive summary statistics strip supporting 3, 4, or 6 cards while matching StudentStatsStrip styling.
 */
export function ApplicationsStatGrid({
  items,
  columns = 3,
  ariaLabel,
}: {
  items: StatStripItem[];
  columns?: 3 | 4 | 6;
  ariaLabel: string;
}) {
  const gridClass =
    columns === 6
      ? 'grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5'
      : columns === 4
        ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4'
        : 'grid-cols-1 sm:grid-cols-3 gap-4';

  const compact = columns === 6;

  return (
    <section aria-label={ariaLabel} className={`grid ${gridClass}`}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <article
            key={item.id}
            className={`rounded-2xl border border-slate-200/90 bg-white ${
              compact ? 'p-4' : 'p-4 sm:p-5'
            } shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-2.5`}
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 truncate">{item.label}</p>
                <p
                  className={`mt-1.5 font-mono ${
                    compact ? 'text-xl' : 'text-2xl'
                  } font-bold text-slate-900 tabular-nums leading-none`}
                >
                  {item.value.toLocaleString()}
                </p>
              </div>
              <span
                className={`inline-flex ${
                  compact ? 'h-9 w-9' : 'h-10 w-10'
                } shrink-0 items-center justify-center rounded-xl ${STAT_TONE_CLASSES[item.tone]}`}
                aria-hidden="true"
              >
                <Icon className={compact ? 'h-4.5 w-4.5' : 'h-5 w-5'} />
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">{item.caption}</p>
          </article>
        );
      })}
    </section>
  );
}

export function createDefaultApplicationFilters(): ApplicationsFilterCriteria {
  return {
    search: '',
    status: 'All',
    companyId: 'All',
    jobId: 'All',
    course: 'All',
    batch: 'All',
    dateRange: 'All',
    eligibility: 'All',
    offerResponse: 'All',
    sortBy: 'newest',
  };
}

export function hasActiveApplicationFilters(filters: ApplicationsFilterCriteria): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.companyId !== 'All' ||
    filters.jobId !== 'All' ||
    filters.course !== 'All' ||
    filters.batch !== 'All' ||
    filters.dateRange !== 'All' ||
    filters.eligibility !== 'All' ||
    (filters.offerResponse !== undefined && filters.offerResponse !== 'All') ||
    filters.sortBy !== 'newest'
  );
}

const ALL_STATUS_FILTER_OPTIONS: AdminApplicationStatus[] = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Selected',
  'Offered',
  'Rejected',
  'Withdrawn',
];

export function ApplicationFilterBar({
  filters,
  onUpdate,
  onClear,
  companies,
  jobs,
  searchPlaceholder = 'Search by student name, student ID, job title, or company...',
  showStatusFilter = false,
  showEligibilityFilter = false,
  showOfferResponseFilter = false,
  ariaLabel = 'Filter applications',
}: {
  filters: ApplicationsFilterCriteria;
  onUpdate: <K extends keyof ApplicationsFilterCriteria>(
    key: K,
    value: ApplicationsFilterCriteria[K]
  ) => void;
  onClear: () => void;
  companies: Array<{ id: string; name: string }>;
  jobs: Array<{ id: string; title: string; companyId: string }>;
  searchPlaceholder?: string;
  showStatusFilter?: boolean;
  showEligibilityFilter?: boolean;
  showOfferResponseFilter?: boolean;
  ariaLabel?: string;
}) {
  const active = hasActiveApplicationFilters(filters);
  const visibleJobs = useMemo(
    () =>
      filters.companyId === 'All'
        ? jobs
        : jobs.filter((j) => j.companyId === filters.companyId),
    [jobs, filters.companyId]
  );

  return (
    <section
      aria-label={ariaLabel}
      className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5"
    >
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search applications"
            value={filters.search}
            onChange={(e) => onUpdate('search', e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>

        {active && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Clear Filters</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-4 gap-2.5">
        {showStatusFilter && (
          <select
            aria-label="Filter by application status"
            value={filters.status}
            onChange={(e) =>
              onUpdate('status', e.target.value as 'All' | AdminApplicationStatus)
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            {ALL_STATUS_FILTER_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        )}

        {showOfferResponseFilter && (
          <select
            aria-label="Filter by offer response status"
            value={filters.offerResponse ?? 'All'}
            onChange={(e) =>
              onUpdate('offerResponse', e.target.value as 'All' | OfferResponseStatus)
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Offer Responses</option>
            <option value="Accepted">Offer Accepted</option>
            <option value="Pending">Pending Response</option>
            <option value="Declined">Offer Declined</option>
          </select>
        )}

        <select
          aria-label="Filter by company"
          value={filters.companyId}
          onChange={(e) => {
            onUpdate('companyId', e.target.value);
            if (e.target.value !== 'All') {
              onUpdate('jobId', 'All');
            }
          }}
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by job"
          value={filters.jobId}
          onChange={(e) => onUpdate('jobId', e.target.value)}
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Jobs</option>
          {visibleJobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by course"
          value={filters.course}
          onChange={(e) => onUpdate('course', e.target.value)}
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Courses</option>
          {JOB_COURSE_OPTIONS.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by batch"
          value={filters.batch}
          onChange={(e) => onUpdate('batch', e.target.value)}
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Batches</option>
          {JOB_BATCH_OPTIONS.map((batch) => (
            <option key={batch} value={batch}>
              {batch}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by application date range"
          value={filters.dateRange}
          onChange={(e) =>
            onUpdate('dateRange', e.target.value as ApplicationDateFilter)
          }
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Dates</option>
          <option value="Today">Applied Today</option>
          <option value="Last 7 Days">Last 7 Days</option>
          <option value="Last 30 Days">Last 30 Days</option>
        </select>

        {showEligibilityFilter && (
          <select
            aria-label="Filter by eligibility status"
            value={filters.eligibility}
            onChange={(e) =>
              onUpdate('eligibility', e.target.value as 'All' | ApplicationEligibilityStatus)
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Eligibility</option>
            <option value="Eligible">Eligible</option>
            <option value="Needs Verification">Needs Verification</option>
            <option value="Not Eligible">Not Eligible</option>
          </select>
        )}

        <select
          aria-label="Sort applications"
          value={filters.sortBy}
          onChange={(e) =>
            onUpdate('sortBy', e.target.value as ApplicationSortOption)
          }
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="newest">Newest Applications</option>
          <option value="oldest">Oldest Applications</option>
          <option value="student-asc">Student Name (A–Z)</option>
          <option value="student-desc">Student Name (Z–A)</option>
        </select>
      </div>
    </section>
  );
}

interface PendingStatusTransition {
  application: AdminManagedApplication;
  nextStatus: 'Under Review' | 'Shortlisted' | 'Selected';
}

/**
 * Shared Applications workspace hook:
 * - Builds cross-module lookup maps (Students, Jobs, Companies)
 * - Coordinates all shared modals (Application Details, Submitted Resume, Quick Student Profile,
 *   Job Details, Reject, Issue Offer, Internal Remark, Schedule Interview Shortcut, Status Confirm)
 * - Enforces lifecycle validation, audit logging, and student notification publishing via context.
 */
export function useApplicationWorkspace() {
  const navigate = useNavigate();
  const { students } = useAdminStudents();
  const { companies } = useAdminCompanies();
  const { jobs } = useAdminJobs();
  const {
    applications,
    updateApplicationStatus,
    issueOffer,
    updateOfferResponse,
    uploadOfferLetter,
    addInternalNote,
    markReviewSubStatus,
  } = useAdminApplications();

  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const [detailsState, setDetailsState] = useState<{
    applicationId: string;
    tab: ApplicationDetailsTab;
  } | null>(null);
  const [resumeAppId, setResumeAppId] = useState<string | null>(null);
  const [profileStudent, setProfileStudent] = useState<AdminStudentRecord | null>(null);
  const [viewJob, setViewJob] = useState<AdminJobRecord | null>(null);
  const [previewStudentJob, setPreviewStudentJob] = useState<AdminJobRecord | null>(null);
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [offerTargetId, setOfferTargetId] = useState<string | null>(null);
  const [remarkTargetId, setRemarkTargetId] = useState<string | null>(null);
  const [interviewTargetId, setInterviewTargetId] = useState<string | null>(null);
  const [pendingTransition, setPendingTransition] = useState<PendingStatusTransition | null>(null);

  const lookups: ApplicationLookupMaps = useMemo(
    () => ({
      studentsById: new Map(students.map((s) => [s.id, s])),
      jobsById: new Map(jobs.map((j) => [j.id, j])),
      companiesById: new Map(companies.map((c) => [c.id, c])),
    }),
    [students, jobs, companies]
  );

  const resolveLabels = (app: AdminManagedApplication) => ({
    student: lookups.studentsById.get(app.studentRecordId),
    job: lookups.jobsById.get(app.jobId),
    company: lookups.companiesById.get(app.companyId),
  });

  const detailsApp = useMemo(
    () => (detailsState ? applications.find((a) => a.id === detailsState.applicationId) ?? null : null),
    [applications, detailsState]
  );
  const resumeApp = useMemo(
    () => (resumeAppId ? applications.find((a) => a.id === resumeAppId) ?? null : null),
    [applications, resumeAppId]
  );
  const rejectApp = useMemo(
    () => (rejectTargetId ? applications.find((a) => a.id === rejectTargetId) ?? null : null),
    [applications, rejectTargetId]
  );
  const offerApp = useMemo(
    () => (offerTargetId ? applications.find((a) => a.id === offerTargetId) ?? null : null),
    [applications, offerTargetId]
  );
  const remarkApp = useMemo(
    () => (remarkTargetId ? applications.find((a) => a.id === remarkTargetId) ?? null : null),
    [applications, remarkTargetId]
  );
  const interviewApp = useMemo(
    () => (interviewTargetId ? applications.find((a) => a.id === interviewTargetId) ?? null : null),
    [applications, interviewTargetId]
  );

  const openDetails = (app: AdminManagedApplication, tab: ApplicationDetailsTab = 'overview') => {
    setDetailsState({ applicationId: app.id, tab });
  };

  const openResume = (app: AdminManagedApplication) => {
    setResumeAppId(app.id);
  };

  const openProfileForApp = (app: AdminManagedApplication) => {
    const stu = lookups.studentsById.get(app.studentRecordId);
    if (stu) setProfileStudent(stu);
  };

  const handleDownloadSubmittedResume = (app: AdminManagedApplication) => {
    const { student, job, company } = resolveLabels(app);
    downloadTextFile(
      app.submittedResume.fileName,
      buildSubmittedResumeDownloadText(app, student, job, company),
      'application/octet-stream'
    );
    setToast({
      type: 'info',
      message: `Downloaded submitted resume snapshot "${app.submittedResume.fileName}".`,
    });
  };

  const requestStatusChange = (
    application: AdminManagedApplication,
    nextStatus: 'Under Review' | 'Shortlisted' | 'Selected'
  ) => {
    setPendingTransition({ application, nextStatus });
  };

  const handleConfirmStatusTransition = () => {
    if (!pendingTransition) return;
    const { application, nextStatus } = pendingTransition;
    const { student, job, company } = resolveLabels(application);

    const res = updateApplicationStatus(application.id, nextStatus, {
      companyName: company?.name,
      jobTitle: job?.title,
      studentName: student?.fullName,
      reason:
        nextStatus === 'Under Review'
          ? 'Application picked up for profile and submitted resume screening.'
          : nextStatus === 'Shortlisted'
            ? 'Candidate cleared resume and eligibility screening; shortlisted for interviews.'
            : 'Candidate cleared final evaluation rounds and selected by hiring partner.',
    });

    if (res.ok) {
      setToast({
        type: 'success',
        message: `${student?.fullName ?? 'Candidate'} (${application.applicationCode}) moved to ${nextStatus}. History logged & student notified.`,
      });
    } else {
      setToast({
        type: 'error',
        message: res.error ?? 'Unable to update application status.',
      });
    }
    setPendingTransition(null);
  };

  const handleUpdateOfferResponse = (
    applicationId: string,
    responseStatus: OfferResponseStatus
  ) => {
    const app = applications.find((a) => a.id === applicationId);
    const stu = app ? lookups.studentsById.get(app.studentRecordId) : undefined;
    updateOfferResponse(applicationId, responseStatus);
    setToast({
      type: 'success',
      message: `Offer response for ${stu?.fullName ?? 'student'} updated to ${responseStatus}. Application status stays Offered (Placement tracked separately).`,
    });
  };

  const modals = (
    <>
      <ApplicationDetailsModal
        application={detailsApp}
        student={detailsApp ? lookups.studentsById.get(detailsApp.studentRecordId) : undefined}
        job={detailsApp ? lookups.jobsById.get(detailsApp.jobId) : undefined}
        company={detailsApp ? lookups.companiesById.get(detailsApp.companyId) : undefined}
        isOpen={Boolean(detailsApp)}
        initialTab={detailsState?.tab ?? 'overview'}
        onClose={() => setDetailsState(null)}
        onViewStudentProfile={(stu) => setProfileStudent(stu)}
        onViewJob={(job) => setViewJob(job)}
        onPreviewResume={(app) => setResumeAppId(app.id)}
        onMoveToUnderReview={(app) => requestStatusChange(app, 'Under Review')}
        onShortlist={(app) => requestStatusChange(app, 'Shortlisted')}
        onMarkSelected={(app) => requestStatusChange(app, 'Selected')}
        onMarkOffered={(app) => setOfferTargetId(app.id)}
        onReject={(app) => setRejectTargetId(app.id)}
        onAddInternalNote={(id, text) => {
          addInternalNote(id, text);
          setToast({ type: 'success', message: 'Internal coordinator remark saved.' });
        }}
        onUpdateOfferResponse={handleUpdateOfferResponse}
        onUploadOfferLetter={(id, fileName) => {
          uploadOfferLetter(id, fileName);
          setToast({
            type: 'success',
            message: `Attached offer letter "${fileName}".`,
          });
        }}
      />

      <SubmittedResumeModal
        application={resumeApp}
        student={resumeApp ? lookups.studentsById.get(resumeApp.studentRecordId) : undefined}
        job={resumeApp ? lookups.jobsById.get(resumeApp.jobId) : undefined}
        company={resumeApp ? lookups.companiesById.get(resumeApp.companyId) : undefined}
        onClose={() => setResumeAppId(null)}
        onDownloaded={(fileName) =>
          setToast({
            type: 'info',
            message: `Downloaded submitted resume snapshot "${fileName}".`,
          })
        }
      />

      <StudentQuickProfileModal
        student={profileStudent}
        onClose={() => setProfileStudent(null)}
        onOpenFullProfiles={() => navigate('/admin/students/profiles')}
      />

      <AdminJobDetailsModal
        job={viewJob}
        company={viewJob ? lookups.companiesById.get(viewJob.companyId) : undefined}
        isOpen={Boolean(viewJob)}
        onClose={() => setViewJob(null)}
        onEdit={(job) => navigate(`/admin/jobs/create?edit=${job.id}`)}
        onPreviewStudentView={(job) => {
          setViewJob(null);
          setPreviewStudentJob(job);
        }}
      />

      <StudentJobPreviewModal
        job={previewStudentJob}
        company={
          previewStudentJob ? lookups.companiesById.get(previewStudentJob.companyId) : undefined
        }
        isOpen={Boolean(previewStudentJob)}
        onClose={() => setPreviewStudentJob(null)}
      />

      <RejectApplicationModal
        isOpen={Boolean(rejectApp)}
        studentName={
          rejectApp ? lookups.studentsById.get(rejectApp.studentRecordId)?.fullName ?? 'Student' : ''
        }
        jobTitle={rejectApp ? lookups.jobsById.get(rejectApp.jobId)?.title ?? 'Job Role' : ''}
        onClose={() => setRejectTargetId(null)}
        onConfirmReject={({ category, reason, internalRemark }) => {
          if (!rejectApp) return;
          const { student, job, company } = resolveLabels(rejectApp);
          const res = updateApplicationStatus(rejectApp.id, 'Rejected', {
            rejectionCategory: category,
            reason,
            internalRemark,
            companyName: company?.name,
            jobTitle: job?.title,
            studentName: student?.fullName,
          });
          if (res.ok) {
            setToast({
              type: 'info',
              message: `Application ${rejectApp.applicationCode} (${student?.fullName ?? 'Candidate'}) marked as Rejected (${category}).`,
            });
          } else {
            setToast({
              type: 'error',
              message: res.error ?? 'Could not reject application.',
            });
          }
          setRejectTargetId(null);
        }}
      />

      <IssueOfferModal
        isOpen={Boolean(offerApp)}
        studentName={
          offerApp ? lookups.studentsById.get(offerApp.studentRecordId)?.fullName ?? 'Student' : ''
        }
        defaultDesignation={
          offerApp ? lookups.jobsById.get(offerApp.jobId)?.title ?? '' : ''
        }
        defaultCtc={
          offerApp ? lookups.jobsById.get(offerApp.jobId)?.salaryMax ? `${lookups.jobsById.get(offerApp.jobId)!.salaryMax} LPA` : '' : ''
        }
        onClose={() => setOfferTargetId(null)}
        onConfirmOffer={(payload) => {
          if (!offerApp) return;
          const { student, job, company } = resolveLabels(offerApp);
          const res = issueOffer(offerApp.id, {
            ...payload,
            companyName: company?.name,
            jobTitle: job?.title,
            studentName: student?.fullName,
          });
          if (res.ok) {
            setToast({
              type: 'success',
              message: `Offer issued to ${student?.fullName ?? 'Candidate'} (${payload.offeredCtc}). Application moved to Offered.`,
            });
          } else {
            setToast({
              type: 'error',
              message: res.error ?? 'Unable to issue offer.',
            });
          }
          setOfferTargetId(null);
        }}
      />

      <AddInternalRemarkModal
        isOpen={Boolean(remarkApp)}
        studentName={
          remarkApp ? lookups.studentsById.get(remarkApp.studentRecordId)?.fullName ?? 'Student' : ''
        }
        applicationCode={remarkApp?.applicationCode ?? ''}
        onClose={() => setRemarkTargetId(null)}
        onSaveRemark={(text) => {
          if (!remarkApp) return;
          addInternalNote(remarkApp.id, text);
          setToast({
            type: 'success',
            message: `Internal remark recorded for ${remarkApp.applicationCode}.`,
          });
        }}
      />

      <ScheduleInterviewShortcutModal
        isOpen={Boolean(interviewApp)}
        studentName={
          interviewApp
            ? lookups.studentsById.get(interviewApp.studentRecordId)?.fullName ?? 'Student'
            : ''
        }
        companyName={
          interviewApp ? lookups.companiesById.get(interviewApp.companyId)?.name ?? 'Company' : ''
        }
        jobTitle={interviewApp ? lookups.jobsById.get(interviewApp.jobId)?.title ?? 'Role' : ''}
        onClose={() => setInterviewTargetId(null)}
        onScheduled={(summary) => {
          if (!interviewApp) return;
          addInternalNote(interviewApp.id, summary);
          setToast({
            type: 'success',
            message: summary,
          });
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(pendingTransition)}
        onClose={() => setPendingTransition(null)}
        onConfirm={handleConfirmStatusTransition}
        title={
          pendingTransition
            ? `Move Application to ${pendingTransition.nextStatus}?`
            : 'Update Application Status'
        }
        description={
          pendingTransition
            ? `Move ${
                lookups.studentsById.get(pendingTransition.application.studentRecordId)?.fullName ??
                'this candidate'
              } (${pendingTransition.application.applicationCode}) from "${
                pendingTransition.application.status
              }" to "${pendingTransition.nextStatus}"? This records an audit timeline entry and notifies the student.`
            : ''
        }
        confirmLabel={
          pendingTransition ? `Confirm ${pendingTransition.nextStatus}` : 'Confirm'
        }
        tone="primary"
      />
    </>
  );

  return {
    applications,
    students,
    companies,
    jobs,
    lookups,
    toast,
    setToast,
    openDetails,
    openResume,
    openProfileForApp,
    openReject: (app: AdminManagedApplication) => setRejectTargetId(app.id),
    openOffer: (app: AdminManagedApplication) => setOfferTargetId(app.id),
    openRemark: (app: AdminManagedApplication) => setRemarkTargetId(app.id),
    openInterviewShortcut: (app: AdminManagedApplication) => setInterviewTargetId(app.id),
    requestStatusChange,
    handleDownloadSubmittedResume,
    handleUpdateOfferResponse,
    markReviewSubStatus,
    modals,
  };
}
