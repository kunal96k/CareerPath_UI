import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApplyJobModal } from '../components/jobs/ApplyJobModal';
import { JobCard } from '../components/jobs/JobCard';
import { JobDetailsModal } from '../components/jobs/JobDetailsModal';
import { JobEmptyState, JobSkeletonList } from '../components/jobs/JobEmptyState';
import { JobFilters } from '../components/jobs/JobFilters';
import { JobsHeader } from '../components/jobs/JobsHeader';
import { StudentLayout } from '../components/layout/StudentLayout';
import { usePortal } from '../context/PortalContext';
import { useNotification } from '../hooks/useNotification';
import {
  JOBS_CATALOG,
  type JobListing,
  type JobSortOption,
} from '../data/jobsMockData';
import {
  countActiveFilters,
  countNewJobs,
  filterAndSortJobs,
  INITIAL_JOB_FILTERS,
  type JobFilterState,
} from '../utils/jobsFilter';

export function Jobs() {
  const navigate = useNavigate();
  const notify = useNotification();
  const { student, appliedJobIds, applyToJob } = usePortal();

  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<JobFilterState>(INITIAL_JOB_FILTERS);
  const [sortBy, setSortBy] = useState<JobSortOption>('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);

  const [detailsJob, setDetailsJob] = useState<JobListing | null>(null);
  const [applyingJob, setApplyingJob] = useState<JobListing | null>(null);

  const activeFilterCount = countActiveFilters(filters);
  const newJobsCount = useMemo(() => countNewJobs(JOBS_CATALOG), []);

  const filteredJobs = useMemo(
    () => filterAndSortJobs(JOBS_CATALOG, searchQuery, filters, sortBy),
    [searchQuery, filters, sortBy]
  );

  const handleApplyFilters = (next: JobFilterState) => {
    setIsFiltering(true);
    setFilters(next);
    window.setTimeout(() => setIsFiltering(false), 180);
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_JOB_FILTERS);
  };

  const handleResetAll = () => {
    setSearchQuery('');
    setFilters(INITIAL_JOB_FILTERS);
  };

  const handleOpenApplyFromDetails = (job: JobListing) => {
    setDetailsJob(null);
    setApplyingJob(job);
  };

  return (
    <StudentLayout pageTitle="Jobs" breadcrumbLabel="Explore Opportunities">
      <div className="space-y-5 sm:space-y-6">
        <JobsHeader
          totalCount={JOBS_CATALOG.length}
          filteredCount={filteredJobs.length}
          newCount={newJobsCount}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchClear={() => setSearchQuery('')}
          activeFilterCount={activeFilterCount}
          onOpenMobileFilters={() => setMobileFiltersOpen(true)}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Desktop Left Filter Panel + Mobile Bottom Sheet */}
          <div className="lg:col-span-4 xl:col-span-3">
            <JobFilters
              appliedFilters={filters}
              onApplyFilters={handleApplyFilters}
              onClearAll={handleClearFilters}
              mobileOpen={mobileFiltersOpen}
              onCloseMobile={() => setMobileFiltersOpen(false)}
            />
          </div>

          {/* Job Listings Column */}
          <div className="lg:col-span-8 xl:col-span-9 min-w-0">
            {isFiltering ? (
              <JobSkeletonList />
            ) : JOBS_CATALOG.length === 0 ? (
              <JobEmptyState mode="no-jobs" onReset={handleResetAll} />
            ) : filteredJobs.length === 0 ? (
              <JobEmptyState
                mode={searchQuery.trim() ? 'no-search' : 'no-filters'}
                searchQuery={searchQuery.trim()}
                onReset={searchQuery.trim() ? () => setSearchQuery('') : handleClearFilters}
              />
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {filteredJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isApplied={appliedJobIds.includes(job.id)}
                    onViewDetails={setDetailsJob}
                    onApply={setApplyingJob}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Job Details Modal */}
      <JobDetailsModal
        job={detailsJob}
        isApplied={detailsJob ? appliedJobIds.includes(detailsJob.id) : false}
        onClose={() => setDetailsJob(null)}
        onApplyClick={handleOpenApplyFromDetails}
      />

      {/* Apply for Job Confirmation Modal */}
      <ApplyJobModal
        job={applyingJob}
        student={student}
        onClose={() => setApplyingJob(null)}
        onConfirmApplication={(job, payload) => {
          const ok = applyToJob(job, payload);
          if (ok) {
            notify.success({
              title: 'Application Submitted',
              message: `Your application for ${job.designation} at ${job.company} has been submitted.`,
              action: {
                label: 'Track Status',
                onClick: () => navigate('/applications'),
              },
            });
          } else {
            notify.warning({
              title: 'Already Applied',
              message: `You have already applied for ${job.designation} at ${job.company}.`,
            });
          }
          return ok;
        }}
      />
    </StudentLayout>
  );
}
