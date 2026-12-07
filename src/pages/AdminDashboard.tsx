import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminLayout } from '../components/admin/AdminLayout';
import {
  AdminApplicationDetailsModal,
  AdminQuickActionModal,
  type QuickJobPayload,
} from '../components/admin/AdminModals';
import { AdminPlacementAnalytics } from '../components/admin/AdminPlacementAnalytics';
import { AdminQuickActions } from '../components/admin/AdminQuickActions';
import { AdminRecentApplications } from '../components/admin/AdminRecentApplications';
import { AdminStatsGrid } from '../components/admin/AdminStatsGrid';
import { AdminWelcomeBanner } from '../components/admin/AdminWelcomeBanner';
import { Modal } from '../components/common/Modal';
import { PrimaryButton } from '../components/common/PrimaryButton';
import {
  ADMIN_QUICK_ACTIONS,
  ADMIN_RECENT_APPLICATIONS,
  ADMIN_STATS_CARDS,
  APPLICATION_STATUS_DISTRIBUTION,
  MONTHLY_PLACEMENT_TRENDS,
  PLACEMENT_OVERVIEW_METRICS,
  type AdminApplicationRecord,
  type AdminQuickAction,
  type AdminQuickActionId,
  type AdminStatCard,
  type DistributionStatus,
} from '../data/adminDashboardMockData';
import { filterAdminApplications } from '../utils/adminDashboardHelpers';

