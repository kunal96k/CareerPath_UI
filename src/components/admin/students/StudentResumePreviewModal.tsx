import { Download, FileText, ShieldCheck } from 'lucide-react';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import { formatFileSize, formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { downloadTextFile } from './StudentSharedComponents';

export function buildResumeDownloadContent(student: AdminStudentRecord): string {
  const lines = [
    `CAREERPATH BY TECHNOKRAFT — STUDENT RESUME`,
    `==================================================`,
    `Name: ${student.fullName}`,
    `Student ID: ${student.studentId}`,
    `Email: ${student.email} | Mobile: ${student.mobile}`,
    `Location: ${student.city}, ${student.state}, ${student.country}`,
    `Course: ${student.course} (${student.batch})`,
    ``,
    `SUMMARY`,
    student.resume?.summary ?? 'TechnoKraft Placement Candidate',
    ``,
    `EDUCATION`,
    ...student.education.map(
      (e) => `- ${e.qualification}, ${e.institution} (${e.university}) · ${e.passingYear} · ${e.score}`
    ),
    ``,
    `SKILLS`,
    `- Technical: ${student.skills.technical.join(', ') || 'N/A'}`,
    `- Languages: ${student.skills.languages.join(', ') || 'N/A'}`,
    `- Frameworks & Tools: ${student.skills.frameworksAndTools.join(', ') || 'N/A'}`,
    ``,
    `PROJECTS`,
    ...(student.projects.length > 0
      ? student.projects.map(
          (p) => `- ${p.title} [${p.technologies.join(', ')}]: ${p.description}`
        )
      : ['- No projects listed yet']),
    ``,
    `EXPERIENCE`,
    ...(student.experience.length > 0
      ? student.experience.map(
          (ex) => `- ${ex.role} at ${ex.company} (${ex.duration}): ${ex.description}`
        )
      : ['- Fresher / Academic Capstone Track']),
  ];
  return lines.join('\n');
}

export function StudentResumePreviewModal({
  student,
  onClose,
  onDownloaded,
}: {
  student: AdminStudentRecord | null;
  onClose: () => void;
  onDownloaded?: (fileName: string) => void;
}) {
  if (!student || !student.resume) return null;

  const resume = student.resume;
  const handleDownload = () => {
    downloadTextFile(
      resume.fileName,
      buildResumeDownloadContent(student),
      'application/octet-stream'
    );
    onDownloaded?.(resume.fileName);
  };

  return (
    <Modal
      isOpen={Boolean(student)}
      onClose={onClose}
      title="Resume Preview"
      subtitle={`${resume.fileName} · ${resume.fileType} · ${formatFileSize(resume.fileSizeKb)} · v${resume.version}`}
      maxWidthClass="max-w-2xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <span className="text-[11px] text-slate-500">
            Updated {formatIsoDateDisplay(resume.lastUpdated)} by {resume.uploadedBy}
          </span>
          <div className="flex items-center gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={onClose}
              className="min-h-[40px]"
            >
              Close
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              leftIcon={<Download className="h-4 w-4" />}
              onClick={handleDownload}
              className="min-h-[40px]"
            >
              Download Resume
            </PrimaryButton>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {resume.usedInApplicationsCount > 0 && (
          <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900">
            <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              This version is attached to{' '}
              <strong>{resume.usedInApplicationsCount} submitted job application(s)</strong>. Any
              future replacement archives this copy automatically in Resume History.
            </span>
          </div>
        )}

        {/* Formatted Document Sheet */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">{student.fullName}</h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {student.course} · {student.batch}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {student.email} · {student.mobile} · {student.city}, {student.state}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-600 shrink-0">
              <FileText className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>{student.studentId}</span>
            </div>
          </div>

          <section>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Profile Summary
            </h4>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {resume.summary}
            </p>
          </section>

          <section>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Education
            </h4>
            <div className="mt-1.5 space-y-2">
              {student.education.map((edu) => (
                <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <div>
                    <span className="font-semibold text-slate-900">{edu.qualification}</span>
                    <span className="text-slate-500"> — {edu.institution}</span>
                  </div>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {edu.passingYear} · {edu.score}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Skills
            </h4>
            <div className="mt-1.5 space-y-1 text-xs text-slate-700">
              {student.skills.languages.length > 0 && (
                <p>
                  <strong className="text-slate-900">Languages:</strong>{' '}
                  {student.skills.languages.join(', ')}
                </p>
              )}
              {student.skills.frameworksAndTools.length > 0 && (
                <p>
                  <strong className="text-slate-900">Frameworks &amp; Tools:</strong>{' '}
                  {student.skills.frameworksAndTools.join(', ')}
                </p>
              )}
              {student.skills.technical.length > 0 && (
                <p>
                  <strong className="text-slate-900">Core Technical:</strong>{' '}
                  {student.skills.technical.join(', ')}
                </p>
              )}
            </div>
          </section>

          {student.projects.length > 0 && (
            <section>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Key Projects
              </h4>
              <div className="mt-1.5 space-y-2.5">
                {student.projects.map((proj) => (
                  <div key={proj.id} className="text-xs">
                    <p className="font-semibold text-slate-900">
                      {proj.title}{' '}
                      <span className="font-normal text-slate-500">
                        ({proj.technologies.join(', ')})
                      </span>
                    </p>
                    <p className="mt-0.5 text-slate-600 leading-relaxed">{proj.description}</p>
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
