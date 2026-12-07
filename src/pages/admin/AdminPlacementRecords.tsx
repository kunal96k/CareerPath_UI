import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Archive,
  Building2,
  Calendar,
  Download,
  Edit3,
  Eye,
  FileArchive,
  FileText,
  FolderClock,
  History,
  MoreVertical,
  Plus,
  User,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  PlacementStatusBadge,
  PlacementsStatGrid,
  type PlacementStatItem,
} from '../../components/admin/placements/PlacementSharedComponents';
import {
  PlacementFilterBar,
  createDefaultPlacementFilters,
  hasActivePlacementFilters,
  usePlacementWorkspace,
} from '../../components/admin/placements/PlacementWorkspaceKit';
import {
  StudentsPageHeader,
  TableErrorState,
  TableLoadingSkeleton,
  TablePagination,
  ToastBanner,
  downloadTextFile,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import {
  CURRENT_ACADEMIC_YEAR,
  computePlacementRecordsStats,
  exportPlacementsToCsv,
  filterAndSortPlacements,
  formatCompensationDisplay,
  isVerifiedActivePlacement,
  type PlacementsFilterCriteria,
} from '../../utils/adminPlacementsHelpers';
import { paginateItems } from '../../utils/adminStudentsHelpers';

function formatCompactDate(iso?: string): string {
  if (!iso) return '—';
  const parsed = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });
}

