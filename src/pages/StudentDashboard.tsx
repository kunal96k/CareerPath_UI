import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApplicationSummaryModal } from '../components/dashboard/ApplicationSummaryModal';
import { DashboardStats } from '../components/dashboard/DashboardStats';
import { PlacementAnnouncement } from '../components/dashboard/PlacementAnnouncement';
import { ProfileCompletionCard } from '../components/dashboard/ProfileCompletionCard';
import { QuickProfileModal } from '../components/dashboard/QuickProfileModal';
import { RecentApplications } from '../components/dashboard/RecentApplications';
import { RecommendedJobs } from '../components/dashboard/RecommendedJobs';
import { UpcomingInterviews } from '../components/dashboard/UpcomingInterviews';
import { WelcomeSection } from '../components/dashboard/WelcomeSection';
import { StudentLayout } from '../components/layout/StudentLayout';
import { usePortal } from '../context/PortalContext';
import {
  PLACEMENT_ANNOUNCEMENT,
  RECOMMENDED_JOBS,
  UPCOMING_INTERVIEWS,
  type ApplicationRecord,
} from '../data/dashboardMockData';

export function StudentDashboard() {
  const navigate = useNavigate();
  const { student, stats, recentApplications } = usePortal();

  const [quickProfileOpen, setQuickProfileOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] =
    useState<ApplicationRecord | null>(null);

  return (
    <StudentLayout pageTitle="Dashboard" breadcrumbLabel="Student Portal">
      <div className="space-y-5 sm:space-y-6">
        <WelcomeSection
          student={student}
          onOpenQuickProfile={() => setQuickProfileOpen(true)}
        />

        <ProfileCompletionCard
          student={student}
          onCompleteProfile={() => navigate('/profile')}
        />

        <DashboardStats stats={stats} />

        {/* Organized Responsive Workspace Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Primary Column: Recent Activity & Recommended Opportunities */}
          <div className="xl:col-span-8 space-y-5 sm:space-y-6 min-w-0">
            <RecentApplications
              applications={recentApplications}
              onSelectApplication={setSelectedApplication}
              onViewAll={() => navigate('/applications')}
            />

            <RecommendedJobs
              jobs={RECOMMENDED_JOBS}
              onViewAllJobs={() => navigate('/jobs')}
              onSelectJob={() => navigate('/jobs')}
            />
          </div>

          {/* Secondary Column: Upcoming Interviews & Placement Announcement */}
          <div className="xl:col-span-4 space-y-5 sm:space-y-6 min-w-0">
            <UpcomingInterviews interviews={UPCOMING_INTERVIEWS} />
            <PlacementAnnouncement announcement={PLACEMENT_ANNOUNCEMENT} />
          </div>
        </div>
      </div>

      {/* Dashboard-specific Modals */}
      <QuickProfileModal
        isOpen={quickProfileOpen}
        student={student}
        onClose={() => setQuickProfileOpen(false)}
      />

      <ApplicationSummaryModal
        application={selectedApplication}
        onClose={() => setSelectedApplication(null)}
      />
    </StudentLayout>
  );
}