export function AdminDashboard() {
  const [stats, setStats] = useState<AdminStatCard[]>(ADMIN_STATS_CARDS);
  const [applications, setApplications] = useState<AdminApplicationRecord[]>(
    ADMIN_RECENT_APPLICATIONS
  );

  const [appSearch, setAppSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const [selectedApplication, setSelectedApplication] =
    useState<AdminApplicationRecord | null>(null);
  const [activeQuickAction, setActiveQuickAction] = useState<AdminQuickAction | null>(null);
  const [moduleInfoModal, setModuleInfoModal] = useState<{
    title: string;
    description: string;
  } | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const filteredApplications = useMemo(
    () => filterAdminApplications(applications, appSearch, statusFilter),
    [applications, appSearch, statusFilter]
  );

  const triggerBanner = (message: string) => {
    setActionBanner(message);
    window.setTimeout(() => {
      setActionBanner((current) => (current === message ? null : current));
    }, 4000);
  };

  const openQuickActionById = (actionId: AdminQuickActionId) => {
    if (actionId === 'view-applications') {
      document
        .getElementById('admin-recent-applications')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const found = ADMIN_QUICK_ACTIONS.find((item) => item.id === actionId);
    if (found) {
      setActiveQuickAction(found);
    }
  };

  const handleQuickActionSelect = (action: AdminQuickAction) => {
    openQuickActionById(action.id);
  };

  const handleToggleDistributionFilter = (status: DistributionStatus) => {
    setStatusFilter((prev) => (prev === status ? 'All' : status));
  };

  const handleResetFilters = () => {
    setAppSearch('');
    setStatusFilter('All');
  };

  const handleUpdateApplicationStatus = (
    applicationId: string,
    nextStatus: DistributionStatus
  ) => {
    setApplications((prev) =>
      prev.map((item) => (item.id === applicationId ? { ...item, status: nextStatus } : item))
    );
    setSelectedApplication((prev) =>
      prev && prev.id === applicationId ? { ...prev, status: nextStatus } : prev
    );

    const matched = applications.find((item) => item.id === applicationId);
    if (matched) {
      triggerBanner(`Updated ${matched.studentName}'s status to ${nextStatus}.`);
    }
  };

  const handleCreateDemoJob = (payload: QuickJobPayload) => {
    setStats((prev) =>
      prev.map((card) => {
        if (card.id !== 'active-jobs') return card;
        const nextVal = card.value + 1;
        return {
          ...card,
          value: nextVal,
          formattedValue: nextVal.toLocaleString(),
        };
      })
    );
    triggerBanner(`Published "${payload.title}" at ${payload.company}.`);
  };

  const handleLogQuickAction = (action: AdminQuickAction, summary: string) => {
    if (action.id === 'add-student') {
      setStats((prev) =>
        prev.map((card) =>
          card.id === 'total-students'
            ? {
                ...card,
                value: card.value + 1,
                formattedValue: (card.value + 1).toLocaleString(),
              }
            : card
        )
      );
    } else if (action.id === 'schedule-interview') {
      setStats((prev) =>
        prev.map((card) =>
          card.id === 'upcoming-interviews'
            ? {
                ...card,
                value: card.value + 1,
                formattedValue: (card.value + 1).toLocaleString(),
              }
            : card
        )
      );
    } else if (action.id === 'update-placement') {
      setStats((prev) =>
        prev.map((card) =>
          card.id === 'placed-students'
            ? {
                ...card,
                value: card.value + 1,
                formattedValue: (card.value + 1).toLocaleString(),
              }
            : card
        )
      );
    }

    triggerBanner(`${action.label} recorded: ${summary}.`);
  };

  return (
    <AdminLayout
      pageTitle="Admin Dashboard"
      breadcrumbLabel="Admin Panel"
      onTriggerQuickAction={openQuickActionById}
      onFilterApplicationsByStatus={(status) => setStatusFilter(status)}
    >
      <div className="space-y-5 sm:space-y-6">
        {actionBanner && (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>{actionBanner}</span>
          </div>
        )}

        {/* 1. Welcome Section */}
        <AdminWelcomeBanner onAddNewJob={() => openQuickActionById('create-job')} />

        {/* 2. Statistics Cards */}
        <AdminStatsGrid stats={stats} />

        {/* 3. Quick Actions */}
        <AdminQuickActions
          actions={ADMIN_QUICK_ACTIONS}
          onSelectAction={handleQuickActionSelect}
        />

        {/* 4. Placement Analytics & Application Status Distribution */}
        <AdminPlacementAnalytics
          overview={PLACEMENT_OVERVIEW_METRICS}
          monthlyTrends={MONTHLY_PLACEMENT_TRENDS}
          statusDistribution={APPLICATION_STATUS_DISTRIBUTION}
          activeStatusFilter={statusFilter}
          onSelectStatusFilter={handleToggleDistributionFilter}
        />

        {/* 5. Recent Applications */}
        <AdminRecentApplications
          applications={filteredApplications}
          totalCount={applications.length}
          searchQuery={appSearch}
          statusFilter={statusFilter}
          onSearchChange={setAppSearch}
          onStatusFilterChange={setStatusFilter}
          onResetFilters={handleResetFilters}
          onSelectApplication={setSelectedApplication}
          onViewAll={() =>
            setModuleInfoModal({
              title: 'Applications Module',
              description:
                'Full bulk-shortlisting, CSV export, and multi-stage application management will be available in the dedicated Applications workspace.',
            })
          }
        />
      </div>

      {/* Interactive Modals */}
      <AdminApplicationDetailsModal
        application={selectedApplication}
        onClose={() => setSelectedApplication(null)}
        onUpdateStatus={handleUpdateApplicationStatus}
      />

      <AdminQuickActionModal
        action={activeQuickAction}
        onClose={() => setActiveQuickAction(null)}
        onCreateDemoJob={handleCreateDemoJob}
        onLogQuickAction={handleLogQuickAction}
      />

      <Modal
        isOpen={Boolean(moduleInfoModal)}
        onClose={() => setModuleInfoModal(null)}
        title={moduleInfoModal?.title ?? 'Admin Module'}
        subtitle="CareerPath Admin Panel · Module Preview"
        maxWidthClass="max-w-md"
        footer={
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            onClick={() => setModuleInfoModal(null)}
          >
            Got It
          </PrimaryButton>
        }
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          {moduleInfoModal?.description}
        </p>
      </Modal>
    </AdminLayout>
  );
}
