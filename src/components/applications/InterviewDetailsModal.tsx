import { useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  MapPin,
  Phone,
  UserCheck,
  Video,
} from 'lucide-react';
import type { StudentApplication } from '../../data/applicationsMockData';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';

interface InterviewDetailsModalProps {
  application: StudentApplication | null;
  onClose: () => void;
}

export function InterviewDetailsModal({ application, onClose }: InterviewDetailsModalProps) {
  const [copied, setCopied] = useState(false);
  const interview = application?.interview;

  const handleCopyLink = () => {
    if (!interview?.meetingLink) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(interview.meetingLink).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Modal
      isOpen={Boolean(application && interview)}
      onClose={onClose}
      title="Interview Details"
      subtitle={
        application ? `${application.company} · ${application.designation}` : undefined
      }
      maxWidthClass="max-w-xl"
      fullScreenMobile
      footer={
        <PrimaryButton
          type="button"
          fullWidth={false}
          onClick={onClose}
          className="w-full sm:w-auto"
        >
          Close
        </PrimaryButton>
      }
    >
      {application && interview && (
        <div className="space-y-5">
          {/* Status Banner */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 ${
              interview.status === 'Upcoming'
                ? 'border-indigo-200/80 bg-indigo-50/70 text-indigo-900'
                : 'border-emerald-200/80 bg-emerald-50/70 text-emerald-900'
            }`}
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
              {interview.status === 'Upcoming' ? (
                <Clock className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
              )}
              <span>
                {interview.status === 'Upcoming'
                  ? 'Upcoming Interview Scheduled'
                  : 'Interview Round Completed'}
              </span>
            </div>
            <span className="font-mono text-xs font-semibold">{interview.mode} Mode</span>
          </div>

          {/* Schedule Summary */}
          <dl className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100 text-xs sm:text-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-4 py-3">
              <dt className="text-slate-500">Interview Round</dt>
              <dd className="font-semibold text-slate-900 sm:text-right">{interview.round}</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-4 py-3">
              <dt className="inline-flex items-center gap-1.5 text-slate-500">
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Date &amp; Time
              </dt>
              <dd className="font-mono text-xs font-semibold text-slate-900 sm:text-right">
                {interview.date} · {interview.time}
              </dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-4 py-3">
              <dt className="inline-flex items-center gap-1.5 text-slate-500">
                {interview.mode === 'Online' ? (
                  <Video className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                ) : (
                  <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                )}
                Interview Mode
              </dt>
              <dd className="font-medium text-slate-800 sm:text-right">{interview.mode}</dd>
            </div>

            {interview.meetingLink && (
              <div className="px-4 py-3 space-y-2">
                <dt className="text-xs text-slate-500">
                  Meeting Link <span className="text-slate-400">(Mock Prototype URL)</span>
                </dt>
                <dd className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                  <span className="font-mono text-xs text-indigo-700 break-all">
                    {interview.meetingLink}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </dd>
              </div>
            )}

            {interview.location && (
              <div className="px-4 py-3 space-y-1">
                <dt className="text-xs text-slate-500">Interview Venue</dt>
                <dd className="font-medium text-slate-900">{interview.location}</dd>
              </div>
            )}
          </dl>

          {/* HR Contact Information */}
          <section className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              HR Contact Information
            </h3>
            <p className="text-sm font-semibold text-slate-900">{interview.hrContactName}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {interview.hrContactEmail}
              </span>
              {interview.hrContactPhone && (
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {interview.hrContactPhone}
                </span>
              )}
            </div>
          </section>

          {/* Instructions & Preparation Notes */}
          <div className="grid grid-cols-1 gap-4">
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Interview Instructions
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                {interview.instructions.map((item) => (
                  <li key={item} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Preparation Notes
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                {interview.preparationNotes.map((note) => (
                  <li key={note} className="leading-relaxed">
                    {note}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </Modal>
  );
}
