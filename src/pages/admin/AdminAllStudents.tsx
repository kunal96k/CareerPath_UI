import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Download,
  Edit3,
  Eye,
  FileText,
  MoreHorizontal,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  UserCircle2,
  Users,
  UserX,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  AccountStatusBadge,
  ConfirmDialog,
  downloadTextFile,
  StudentAvatar,
  StudentsPageHeader,
  StudentStatsStrip,
  TableErrorState,
  TableLoadingSkeleton,
  TablePagination,
  ToastBanner,
  VerificationStatusBadge,
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import {
  STUDENT_BATCHES,
  STUDENT_COURSES,
  type AdminStudentRecord,
  type StudentAccountStatus,
  type StudentVerificationStatus,
} from '../../data/adminStudentsMockData';
import {
  computeStudentSummaryStats,
  exportStudentsToCsv,
  filterAndSortStudents,
  formatIsoDateDisplay,
  paginateItems,
  type DateRangeFilter,
  type StudentSortOption,
} from '../../utils/adminStudentsHelpers';

export function AdminAllStudents() {
  const navigate = useNavigate();
  const { students, toggleAccountStatus, deleteStudent } = useAdminStudents();

  const [search, setSearch] = useState('');
  const [accountStatus, setAccountStatus] = useState<'All' | StudentAccountStatus>('All');
  const [verificationStatus, setVerificationStatus] = useState<'All' | StudentVerificationStatus>(
    'All'
  );
  const [course, setCourse] = useState('All');
  const [batch, setBatch] = useState('All');
  const [registrationDate, setRegistrationDate] = useState<DateRangeFilter>('all');
  const [sortBy, setSortBy] = useState<StudentSortOption>('date-desc');

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [detailsStudent, setDetailsStudent] = useState<AdminStudentRecord | null>(null);
  const [toggleTarget, setToggleTarget] = useState<AdminStudentRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminStudentRecord | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );

  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenuId) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openMenuId]);

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const summary = useMemo(() => computeStudentSummaryStats(students), [students]);

  const statItems: StatStripItem[] = [
    {
      id: 'total',
      label: 'Total Students',
      value: summary.total,
      caption: 'Registered across active cohorts',
      icon: Users,
      tone: 'blue',
    },
    {
      id: 'active',
      label: 'Active Students',
      value: summary.active,
      caption: 'Accounts enabled for portal access',
      icon: UserCheck,
      tone: 'emerald',
    },
    {
      id: 'pending',
      label: 'Pending Verification',
      value: summary.pendingVerification,
      caption: 'Awaiting document verification',
      icon: Clock,
      tone: 'amber',
    },
    {
      id: 'inactive',
      label: 'Inactive Students',
      value: summary.inactive,
      caption: 'Deactivated or paused accounts',
      icon: UserX,
      tone: 'slate',
    },
  ];

  const filteredStudents = useMemo(
    () =>
      filterAndSortStudents(students, {
        search,
        accountStatus,
        verificationStatus,
        course,
        batch,
        registrationDate,
        sortBy,
      }),
    [students, search, accountStatus, verificationStatus, course, batch, registrationDate, sortBy]
  );

  const paginated = useMemo(
    () => paginateItems(filteredStudents, page, pageSize),
    [filteredStudents, page, pageSize]
  );

  const hasActiveFilters =
    Boolean(search.trim()) ||
    accountStatus !== 'All' ||
    verificationStatus !== 'All' ||
    course !== 'All' ||
    batch !== 'All' ||
    registrationDate !== 'all';

  const handleClearFilters = () => {
    setSearch('');
    setAccountStatus('All');
    setVerificationStatus('All');
    setCourse('All');
    setBatch('All');
    setRegistrationDate('all');
    setSortBy('date-desc');
    setPage(1);
  };

  const handleExportStudents = () => {
    if (filteredStudents.length === 0) {
      showToast('info', 'No matching students to export.');
      return;
    }
    const csv = exportStudentsToCsv(filteredStudents);
    downloadTextFile('careerpath-students-export.csv', csv, 'text/csv;charset=utf-8;');
    showToast(
      'success',
      `Exported ${filteredStudents.length} student record(s) to CSV.`
    );
  };

  const handleRefreshList = () => {
    setHasError(false);
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      showToast('info', 'Student directory synced with latest records.');
    }, 320);
  };

  const handleConfirmToggleStatus = () => {
    if (!toggleTarget) return;
    const next = toggleAccountStatus(toggleTarget.id);
    if (next) {
      showToast(
        'success',
        `${toggleTarget.fullName}'s account is now ${next}. Verification status remains ${toggleTarget.verificationStatus}.`
      );
    }
    setToggleTarget(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const name = deleteTarget.fullName;
    deleteStudent(deleteTarget.id);
    setDeleteTarget(null);
    showToast('success', `Removed ${name} from the student directory.`);
  };

  return (
    <AdminLayout pageTitle="All Students" breadcrumbLabel="Students">
      <div className="space-y-5 sm:space-y-6">
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        {/* Page Header */}
        <StudentsPageHeader
          title="All Students"
          description="Manage and monitor registered institute students across courses, batches, and verification states."
          actions={
            <>
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                leftIcon={<Download className="h-4 w-4" />}
                onClick={handleExportStudents}
                className="min-h-[40px] px-4 text-xs sm:text-sm"
              >
                Export Students
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => navigate('/admin/students/add')}
                className="min-h-[40px] px-4 text-xs sm:text-sm"
              >
                Add Student
              </PrimaryButton>
            </>
          }
        />

        {/* 4 Summary Cards */}
        <StudentStatsStrip items={statItems} ariaLabel="All students summary metrics" />

        {/* Listing Card: Search, Filters, Table & Mobile Cards, Pagination */}
        <section
          aria-label="Registered students directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-visible"
        >
          {/* Search & Multi-Facet Filter Toolbar */}
          <div className="border-b border-slate-200/80 p-4 sm:p-5 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by student name, student ID, email, or mobile number..."
                  aria-label="Search students by name, ID, email, or mobile"
                  className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Sort students"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as StudentSortOption);
                    setPage(1);
                  }}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
                >
                  <option value="date-desc">Sort: Newest Registered</option>
                  <option value="date-asc">Sort: Oldest Registered</option>
                  <option value="name-asc">Sort: Name (A–Z)</option>
                  <option value="name-desc">Sort: Name (Z–A)</option>
                  <option value="id-asc">Sort: Student ID (Asc)</option>
                  <option value="id-desc">Sort: Student ID (Desc)</option>
                </select>

                <button
                  type="button"
                  onClick={handleRefreshList}
                  aria-label="Refresh student list"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <select
                aria-label="Filter by account status"
                value={accountStatus}
                onChange={(e) => {
                  setAccountStatus(e.target.value as 'All' | StudentAccountStatus);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="All">Account: All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <select
                aria-label="Filter by verification status"
                value={verificationStatus}
                onChange={(e) => {
                  setVerificationStatus(e.target.value as 'All' | StudentVerificationStatus);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="All">Verification: All</option>
                <option value="Verified">Verified</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Rejected">Rejected</option>
              </select>

              <select
                aria-label="Filter by course"
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="All">Course: All Courses</option>
                {STUDENT_COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by batch"
                value={batch}
                onChange={(e) => {
                  setBatch(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="All">Batch: All Batches</option>
                {STUDENT_BATCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by registration date"
                value={registrationDate}
                onChange={(e) => {
                  setRegistrationDate(e.target.value as DateRangeFilter);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="all">Registered: Any Date</option>
                <option value="today">Today</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>
            </div>

            {hasActiveFilters && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <p className="text-xs text-slate-500">
                  Showing <strong className="text-slate-900">{filteredStudents.length}</strong> of{' '}
                  {students.length} students
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear all filters</span>
                </button>
              </div>
            )}
          </div>

          {/* Table / Card Content */}
          {isLoading ? (
            <TableLoadingSkeleton rows={6} />
          ) : hasError ? (
            <TableErrorState onRetry={handleRefreshList} />
          ) : paginated.pageItems.length === 0 ? (
            <div className="py-8">
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="No matching students found"
                description="Try clearing your search or adjusting the course, batch, verification, or account filters."
              />
              {hasActiveFilters && (
                <div className="flex justify-center mt-1">
                  <PrimaryButton
                    type="button"
                    variant="secondary"
                    fullWidth={false}
                    onClick={handleClearFilters}
                    className="min-h-[38px] text-xs px-4"
                  >
                    Clear All Filters
                  </PrimaryButton>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table (lg+) */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pl-4 pr-2.5">Student</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Student ID</th>
                      <th className="py-3 px-2.5">Email</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Mobile Number</th>
                      <th className="py-3 px-2.5">Course / Batch</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Reg. Date</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Verification</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Account</th>
                      <th className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paginated.pageItems.map((student) => {
                      const isMenuOpen = openMenuId === student.id;
                      return (
                        <tr
                          key={student.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="py-3 pl-4 pr-2.5">
                            <div className="flex items-center gap-2.5 min-w-0 max-w-[190px]">
                              <StudentAvatar
                                fullName={student.fullName}
                                initials={student.initials}
                                avatarTint={student.avatarTint}
                                avatarUrl={student.avatarUrl}
                                size="sm"
                              />
                              <button
                                type="button"
                                onClick={() => setDetailsStudent(student)}
                                className="min-w-0 text-left group cursor-pointer"
                              >
                                <span className="block font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                                  {student.fullName}
                                </span>
                                <span className="block text-[11px] text-slate-500 truncate">
                                  {student.city}
                                </span>
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-2.5 font-mono text-[11.5px] font-medium text-slate-700 tabular-nums whitespace-nowrap">
                            {student.studentId}
                          </td>
                          <td className="py-3 px-2.5 text-slate-600">
                            <span
                              title={student.email}
                              className="block truncate max-w-[160px]"
                            >
                              {student.email}
                            </span>
                          </td>
                          <td className="py-3 px-2.5 font-mono text-[11.5px] text-slate-700 tabular-nums whitespace-nowrap">
                            {student.mobile}
                          </td>
                          <td className="py-3 px-2.5">
                            <div className="max-w-[160px]">
                              <p className="font-medium text-slate-800 truncate">{student.course}</p>
                              <p className="text-[11px] text-slate-500 truncate">{student.batch}</p>
                            </div>
                          </td>
                          <td className="py-3 px-2.5 font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                            {formatIsoDateDisplay(student.registrationDate)}
                          </td>
                          <td className="py-3 px-2.5 whitespace-nowrap">
                            <VerificationStatusBadge status={student.verificationStatus} />
                          </td>
                          <td className="py-3 px-2.5 whitespace-nowrap">
                            <AccountStatusBadge status={student.accountStatus} />
                          </td>
                          <td className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">
                            <div
                              className="relative inline-block text-left"
                              ref={isMenuOpen ? menuContainerRef : undefined}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenMenuId((prev) => (prev === student.id ? null : student.id))
                                }
                                aria-label={`Actions for ${student.fullName}`}
                                aria-expanded={isMenuOpen}
                                aria-haspopup="menu"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                              >
                                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                              </button>

                              {isMenuOpen && (
                                <div
                                  role="menu"
                                  aria-label={`Student actions for ${student.fullName}`}
                                  className="absolute right-0 mt-1.5 w-48 rounded-xl border border-slate-200 bg-white py-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.14)] z-30"
                                >
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setDetailsStudent(student);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                  >
                                    <Eye className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>View Details</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      navigate(`/admin/students/add?edit=${student.id}`);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                  >
                                    <Edit3 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>Edit Student</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      navigate(`/admin/students/profiles?student=${student.id}`);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                  >
                                    <UserCircle2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>View Profile</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      navigate(`/admin/students/resumes?student=${student.id}`);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                  >
                                    <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>Manage Resume</span>
                                  </button>
                                  <div className="my-1 border-t border-slate-100" />
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setToggleTarget(student);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                  >
                                    {student.accountStatus === 'Active' ? (
                                      <>
                                        <UserX className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                                        <span>Deactivate</span>
                                      </>
                                    ) : (
                                      <>
                                        <UserCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                        <span>Activate</span>
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setDeleteTarget(student);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer text-left"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Delete Student</span>
                                  </button>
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

              {/* Mobile & Tablet Cards (< lg) */}
              <div className="lg:hidden divide-y divide-slate-100">
                {paginated.pageItems.map((student) => (
                  <article key={student.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <StudentAvatar
                          fullName={student.fullName}
                          initials={student.initials}
                          avatarTint={student.avatarTint}
                          avatarUrl={student.avatarUrl}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {student.fullName}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {student.studentId} · {formatIsoDateDisplay(student.registrationDate)}
                          </p>
                        </div>
                      </div>
                      <AccountStatusBadge status={student.accountStatus} />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600">
                      <p className="truncate">{student.email}</p>
                      <p className="font-mono tabular-nums">{student.mobile}</p>
                      <p className="truncate font-medium text-slate-800">
                        {student.course} · {student.batch}
                      </p>
                      <div>
                        <VerificationStatusBadge status={student.verificationStatus} />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setDetailsStudent(student)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/students/add?edit=${student.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/students/profiles?student=${student.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <UserCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/students/resumes?student=${student.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Resume</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setToggleTarget(student)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <span>{student.accountStatus === 'Active' ? 'Deactivate' : 'Activate'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(student)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <TablePagination
                currentPage={paginated.currentPage}
                totalPages={paginated.totalPages}
                totalItems={paginated.totalItems}
                startIndex={paginated.startIndex}
                endIndex={paginated.endIndex}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(nextSize) => {
                  setPageSize(nextSize);
                  setPage(1);
                }}
              />
            </>
          )}
        </section>
      </div>

      {/* Quick Details Modal */}
      <Modal
        isOpen={Boolean(detailsStudent)}
        onClose={() => setDetailsStudent(null)}
        title={detailsStudent?.fullName ?? 'Student Details'}
        subtitle={
          detailsStudent
            ? `${detailsStudent.studentId} · ${detailsStudent.course} (${detailsStudent.batch})`
            : undefined
        }
        maxWidthClass="max-w-lg"
        fullScreenMobile
        footer={
          detailsStudent ? (
            <div className="w-full flex flex-wrap items-center justify-end gap-2">
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={() => {
                  const id = detailsStudent.id;
                  setDetailsStudent(null);
                  navigate(`/admin/students/add?edit=${id}`);
                }}
                className="min-h-[38px] text-xs px-3.5"
              >
                Edit Student
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                onClick={() => {
                  const id = detailsStudent.id;
                  setDetailsStudent(null);
                  navigate(`/admin/students/profiles?student=${id}`);
                }}
                className="min-h-[38px] text-xs px-3.5"
              >
                Open Full Profile
              </PrimaryButton>
            </div>
          ) : undefined
        }
      >
        {detailsStudent && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <StudentAvatar
                fullName={detailsStudent.fullName}
                initials={detailsStudent.initials}
                avatarTint={detailsStudent.avatarTint}
                avatarUrl={detailsStudent.avatarUrl}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">{detailsStudent.fullName}</p>
                <p className="text-xs text-slate-600 truncate">{detailsStudent.email}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <VerificationStatusBadge status={detailsStudent.verificationStatus} />
                  <AccountStatusBadge status={detailsStudent.accountStatus} />
                </div>
              </div>
            </div>

            <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 px-3.5 text-xs">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Mobile Number</dt>
                <dd className="font-mono text-slate-900 tabular-nums">{detailsStudent.mobile}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Location</dt>
                <dd className="text-slate-900 text-right">
                  {detailsStudent.city}, {detailsStudent.state} ({detailsStudent.pinCode})
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Qualification</dt>
                <dd className="text-slate-900 text-right">{detailsStudent.qualification}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">College / University</dt>
                <dd className="text-slate-900 text-right">{detailsStudent.college}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Registered On</dt>
                <dd className="font-mono text-slate-900 tabular-nums">
                  {formatIsoDateDisplay(detailsStudent.registrationDate)} ·{' '}
                  {detailsStudent.registrationSource}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Resume</dt>
                <dd className="text-slate-900 font-medium truncate max-w-[230px]">
                  {detailsStudent.resume ? detailsStudent.resume.fileName : 'Missing Resume'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Activate / Deactivate Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleConfirmToggleStatus}
        tone="warning"
        title={
          toggleTarget?.accountStatus === 'Active'
            ? 'Deactivate Student Account'
            : 'Activate Student Account'
        }
        description={
          toggleTarget?.accountStatus === 'Active'
            ? `Deactivating ${toggleTarget.fullName} (${toggleTarget.studentId}) will pause portal login access. Their verification status (${toggleTarget.verificationStatus}) will remain unchanged.`
            : `Activating ${toggleTarget?.fullName ?? ''} (${toggleTarget?.studentId ?? ''}) will restore portal login access without altering their verification status.`
        }
        confirmLabel={
          toggleTarget?.accountStatus === 'Active' ? 'Deactivate Account' : 'Activate Account'
        }
      />

      {/* Destructive Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        tone="danger"
        title="Delete Student Record"
        description={`Are you sure you want to permanently remove ${deleteTarget?.fullName ?? ''} (${deleteTarget?.studentId ?? ''}) from the Students directory? This action cannot be undone.`}
        confirmLabel="Delete Student"
      />
    </AdminLayout>
  );
}