export function AdminPlacementRecords() {
  const navigate = useNavigate();
  const workspace = usePlacementWorkspace();

  const [filters, setFilters] = useState<PlacementsFilterCriteria>(() =>
    createDefaultPlacementFilters('date-newest')
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openMenu, setOpenMenu] = useState<{
    id: string;
    top: number;
    left: number;
    openUpward: boolean;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const summaryStats = useMemo(
    () => computePlacementRecordsStats(workspace.placements),
    [workspace.placements]
  );

  const filteredRecords = useMemo(
    () => filterAndSortPlacements(workspace.placements, workspace.lookups, filters),
    [workspace.placements, workspace.lookups, filters]
  );

  const paginated = useMemo(
    () => paginateItems(filteredRecords, page, pageSize),
    [filteredRecords, page, pageSize]
  );

  useEffect(() => {
    setPage(1);
  }, [filters, pageSize]);

  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-record-action-menu]')) {
        setOpenMenu(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const handleDismiss = () => setOpenMenu(null);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleDismiss, true);
    window.addEventListener('resize', handleDismiss);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleDismiss, true);
      window.removeEventListener('resize', handleDismiss);
    };
  }, [openMenu]);

  const toggleRowMenu = (id: string, trigger: HTMLButtonElement) => {
    setOpenMenu((prev) => {
      if (prev?.id === id) return null;
      const rect = trigger.getBoundingClientRect();
      const menuWidth = 208;
      const openUpward = window.innerHeight - rect.bottom < 320;
      const left = Math.max(12, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12));
      return {
        id,
        top: openUpward ? rect.top - 6 : rect.bottom + 6,
        left,
        openUpward,
      };
    });
  };

  const updateFilter = <K extends keyof PlacementsFilterCriteria>(
    key: K,
    value: PlacementsFilterCriteria[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => setFilters(createDefaultPlacementFilters('date-newest'));

  const handleExport = () => {
    const csv = exportPlacementsToCsv(filteredRecords, workspace.lookups);
    downloadTextFile(
      'careerpath-placement-records-archive.csv',
      csv,
      'text/csv;charset=utf-8'
    );
    workspace.setToast({
      type: 'success',
      message: `Exported ${filteredRecords.length} historical placement record${
        filteredRecords.length === 1 ? '' : 's'
      } to CSV.`,
    });
  };

  const handleRetry = () => {
    setLoadError(false);
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 260);
  };

  const statItems: PlacementStatItem[] = [
    {
      id: 'total-records',
      label: 'Total Placement Records',
      value: summaryStats.totalRecords,
      caption: 'All active, historical & archived',
      icon: FileArchive,
      tone: 'blue',
    },
    {
      id: 'current-ay',
      label: 'Current Academic Year',
      value: summaryStats.currentAcademicYear,
      caption: `Logged in AY ${CURRENT_ACADEMIC_YEAR}`,
      icon: Calendar,
      tone: 'emerald',
    },
    {
      id: 'historical-records',
      label: 'Historical Records',
      value: summaryStats.historicalRecords,
      caption: 'Prior academic years & archives',
      icon: FolderClock,
      tone: 'indigo',
    },
    {
      id: 'cancelled-not-joined',
      label: 'Cancelled / Not Joined',
      value: summaryStats.cancelledOrNotJoined,
      caption: 'Preserved for audit trail',
      icon: XCircle,
      tone: 'rose',
    },
  ];

  const filtersActive = hasActivePlacementFilters(filters, 'date-newest');

  return (
    <AdminLayout pageTitle="Placement Records" breadcrumbLabel="Placements">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Placement Records"
          description="Complete historical repository of current, previous academic year, archived, cancelled, and not-joined placement records."
          actions={
            <>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Export Records</span>
              </button>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => navigate('/admin/placements/add')}
                className="min-h-[38px] text-xs"
              >
                Add Placement Record
              </PrimaryButton>
            </>
          }
        />

        <ToastBanner toast={workspace.toast} onDismiss={() => workspace.setToast(null)} />

        <PlacementsStatGrid
          items={statItems}
          columns={4}
          ariaLabel="Placement records summary metrics"
        />

        <PlacementFilterBar
          filters={filters}
          defaultSort="date-newest"
          onUpdate={updateFilter}
          onClear={clearFilters}
          companies={workspace.companies.map((c) => ({ id: c.id, name: c.name }))}
          showPlacementStatusFilter
          showCtcSort
          ariaLabel="Filter placement records"
        />

        <section
          aria-label="Historical placement records repository"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-4 sm:px-5 py-3.5 bg-slate-50/40">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {filteredRecords.length}
              </span>
              <span>
                placement record{filteredRecords.length === 1 ? '' : 's'}
                {filtersActive ? ' matching filters' : ' in repository'}
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              Historical &amp; cancelled records are preserved permanently for institutional audits
            </span>
          </div>

          {isLoading ? (
            <TableLoadingSkeleton rows={6} />
          ) : loadError ? (
            <TableErrorState
              title="Unable to load placement records"
              description="A temporary error interrupted loading the historical repository. Retry to restore records."
              onRetry={handleRetry}
            />
          ) : filteredRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <FileArchive className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="font-display text-sm font-semibold text-slate-900">
                No placement records match your filters
              </p>
              <p className="mt-1 text-xs text-slate-500 max-w-sm leading-relaxed">
                Clear active filters or adjust the academic year selection to browse the complete archive.
              </p>
              {filtersActive && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Scrollable Historical Table */}
              <div
                data-testid="placement-records-table-scroll"
                className="hidden lg:block w-full overflow-x-auto table-scroll-x"
              >
                <table className="w-full min-w-[1220px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap">
                      <th className="px-3 py-3">Student</th>
                      <th className="px-2.5 py-3">Student ID</th>
                      <th className="px-2.5 py-3">Company</th>
                      <th className="px-2.5 py-3">Designation</th>
                      <th className="px-2.5 py-3">Academic Year</th>
                      <th className="px-2.5 py-3">Annual CTC</th>
                      <th className="px-2.5 py-3">Offer Date</th>
                      <th className="px-2.5 py-3">Placed Date</th>
                      <th className="px-2.5 py-3">Joining Date</th>
                      <th className="px-2.5 py-3">Status</th>
                      <th className="px-3 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paginated.pageItems.map((item) => {
                      const stu = workspace.lookups.studentsById.get(item.studentRecordId);
                      const comp = workspace.lookups.companiesById.get(item.companyId);
                      const activeVerified = isVerifiedActivePlacement(item);
                      const isMenuOpen = openMenu?.id === item.id;

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="px-3 py-3">
                            <button
                              type="button"
                              onClick={() => workspace.openDetails(item, 'overview')}
                              className="font-semibold text-slate-900 hover:text-[#2563EB] truncate block max-w-[140px] text-left cursor-pointer"
                            >
                              {stu?.fullName ?? 'Student'}
                            </button>
                            <div className="mt-0.5 flex items-center gap-1">
                              {item.isArchived ? (
                                <span className="inline-flex rounded bg-slate-100 px-1.5 py-0.2 text-[10px] font-semibold text-slate-600">
                                  Archived
                                </span>
                              ) : item.isHistorical ? (
                                <span className="inline-flex rounded bg-indigo-50 px-1.5 py-0.2 text-[10px] font-semibold text-indigo-700">
                                  Historical
                                </span>
                              ) : item.isDraft ? (
                                <span className="inline-flex rounded bg-amber-50 px-1.5 py-0.2 text-[10px] font-semibold text-amber-700">
                                  Draft
                                </span>
                              ) : activeVerified ? (
                                <span className="inline-flex rounded bg-emerald-50 px-1.5 py-0.2 text-[10px] font-semibold text-emerald-700">
                                  Active
                                </span>
                              ) : (
                                <span className="inline-flex rounded bg-rose-50 px-1.5 py-0.2 text-[10px] font-semibold text-rose-700">
                                  Inactive
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-2.5 py-3 font-mono text-[11px] font-medium text-slate-700 whitespace-nowrap">
                            {stu?.studentId ?? '—'}
                          </td>
                          <td className="px-2.5 py-3 font-medium text-slate-900 max-w-[135px] truncate">
                            {comp?.name ?? 'Partner'}
                          </td>
                          <td className="px-2.5 py-3 text-slate-600 max-w-[155px] truncate">
                            {item.designation}
                          </td>
                          <td className="px-2.5 py-3 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                            {item.academicYear}
                          </td>
                          <td className="px-2.5 py-3 font-mono font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                            {formatCompensationDisplay(item)}
                          </td>
                          <td className="px-2.5 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums">
                            {formatCompactDate(item.offerDate)}
                          </td>
                          <td className="px-2.5 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums">
                            {formatCompactDate(item.placementDate)}
                          </td>
                          <td className="px-2.5 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums">
                            {formatCompactDate(
                              item.actualJoiningDate || item.expectedJoiningDate
                            )}
                          </td>
                          <td className="px-2.5 py-3 whitespace-nowrap">
                            <PlacementStatusBadge status={item.placementStatus} />
                          </td>
                          <td className="px-3 py-3 text-right whitespace-nowrap">
                            <div
                              className="inline-flex items-center justify-end gap-1"
                              data-record-action-menu
                            >
                              <button
                                type="button"
                                onClick={() => workspace.openDetails(item, 'overview')}
                                aria-label={`View record ${item.placementCode}`}
                                title="View Record"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#2563EB] cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => toggleRowMenu(item.id, e.currentTarget)}
                                aria-label={`More actions for record ${item.placementCode}`}
                                aria-expanded={isMenuOpen}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <MoreVertical className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>

                              {isMenuOpen && openMenu && (
                                <div
                                  role="menu"
                                  style={{
                                    top: openMenu.top,
                                    left: openMenu.left,
                                    transform: openMenu.openUpward ? 'translateY(-100%)' : undefined,
                                  }}
                                  className="fixed z-50 w-52 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg text-left text-xs"
                                >
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenu(null);
                                      workspace.openDetails(item, 'overview');
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <Eye className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>View Record</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenu(null);
                                      workspace.openEditPlacement(item);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <Edit3 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>Edit Record</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenu(null);
                                      workspace.openStudentProfile(item);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>View Student Profile</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenu(null);
                                      navigate('/admin/companies');
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>View Company</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenu(null);
                                      workspace.openOfferLetter(item);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <FileText className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                                    <span>View Offer Letter</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenu(null);
                                      workspace.handleDownloadRecord(item);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <Download className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>Download Record</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenu(null);
                                      workspace.openDetails(item, 'history');
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <History className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                                    <span>View Record History</span>
                                  </button>
                                  {!item.isArchived && (
                                    <>
                                      <div className="my-1 border-t border-slate-100" />
                                      <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                          setOpenMenu(null);
                                          workspace.openArchivePlacement(item);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
                                      >
                                        <Archive className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                                        <span>Archive Record</span>
                                      </button>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Responsive Cards */}
              <div className="lg:hidden divide-y divide-slate-100">
                {paginated.pageItems.map((item) => {
                  const stu = workspace.lookups.studentsById.get(item.studentRecordId);
                  const comp = workspace.lookups.companiesById.get(item.companyId);
                  return (
                    <article key={item.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {stu?.fullName ?? 'Student'}
                            </p>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                              AY {item.academicYear}
                            </span>
                            {item.isArchived && (
                              <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                Archived
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-[11px] text-slate-500">
                            {stu?.studentId ?? '—'} · {item.placementCode}
                          </p>
                        </div>
                        <PlacementStatusBadge status={item.placementStatus} />
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs">
                        <div>
                          <p className="text-[11px] text-slate-500">Company</p>
                          <p className="font-semibold text-slate-900 truncate">
                            {comp?.name ?? 'Partner'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-500">Compensation</p>
                          <p className="font-mono font-semibold text-slate-900">
                            {formatCompensationDisplay(item)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-500">Offer / Placed</p>
                          <p className="font-mono text-slate-700">
                            {formatCompactDate(item.offerDate)} →{' '}
                            {formatCompactDate(item.placementDate)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-500">Joining Date</p>
                          <p className="font-mono text-slate-700">
                            {formatCompactDate(
                              item.actualJoiningDate || item.expectedJoiningDate
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => workspace.openDetails(item, 'overview')}
                          className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View Record</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => workspace.openDetails(item, 'history')}
                          className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                        >
                          <History className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>History</span>
                        </button>
                        {!item.isArchived && (
                          <button
                            type="button"
                            onClick={() => workspace.openArchivePlacement(item)}
                            aria-label={`Archive record ${item.placementCode}`}
                            className="min-h-[36px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <TablePagination
                currentPage={paginated.currentPage}
                totalPages={paginated.totalPages}
                totalItems={paginated.totalItems}
                startIndex={paginated.startIndex}
                endIndex={paginated.endIndex}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
              />
            </>
          )}
        </section>
      </div>

      {workspace.modals}
    </AdminLayout>
  );
}
