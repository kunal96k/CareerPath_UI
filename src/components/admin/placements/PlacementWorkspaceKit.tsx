import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { useAdminApplications } from '../../../context/AdminApplicationsContext';
import { useAdminCompanies } from '../../../context/AdminCompaniesContext';
import { useAdminInterviews } from '../../../context/AdminInterviewsContext';
import { useAdminJobs } from '../../../context/AdminJobsContext';
import { useAdminPlacements } from '../../../context/AdminPlacementsContext';
import { useAdminStudents } from '../../../context/AdminStudentsContext';
import {
  ACADEMIC_YEAR_OPTIONS,
  JOINING_STATUS_OPTIONS,
  PLACEMENT_EMPLOYMENT_TYPES,
  PLACEMENT_STATUS_OPTIONS,
  type AcademicYear,
  type AdminPlacementRecord,
  type JoiningStatus,
  type PlacementDocument,
  type PlacementEmploymentType,
  type PlacementStatus,
} from '../../../data/adminPlacementsMockData';
import {
  STUDENT_BATCHES,
  STUDENT_COURSES,
  type AdminStudentRecord,
} from '../../../data/adminStudentsMockData';
import {
  buildPlacementDownloadSummary,
  type PlacementDateFilter,
  type PlacementLookupMaps,
  type PlacementSortOption,
  type PlacementsFilterCriteria,
} from '../../../utils/adminPlacementsHelpers';
import { StudentQuickProfileModal } from '../applications/ApplicationSharedComponents';
import { ConfirmDialog, downloadTextFile } from '../students/StudentSharedComponents';
import {
  PlacementDetailsModal,
  type PlacementDetailsTab,
} from './PlacementDetailsModal';
import {
  CancelPlacementModal,
  PlacementDocumentPreviewModal,
  UpdateJoiningStatusModal,
} from './PlacementSharedComponents';

export function createDefaultPlacementFilters(
  sortBy: PlacementSortOption = 'date-newest'
): PlacementsFilterCriteria {
  return {
    search: '',
    academicYear: 'All',
    course: 'All',
    batch: 'All',
    companyId: 'All',
    employmentType: 'All',
    placementStatus: 'All',
    joiningStatus: 'All',
    dateRange: 'All',
    sortBy,
  };
}

export function hasActivePlacementFilters(
  filters: PlacementsFilterCriteria,
  defaultSort: PlacementSortOption = 'date-newest'
): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.academicYear !== 'All' ||
    filters.course !== 'All' ||
    filters.batch !== 'All' ||
    filters.companyId !== 'All' ||
    filters.employmentType !== 'All' ||
    filters.placementStatus !== 'All' ||
    filters.joiningStatus !== 'All' ||
    filters.dateRange !== 'All' ||
    filters.sortBy !== defaultSort
  );
}

