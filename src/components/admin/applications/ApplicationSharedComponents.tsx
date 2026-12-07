import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Gift,
  Lock,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type {
  AdminApplicationStatus,
  AdminManagedApplication,
  ApplicationEligibilityStatus,
  OfferResponseStatus,
  RejectionCategory,
} from '../../../data/adminApplicationsMockData';
import { REJECTION_CATEGORIES } from '../../../data/adminApplicationsMockData';
import type { CompanyRecord } from '../../../data/adminCompaniesMockData';
import type { AdminJobRecord } from '../../../data/adminJobsMockData';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import {
  APPLICATIONS_REFERENCE_DATE,
  buildSubmittedResumeDownloadText,
  validateInternalRemark,
  validateOfferInput,
  validateRejectionInput,
} from '../../../utils/adminApplicationsHelpers';
import {
  calculateStudentProfileCompletion,
  formatFileSize,
  formatIsoDateDisplay,
} from '../../../utils/adminStudentsHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import {
  StudentAvatar,
  VerificationStatusBadge,
  downloadTextFile,
} from '../students/StudentSharedComponents';

export function ApplicationStatusBadge({ status }: { status: AdminApplicationStatus }) {
  const styles: Record<
    AdminApplicationStatus,
    { classes: string; Icon: typeof CheckCircle2 }
  > = {
    Applied: {
      classes: 'bg-sky-50 text-sky-700 border-sky-200/80',
      Icon: Clock,
    },
    'Under Review': {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: AlertCircle,
    },
    Shortlisted: {
      classes: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      Icon: Sparkles,
    },
    Selected: {
      classes: 'bg-violet-50 text-violet-700 border-violet-200/80',
      Icon: Award,
    },
    Offered: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: Gift,
    },
    Rejected: {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: XCircle,
    },
    Withdrawn: {
      classes: 'bg-slate-100 text-slate-600 border-slate-200/90',
      Icon: AlertTriangle,
    },
  };

  const { classes, Icon } = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function OfferResponseBadge({ status }: { status: OfferResponseStatus }) {
  const styles: Record<OfferResponseStatus, string> = {
    Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    Pending: 'bg-amber-50 text-amber-800 border-amber-200/80',
    Declined: 'bg-rose-50 text-rose-700 border-rose-200/80',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${styles[status]}`}
    >
      {status === 'Accepted' && <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />}
      {status === 'Pending' && <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />}
      {status === 'Declined' && <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />}
      <span>{status}</span>
    </span>
  );
}

export function EligibilityBadge({ status }: { status: ApplicationEligibilityStatus }) {
  const config: Record<
    ApplicationEligibilityStatus,
    { classes: string; Icon: typeof ShieldCheck }
  > = {
    Eligible: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: ShieldCheck,
    },
    'Needs Verification': {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: ShieldAlert,
    },
    'Not Eligible': {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: AlertTriangle,
    },
  };
  const { classes, Icon } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

/**
 * Immutable preview & download modal for the exact resume submitted with an application.
 */
export function SubmittedResumeModal({
  application,
  student,
  job,
  company,
  onClose,
  onDownloaded,
}: {
  application: AdminManagedApplication | null;
  student?: AdminStudentRecord;
  job?: AdminJobRecord;
  company?: CompanyRecord;
  onClose: () => void;
  onDownloaded?: (fileName: string) => void;
}) {
  if (!application) return null;
  const snap = application.submittedResume;

  const handleDownload = () => {
    downloadTextFile(
      snap.fileName,
      buildSubmittedResumeDownloadText(application, student, job, company),
      'application/octet-stream'
    );
    onDownloaded?.(snap.fileName);
  };

  const hasNewerProfileResume =
    Boolean(student?.resume) && student!.resume!.fileName !== snap.fileName;

  return (
    <Modal
      isOpen={Boolean(application)}
      onClose={onClose}
      title="Submitted Application Resume"
      subtitle={`${snap.fileName} · ${snap.fileType} · ${formatFileSize(snap.fileSizeKb)} · v${snap.version}`}
      maxWidthClass="max-w-2xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <span className="text-[11px] text-slate-500">
            Submitted on {formatIsoDateDisplay(snap.submittedDate)} · Application{' '}
            {application.applicationCode}
          </span>
          <div className="flex items-center gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={onClose}
              className="min-h-[38px]"
            >
              Close
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleDownload}
              className="min-h-[38px]"
            >
              Download Submitted Resume
            </PrimaryButton>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900">
          <Lock className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">Locked Submission Version (v{snap.version})</p>
            <p className="mt-0.5 text-indigo-800">
              This is the exact resume attached when the student applied for{' '}
              <strong>{job?.title ?? 'this role'}</strong>.
              {hasNewerProfileResume
                ? ` Note: The student has since uploaded a newer profile resume (${student?.resume?.fileName}), which does not overwrite this submission.`
                : ' Future updates to the student profile resume will never replace this copy.'}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 border-b border-slate-200 pb-3.5">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {student?.fullName ?? 'Candidate'}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {student?.course} · {student?.batch}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {student?.email} · {student?.mobile}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-600">
              <FileText className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>{student?.studentId}</span>
            </span>
          </div>

          <section>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Submitted Summary
            </h4>
            <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">{snap.summary}</p>
          </section>

          <section>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Skills Snapshot at Submission
            </h4>
            <p className="mt-1 text-xs font-medium text-slate-800">
              {snap.skillsSnapshot.join(' · ')}
            </p>
          </section>

          {student && student.education.length > 0 && (
            <section>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Academic Background
              </h4>
              <div className="mt-1.5 space-y-1.5">
                {student.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
                  >
                    <span className="text-slate-800">
                      <strong>{edu.qualification}</strong> — {edu.institution}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {edu.passingYear} · {edu.score}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </Modal>
  );
}

/**
 * Quick Student Profile preview modal opened directly from Applications rows or Details view.
 */
export function StudentQuickProfileModal({
  student,
  onClose,
  onOpenFullProfiles,
}: {
  student: AdminStudentRecord | null;
  onClose: () => void;
  onOpenFullProfiles: () => void;
}) {
  if (!student) return null;
  const completion = calculateStudentProfileCompletion(student);

  return (
    <Modal
      isOpen={Boolean(student)}
      onClose={onClose}
      title="Student Profile Summary"
      subtitle={`${student.fullName} · ${student.studentId}`}
      maxWidthClass="max-w-xl"
      footer={
        <div className="w-full flex items-center justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[38px]"
          >
            Close
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            leftIcon={<UserCheck className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => {
              onClose();
              onOpenFullProfiles();
            }}
            className="min-h-[38px]"
          >
            Open Student Profiles
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <StudentAvatar
              fullName={student.fullName}
              initials={student.initials}
              avatarTint={student.avatarTint}
              avatarUrl={student.avatarUrl}
              size="lg"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                  {student.fullName}
                </h3>
                <VerificationStatusBadge status={student.verificationStatus} />
              </div>
              <p className="mt-0.5 text-slate-600 truncate">
                {student.course} · {student.batch}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="font-mono text-lg font-bold text-[#2563EB] tabular-nums">
              {completion}%
            </p>
            <p className="text-[10.5px] text-slate-500">Profile Complete</p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <dt className="text-slate-500 flex items-center gap-1">
              <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Email</span>
            </dt>
            <dd className="mt-1 font-medium text-slate-900 break-all">{student.email}</dd>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <dt className="text-slate-500 flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Mobile</span>
            </dt>
            <dd className="mt-1 font-mono font-medium text-slate-900">{student.mobile}</dd>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <dt className="text-slate-500">Qualification</dt>
            <dd className="mt-1 font-semibold text-slate-900">{student.qualification}</dd>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <dt className="text-slate-500">Location</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {student.city}, {student.state}
            </dd>
          </div>
        </dl>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
          <p className="font-semibold text-slate-900">Skills</p>
          <p className="mt-1 text-slate-600 leading-relaxed">
            {[
              ...student.skills.technical,
              ...student.skills.languages,
              ...student.skills.frameworksAndTools,
            ]
              .slice(0, 10)
              .join(' · ') || 'No skills added yet'}
          </p>
        </div>
      </div>
    </Modal>
  );
}

/**
 * Rejection modal requiring a reason category, optional details & internal remark, and confirmation.
 */
export function RejectApplicationModal({
  isOpen,
  studentName,
  jobTitle,
  onClose,
  onConfirmReject,
}: {
  isOpen: boolean;
  studentName: string;
  jobTitle: string;
  onClose: () => void;
  onConfirmReject: (data: {
    category: RejectionCategory;
    reason: string;
    internalRemark: string;
  }) => void;
}) {
  const [category, setCategory] = useState<RejectionCategory | ''>('');
  const [reason, setReason] = useState('');
  const [internalRemark, setInternalRemark] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setCategory('');
      setReason('');
      setInternalRemark('');
      setErrors({});
    }
  }, [isOpen]);

  const handleSubmit = () => {
    const nextErrors = validateRejectionInput({ category, reason, internalRemark });
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onConfirmReject({
      category: category as RejectionCategory,
      reason: reason.trim(),
      internalRemark: internalRemark.trim(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reject Application"
      subtitle={`${studentName} · ${jobTitle}`}
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer w-full sm:w-auto"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Confirm Rejection</span>
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-800">
          <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Rejecting this application updates its status to <strong>Rejected</strong>, records your
            name and timestamp in history, and notifies the student.
          </p>
        </div>

        <div>
          <label
            htmlFor="reject-category"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Rejection Reason Category <span className="text-rose-600">*</span>
          </label>
          <select
            id="reject-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as RejectionCategory | '');
              setErrors((prev) => ({ ...prev, category: '' }));
            }}
            aria-invalid={Boolean(errors.category)}
            className={`w-full min-h-[40px] rounded-xl border bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 cursor-pointer ${
              errors.category
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-200 focus:border-[#2563EB] focus:ring-[#2563EB]/20'
            }`}
          >
            <option value="">Select rejection category...</option>
            {REJECTION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.category}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reject-reason"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Rejection Explanation {category === 'Other' && <span className="text-rose-600">*</span>}
          </label>
          <textarea
            id="reject-reason"
            rows={2}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setErrors((prev) => ({ ...prev, reason: '' }));
            }}
            placeholder="Provide constructive reason recorded in application history..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
          {errors.reason && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.reason}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reject-internal-note"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Optional Internal Remark (Hidden from Student)
          </label>
          <textarea
            id="reject-internal-note"
            rows={2}
            value={internalRemark}
            onChange={(e) => setInternalRemark(e.target.value)}
            placeholder="Coaching notes or internal placement coordinator remarks..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>
      </div>
    </Modal>
  );
}

/**
 * Modal for marking a Selected application as Offered (recording CTC, designation, dates, offer letter).
 */
export function IssueOfferModal({
  isOpen,
  studentName,
  defaultDesignation,
  defaultCtc,
  onClose,
  onConfirmOffer,
}: {
  isOpen: boolean;
  studentName: string;
  defaultDesignation: string;
  defaultCtc: string;
  onClose: () => void;
  onConfirmOffer: (data: {
    offeredDesignation: string;
    offeredCtc: string;
    offerIssueDate: string;
    offerResponseDeadline: string;
    offerLetterFileName?: string;
    offerNotes?: string;
  }) => void;
}) {
  const [offeredDesignation, setOfferedDesignation] = useState(defaultDesignation);
  const [offeredCtc, setOfferedCtc] = useState(defaultCtc);
  const [offerIssueDate, setOfferIssueDate] = useState(APPLICATIONS_REFERENCE_DATE);
  const [offerResponseDeadline, setOfferResponseDeadline] = useState('2026-12-15');
  const [offerLetterFileName, setOfferLetterFileName] = useState('');
  const [offerNotes, setOfferNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setOfferedDesignation(defaultDesignation);
      setOfferedCtc(defaultCtc);
      setOfferIssueDate(APPLICATIONS_REFERENCE_DATE);
      setOfferResponseDeadline('2026-12-15');
      setOfferLetterFileName('');
      setOfferNotes('');
      setErrors({});
    }
  }, [isOpen, defaultDesignation, defaultCtc]);

  const handleSubmit = () => {
    const nextErrors = validateOfferInput({
      offeredDesignation,
      offeredCtc,
      offerIssueDate,
      offerResponseDeadline,
    });
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onConfirmOffer({
      offeredDesignation: offeredDesignation.trim(),
      offeredCtc: offeredCtc.trim(),
      offerIssueDate,
      offerResponseDeadline,
      offerLetterFileName: offerLetterFileName.trim() || undefined,
      offerNotes: offerNotes.trim() || undefined,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Issue Employment Offer"
      subtitle={`Mark ${studentName} as Offered`}
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            leftIcon={<Gift className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={handleSubmit}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Confirm &amp; Mark Offered
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-blue-900">
          Issuing an offer sets Application Status to <strong>Offered</strong> with Offer Response{' '}
          <strong>Pending</strong>. Final placement status remains tracked separately in Placements.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="offer-designation"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Offered Designation <span className="text-rose-600">*</span>
            </label>
            <input
              id="offer-designation"
              type="text"
              value={offeredDesignation}
              onChange={(e) => setOfferedDesignation(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
            {errors.offeredDesignation && (
              <p role="alert" className="mt-1 text-rose-600">
                {errors.offeredDesignation}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="offer-ctc" className="block text-xs font-semibold text-slate-700 mb-1">
              Offered CTC / Stipend <span className="text-rose-600">*</span>
            </label>
            <input
              id="offer-ctc"
              type="text"
              value={offeredCtc}
              onChange={(e) => setOfferedCtc(e.target.value)}
              placeholder="e.g. 7.4 LPA"
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
            {errors.offeredCtc && (
              <p role="alert" className="mt-1 text-rose-600">
                {errors.offeredCtc}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="offer-issue-date"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Offer Issue Date <span className="text-rose-600">*</span>
            </label>
            <input
              id="offer-issue-date"
              type="date"
              value={offerIssueDate}
              onChange={(e) => setOfferIssueDate(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
            {errors.offerIssueDate && (
              <p role="alert" className="mt-1 text-rose-600">
                {errors.offerIssueDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="offer-deadline"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Response Deadline
            </label>
            <input
              id="offer-deadline"
              type="date"
              value={offerResponseDeadline}
              onChange={(e) => setOfferResponseDeadline(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
            {errors.offerResponseDeadline && (
              <p role="alert" className="mt-1 text-rose-600">
                {errors.offerResponseDeadline}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="offer-letter-name"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Offer Letter Document (Optional PDF filename)
          </label>
          <input
            id="offer-letter-name"
            type="text"
            value={offerLetterFileName}
            onChange={(e) => setOfferLetterFileName(e.target.value)}
            placeholder="e.g. Company_Offer_Letter_Student.pdf"
            className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="offer-notes" className="block text-xs font-semibold text-slate-700 mb-1">
            Internal Offer Notes
          </label>
          <textarea
            id="offer-notes"
            rows={2}
            value={offerNotes}
            onChange={(e) => setOfferNotes(e.target.value)}
            placeholder="Bond terms, joining month, or HR coordinator instructions..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>
    </Modal>
  );
}

/**
 * Quick Add Internal Remark modal (private admin note, never visible to students).
 */
export function AddInternalRemarkModal({
  isOpen,
  studentName,
  applicationCode,
  onClose,
  onSaveRemark,
}: {
  isOpen: boolean;
  studentName: string;
  applicationCode: string;
  onClose: () => void;
  onSaveRemark: (text: string) => void;
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (isOpen) {
      setText('');
      setError(undefined);
    }
  }, [isOpen]);

  const handleSave = () => {
    const err = validateInternalRemark(text);
    if (err) {
      setError(err);
      return;
    }
    onSaveRemark(text.trim());
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Internal Remark"
      subtitle={`${studentName} · ${applicationCode}`}
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex items-center justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[38px]"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            onClick={handleSave}
            className="min-h-[38px]"
          >
            Save Internal Note
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-3 text-xs">
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-amber-900">
          <Lock className="h-3.5 w-3.5 text-amber-700 shrink-0" aria-hidden="true" />
          <span>Internal notes are visible only to placement staff and hidden from students.</span>
        </div>

        <div>
          <label
            htmlFor="quick-internal-remark"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Coordinator Remark <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="quick-internal-remark"
            rows={3}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError(undefined);
            }}
            placeholder="Record interview readiness, panel feedback, or follow-up items..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />
          {error && (
            <p role="alert" className="mt-1 text-rose-600">
              {error}
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}

/**
 * Lightweight Schedule Interview shortcut modal for Shortlisted students (does NOT implement the full Interviews module).
 */
export function ScheduleInterviewShortcutModal({
  isOpen,
  studentName,
  companyName,
  jobTitle,
  onClose,
  onScheduled,
}: {
  isOpen: boolean;
  studentName: string;
  companyName: string;
  jobTitle: string;
  onClose: () => void;
  onScheduled: (summary: string) => void;
}) {
  const [date, setDate] = useState('2026-12-10');
  const [time, setTime] = useState('10:30');
  const [mode, setMode] = useState<'Online' | 'On-Campus'>('Online');
  const [round, setRound] = useState('Technical Interview Round 1');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Schedule Interview Shortcut"
      subtitle={`${studentName} · ${jobTitle} (${companyName})`}
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex items-center justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[38px]"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            leftIcon={<Calendar className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => {
              onScheduled(
                `Logged interview request (${round}, ${formatIsoDateDisplay(date)} at ${time}, ${mode}) in internal remarks for ${studentName}.`
              );
              onClose();
            }}
            className="min-h-[38px]"
          >
            Log Interview Slot
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-3 text-xs">
        <p className="text-slate-600 leading-relaxed">
          Quickly record a proposed interview slot in this shortlisted candidate&apos;s internal notes
          for coordination with the Interviews desk.
        </p>
        <div>
          <label htmlFor="shortcut-round" className="block font-semibold text-slate-700 mb-1">
            Interview Round
          </label>
          <input
            id="shortcut-round"
            type="text"
            value={round}
            onChange={(e) => setRound(e.target.value)}
            className="w-full min-h-[38px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="shortcut-date" className="block font-semibold text-slate-700 mb-1">
              Date
            </label>
            <input
              id="shortcut-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 px-3 py-1.5 font-mono text-xs"
            />
          </div>
          <div>
            <label htmlFor="shortcut-time" className="block font-semibold text-slate-700 mb-1">
              Time
            </label>
            <input
              id="shortcut-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 px-3 py-1.5 font-mono text-xs"
            />
          </div>
        </div>
        <div>
          <label htmlFor="shortcut-mode" className="block font-semibold text-slate-700 mb-1">
            Mode
          </label>
          <select
            id="shortcut-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as 'Online' | 'On-Campus')}
            className="w-full min-h-[38px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs cursor-pointer"
          >
            <option value="Online">Online (Video Panel)</option>
            <option value="On-Campus">On-Campus (Institute Lab)</option>
          </select>
        </div>
      </div>
    </Modal>
  );
}