export function PlacementFilterBar({
  filters,
  defaultSort = 'date-newest',
  onUpdate,
  onClear,
  companies,
  showEmploymentTypeFilter = false,
  showPlacementStatusFilter = false,
  showCtcSort = true,
  searchPlaceholder = 'Search by student name, student ID, company, or designation...',
  ariaLabel = 'Filter placements',
}: {
  filters: PlacementsFilterCriteria;
  defaultSort?: PlacementSortOption;
  onUpdate: <K extends keyof PlacementsFilterCriteria>(
    key: K,
    value: PlacementsFilterCriteria[K]
  ) => void;
  onClear: () => void;
  companies: Array<{ id: string; name: string }>;
  showEmploymentTypeFilter?: boolean;
  showPlacementStatusFilter?: boolean;
  showCtcSort?: boolean;
  searchPlaceholder?: string;
  ariaLabel?: string;
}) {
  const active = hasActivePlacementFilters(filters, defaultSort);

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
            aria-label="Search placements"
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
        <select
          aria-label="Filter by academic year"
          value={filters.academicYear}
          onChange={(e) =>
            onUpdate('academicYear', e.target.value as 'All' | AcademicYear)
          }
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Academic Years</option>
          {ACADEMIC_YEAR_OPTIONS.map((ay) => (
            <option key={ay} value={ay}>
              AY {ay}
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
          {STUDENT_COURSES.map((c) => (
            <option key={c} value={c}>
              {c}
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
          {STUDENT_BATCHES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by company"
          value={filters.companyId}
          onChange={(e) => onUpdate('companyId', e.target.value)}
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
          aria-label="Filter by placement date"
          value={filters.dateRange}
          onChange={(e) =>
            onUpdate('dateRange', e.target.value as PlacementDateFilter)
          }
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Placement Dates</option>
          <option value="This Month">Placed This Month</option>
          <option value="Last 90 Days">Last 90 Days</option>
          <option value="This Year">Calendar Year 2026</option>
        </select>

        {showEmploymentTypeFilter && (
          <select
            aria-label="Filter by employment type"
            value={filters.employmentType}
            onChange={(e) =>
              onUpdate(
                'employmentType',
                e.target.value as 'All' | PlacementEmploymentType
              )
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Employment Types</option>
            {PLACEMENT_EMPLOYMENT_TYPES.map((et) => (
              <option key={et} value={et}>
                {et}
              </option>
            ))}
          </select>
        )}

        {showPlacementStatusFilter && (
          <select
            aria-label="Filter by placement status"
            value={filters.placementStatus}
            onChange={(e) =>
              onUpdate(
                'placementStatus',
                e.target.value as 'All' | PlacementStatus
              )
            }
            className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
          >
            <option value="All">All Placement Statuses</option>
            {PLACEMENT_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Filter by joining status"
          value={filters.joiningStatus}
          onChange={(e) =>
            onUpdate('joiningStatus', e.target.value as 'All' | JoiningStatus)
          }
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="All">All Joining Statuses</option>
          {JOINING_STATUS_OPTIONS.map((js) => (
            <option key={js} value={js}>
              Joining: {js}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort placements"
          value={filters.sortBy}
          onChange={(e) =>
            onUpdate('sortBy', e.target.value as PlacementSortOption)
          }
          className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
        >
          <option value="date-newest">Newest Placement Date</option>
          <option value="date-oldest">Oldest Placement Date</option>
          {showCtcSort && <option value="ctc-highest">Highest Annual CTC</option>}
          {showCtcSort && <option value="ctc-lowest">Lowest Annual CTC</option>}
        </select>
      </div>
    </section>
  );
}

/**
 * Shared Placements workspace coordinator powering Placement Overview, Placed Students, and Placement Records.
 */
export function usePlacementWorkspace() {
  const navigate = useNavigate();
  const { students } = useAdminStudents();
  const { companies, getContactsByCompanyId } = useAdminCompanies();
  const { jobs } = useAdminJobs();
  const { applications } = useAdminApplications();
  const { interviews } = useAdminInterviews();
  const { placements, updateJoiningStatus, cancelPlacement, archivePlacement } =
    useAdminPlacements();

  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const [detailsState, setDetailsState] = useState<{
    placementId: string;
    tab: PlacementDetailsTab;
  } | null>(null);
  const [joiningTargetId, setJoiningTargetId] = useState<string | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [archiveTargetId, setArchiveTargetId] = useState<string | null>(null);
  const [docPreviewState, setDocPreviewState] = useState<{
    placementId: string;
    doc: PlacementDocument;
  } | null>(null);
  const [profileStudent, setProfileStudent] = useState<AdminStudentRecord | null>(null);

  const lookups: PlacementLookupMaps = useMemo(
    () => ({
      studentsById: new Map(students.map((s) => [s.id, s])),
      companiesById: new Map(companies.map((c) => [c.id, c])),
      jobsById: new Map(jobs.map((j) => [j.id, j])),
      applicationsById: new Map(applications.map((a) => [a.id, a])),
      interviewsById: new Map(interviews.map((i) => [i.id, i])),
    }),
    [students, companies, jobs, applications, interviews]
  );

  const detailsPlacement = useMemo(
    () =>
      detailsState ? placements.find((p) => p.id === detailsState.placementId) ?? null : null,
    [placements, detailsState]
  );
  const joiningPlacement = useMemo(
    () => (joiningTargetId ? placements.find((p) => p.id === joiningTargetId) ?? null : null),
    [placements, joiningTargetId]
  );
  const cancelPlacementRec = useMemo(
    () => (cancelTargetId ? placements.find((p) => p.id === cancelTargetId) ?? null : null),
    [placements, cancelTargetId]
  );
  const archivePlacementRec = useMemo(
    () => (archiveTargetId ? placements.find((p) => p.id === archiveTargetId) ?? null : null),
    [placements, archiveTargetId]
  );
  const docPreviewPlacement = useMemo(
    () =>
      docPreviewState
        ? placements.find((p) => p.id === docPreviewState.placementId) ?? null
        : null,
    [placements, docPreviewState]
  );

  const openDetails = (
    placement: AdminPlacementRecord,
    tab: PlacementDetailsTab = 'overview'
  ) => {
    setDetailsState({ placementId: placement.id, tab });
  };

  const openEditPlacement = (placement: AdminPlacementRecord) => {
    navigate(`/admin/placements/add?edit=${placement.id}`);
  };

  const openStudentProfile = (placement: AdminPlacementRecord) => {
    const stu = lookups.studentsById.get(placement.studentRecordId);
    if (stu) setProfileStudent(stu);
  };

  const openOfferLetter = (placement: AdminPlacementRecord) => {
    const offerDoc =
      placement.documents.find((d) => d.category === 'Offer Letter') ?? placement.documents[0];
    if (offerDoc) {
      setDocPreviewState({ placementId: placement.id, doc: offerDoc });
    } else {
      setToast({
        type: 'info',
        message: `No offer letter uploaded yet for ${placement.placementCode}. Use Edit Placement to upload one.`,
      });
    }
  };

  const handleDownloadRecord = (placement: AdminPlacementRecord) => {
    const text = buildPlacementDownloadSummary(placement, lookups);
    downloadTextFile(`${placement.placementCode}-summary.txt`, text, 'text/plain;charset=utf-8');
    setToast({
      type: 'success',
      message: `Downloaded placement record summary "${placement.placementCode}-summary.txt".`,
    });
  };

  const modals = (
    <>
      <PlacementDetailsModal
        placement={detailsPlacement}
        student={
          detailsPlacement
            ? lookups.studentsById.get(detailsPlacement.studentRecordId)
            : undefined
        }
        company={
          detailsPlacement ? lookups.companiesById.get(detailsPlacement.companyId) : undefined
        }
        primaryContactName={
          detailsPlacement
            ? (() => {
                const list = getContactsByCompanyId(detailsPlacement.companyId);
                const primary =
                  list.find((c) => c.contactType === 'Primary Recruiter') ?? list[0];
                return primary ? `${primary.fullName} (${primary.designation})` : undefined;
              })()
            : undefined
        }
        application={
          detailsPlacement?.applicationId
            ? lookups.applicationsById.get(detailsPlacement.applicationId)
            : undefined
        }
        isOpen={Boolean(detailsPlacement)}
        initialTab={detailsState?.tab ?? 'overview'}
        onClose={() => setDetailsState(null)}
        onViewStudentProfile={(stu) => setProfileStudent(stu)}
        onViewCompany={() => navigate('/admin/companies')}
        onEditPlacement={openEditPlacement}
        onUpdateJoiningStatus={(item) => setJoiningTargetId(item.id)}
        onDownloadRecord={handleDownloadRecord}
        onPreviewDocument={(item, doc) =>
          setDocPreviewState({ placementId: item.id, doc })
        }
      />

      <UpdateJoiningStatusModal
        placement={joiningPlacement}
        studentName={
          joiningPlacement
            ? lookups.studentsById.get(joiningPlacement.studentRecordId)?.fullName ?? 'Student'
            : ''
        }
        companyName={
          joiningPlacement
            ? lookups.companiesById.get(joiningPlacement.companyId)?.name ?? 'Company'
            : ''
        }
        onClose={() => setJoiningTargetId(null)}
        onConfirm={(status, actualDate, note) => {
          if (!joiningPlacement) return;
          const stu = lookups.studentsById.get(joiningPlacement.studentRecordId);
          updateJoiningStatus(joiningPlacement.id, status, actualDate, note);
          setToast({
            type: 'success',
            message: `Joining status for ${stu?.fullName ?? 'Student'} (${joiningPlacement.placementCode}) updated to ${status}.`,
          });
          setJoiningTargetId(null);
        }}
      />

      <CancelPlacementModal
        placement={cancelPlacementRec}
        studentName={
          cancelPlacementRec
            ? lookups.studentsById.get(cancelPlacementRec.studentRecordId)?.fullName ?? 'Student'
            : ''
        }
        companyName={
          cancelPlacementRec
            ? lookups.companiesById.get(cancelPlacementRec.companyId)?.name ?? 'Company'
            : ''
        }
        onClose={() => setCancelTargetId(null)}
        onConfirmCancel={(reason) => {
          if (!cancelPlacementRec) return;
          const stu = lookups.studentsById.get(cancelPlacementRec.studentRecordId);
          cancelPlacement(cancelPlacementRec.id, reason);
          setToast({
            type: 'info',
            message: `Marked ${cancelPlacementRec.placementCode} (${stu?.fullName ?? 'Student'}) as Placement Cancelled. Preserved in Placement Records.`,
          });
          setCancelTargetId(null);
        }}
      />

      <PlacementDocumentPreviewModal
        document={docPreviewState?.doc ?? null}
        placement={docPreviewPlacement}
        studentName={
          docPreviewPlacement
            ? lookups.studentsById.get(docPreviewPlacement.studentRecordId)?.fullName ??
              'Student'
            : ''
        }
        companyName={
          docPreviewPlacement
            ? lookups.companiesById.get(docPreviewPlacement.companyId)?.name ?? 'Company'
            : ''
        }
        onClose={() => setDocPreviewState(null)}
        onDownloaded={(fileName) =>
          setToast({
            type: 'success',
            message: `Downloaded verified placement document "${fileName}".`,
          })
        }
      />

      <ConfirmDialog
        isOpen={Boolean(archivePlacementRec)}
        onClose={() => setArchiveTargetId(null)}
        onConfirm={() => {
          if (!archivePlacementRec) return;
          archivePlacement(archivePlacementRec.id);
          setToast({
            type: 'info',
            message: `Archived placement record ${archivePlacementRec.placementCode} for historical retention.`,
          });
          setArchiveTargetId(null);
        }}
        title="Archive Placement Record?"
        description={
          archivePlacementRec
            ? `Move ${archivePlacementRec.placementCode} (${lookups.studentsById.get(archivePlacementRec.studentRecordId)?.fullName ?? 'Student'}) into the archived historical repository? No placement data will be deleted.`
            : ''
        }
        confirmLabel="Archive Record"
        tone="primary"
      />

      <StudentQuickProfileModal
        student={profileStudent}
        onClose={() => setProfileStudent(null)}
        onOpenFullProfiles={() => navigate('/admin/students/profiles')}
      />
    </>
  );

  return {
    placements,
    students,
    companies,
    jobs,
    applications,
    lookups,
    toast,
    setToast,
    openDetails,
    openEditPlacement,
    openStudentProfile,
    openOfferLetter,
    openUpdateJoining: (item: AdminPlacementRecord) => setJoiningTargetId(item.id),
    openCancelPlacement: (item: AdminPlacementRecord) => setCancelTargetId(item.id),
    openArchivePlacement: (item: AdminPlacementRecord) => setArchiveTargetId(item.id),
    handleDownloadRecord,
    modals,
  };
}
