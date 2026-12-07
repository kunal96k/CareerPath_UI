import React, { createContext, useContext, useState } from 'react';
import {
  SEEDED_ADMIN_JOBS,
  type AdminJobRecord,
  type AdminJobStatus,
  type JobEmploymentType,
  type JobExperienceLevel,
  type JobSalaryPeriod,
  type JobSalaryType,
  type JobSalaryVisibility,
  type JobVisibilityScope,
  type JobWorkMode,
} from '../data/adminJobsMockData';
import { JOBS_REFERENCE_DATE } from '../utils/adminJobsHelpers';
import { sanitizePlainText } from '../utils/inputSecurity';

export interface SaveJobPayload {
  title: string;
  companyId: string;
  department: string;
  category: string;
  employmentType: JobEmploymentType;
  workMode: JobWorkMode;
  openPositions: number;
  location: string;
  summary: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  requiredQualifications: string;
  educationalRequirements: string;
  experienceLevel: JobExperienceLevel;
  experienceRequirements: string;
  salaryType: JobSalaryType;
  salaryMin: string;
  salaryMax: string;
  salaryPeriod: JobSalaryPeriod;
  salaryVisibility: JobSalaryVisibility;
  benefits: string[];
  additionalCompensation: string;
  eligibleCourses: string[];
  eligibleBatches: string[];
  minimumQualification: string;
  minimumScore: string;
  maxBacklogs: string;
  additionalEligibilityInstructions: string;
  applicationStartDate: string;
  applicationDeadline: string;
  selectionProcess: string[];
  requiredDocuments: string[];
  applicationInstructions: string;
  applicationContact: string;
  externalApplicationUrl: string;
  status: AdminJobStatus;
  featured: boolean;
  visibility: JobVisibilityScope;
  applicationsEnabled: boolean;
}

interface AdminJobsContextValue {
  jobs: AdminJobRecord[];
  getJobById: (id: string) => AdminJobRecord | undefined;
  createJob: (payload: SaveJobPayload) => AdminJobRecord;
  updateJob: (jobId: string, payload: SaveJobPayload) => void;
  publishJob: (jobId: string) => void;
  pauseJob: (jobId: string) => void;
  closeJob: (jobId: string) => void;
  reopenJob: (jobId: string, newDeadline: string) => void;
  archiveJob: (jobId: string) => void;
  duplicateJob: (jobId: string) => AdminJobRecord | null;
  deleteJob: (jobId: string) => void;
}

const AdminJobsContext = createContext<AdminJobsContextValue | undefined>(undefined);

function cleanList(items: string[]): string[] {
  return items.map((item) => sanitizePlainText(item)).filter(Boolean);
}

export function AdminJobsProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<AdminJobRecord[]>(SEEDED_ADMIN_JOBS);

  const getJobById = (id: string) => jobs.find((j) => j.id === id);

  const createJob = (payload: SaveJobPayload): AdminJobRecord => {
    const nextNum = jobs.length + 1;
    const newJob: AdminJobRecord = {
      id: `job-${Date.now()}`,
      jobCode: `TK-JOB-2026-${String(nextNum).padStart(2, '0')}`,
      title: sanitizePlainText(payload.title),
      companyId: payload.companyId,
      department: sanitizePlainText(payload.department),
      category: sanitizePlainText(payload.category),
      employmentType: payload.employmentType,
      workMode: payload.workMode,
      openPositions: Math.max(1, payload.openPositions),
      location: sanitizePlainText(payload.location),
      summary: sanitizePlainText(payload.summary, { multiline: true }),
      description: sanitizePlainText(payload.description, { multiline: true }),
      responsibilities: cleanList(payload.responsibilities),
      requiredSkills: cleanList(payload.requiredSkills),
      preferredSkills: cleanList(payload.preferredSkills),
      requiredQualifications: sanitizePlainText(payload.requiredQualifications),
      educationalRequirements: sanitizePlainText(payload.educationalRequirements),
      experienceLevel: payload.experienceLevel,
      experienceRequirements: sanitizePlainText(payload.experienceRequirements),
      salaryType: payload.salaryType,
      salaryMin: payload.salaryMin.trim(),
      salaryMax: payload.salaryMax.trim(),
      salaryPeriod: payload.salaryPeriod,
      salaryVisibility: payload.salaryVisibility,
      benefits: cleanList(payload.benefits),
      additionalCompensation: sanitizePlainText(payload.additionalCompensation),
      eligibleCourses: [...payload.eligibleCourses],
      eligibleBatches: [...payload.eligibleBatches],
      minimumQualification: sanitizePlainText(payload.minimumQualification),
      minimumScore: sanitizePlainText(payload.minimumScore),
      maxBacklogs: sanitizePlainText(payload.maxBacklogs),
      additionalEligibilityInstructions: sanitizePlainText(
        payload.additionalEligibilityInstructions,
        { multiline: true }
      ),
      applicationStartDate: payload.applicationStartDate,
      applicationDeadline: payload.applicationDeadline,
      selectionProcess: cleanList(payload.selectionProcess),
      requiredDocuments: cleanList(payload.requiredDocuments),
      applicationInstructions: sanitizePlainText(payload.applicationInstructions, {
        multiline: true,
      }),
      applicationContact: sanitizePlainText(payload.applicationContact),
      externalApplicationUrl: payload.externalApplicationUrl.trim(),
      status: payload.status,
      featured: payload.featured,
      visibility: payload.visibility,
      applicationsEnabled: payload.applicationsEnabled,
      archived: false,
      applicationsCount: 0,
      createdDate: JOBS_REFERENCE_DATE,
      lastUpdated: JOBS_REFERENCE_DATE,
      publishedDate: payload.status === 'Published' ? JOBS_REFERENCE_DATE : '',
      createdBy: 'Kunal Patil',
    };

    setJobs((prev) => [newJob, ...prev]);
    return newJob;
  };

  const updateJob = (jobId: string, payload: SaveJobPayload) => {
    setJobs((prev) =>
      prev.map((job) => {
        if (job.id !== jobId) return job;
        const becomingPublished = payload.status === 'Published' && !job.publishedDate;
        return {
          ...job,
          title: sanitizePlainText(payload.title),
          companyId: payload.companyId,
          department: sanitizePlainText(payload.department),
          category: sanitizePlainText(payload.category),
          employmentType: payload.employmentType,
          workMode: payload.workMode,
          openPositions: Math.max(1, payload.openPositions),
          location: sanitizePlainText(payload.location),
          summary: sanitizePlainText(payload.summary, { multiline: true }),
          description: sanitizePlainText(payload.description, { multiline: true }),
          responsibilities: cleanList(payload.responsibilities),
          requiredSkills: cleanList(payload.requiredSkills),
          preferredSkills: cleanList(payload.preferredSkills),
          requiredQualifications: sanitizePlainText(payload.requiredQualifications),
          educationalRequirements: sanitizePlainText(payload.educationalRequirements),
          experienceLevel: payload.experienceLevel,
          experienceRequirements: sanitizePlainText(payload.experienceRequirements),
          salaryType: payload.salaryType,
          salaryMin: payload.salaryMin.trim(),
          salaryMax: payload.salaryMax.trim(),
          salaryPeriod: payload.salaryPeriod,
          salaryVisibility: payload.salaryVisibility,
          benefits: cleanList(payload.benefits),
          additionalCompensation: sanitizePlainText(payload.additionalCompensation),
          eligibleCourses: [...payload.eligibleCourses],
          eligibleBatches: [...payload.eligibleBatches],
          minimumQualification: sanitizePlainText(payload.minimumQualification),
          minimumScore: sanitizePlainText(payload.minimumScore),
          maxBacklogs: sanitizePlainText(payload.maxBacklogs),
          additionalEligibilityInstructions: sanitizePlainText(
            payload.additionalEligibilityInstructions,
            { multiline: true }
          ),
          applicationStartDate: payload.applicationStartDate,
          applicationDeadline: payload.applicationDeadline,
          selectionProcess: cleanList(payload.selectionProcess),
          requiredDocuments: cleanList(payload.requiredDocuments),
          applicationInstructions: sanitizePlainText(payload.applicationInstructions, {
            multiline: true,
          }),
          applicationContact: sanitizePlainText(payload.applicationContact),
          externalApplicationUrl: payload.externalApplicationUrl.trim(),
          status: payload.status,
          featured: payload.featured,
          visibility: payload.visibility,
          applicationsEnabled: payload.applicationsEnabled,
          lastUpdated: JOBS_REFERENCE_DATE,
          publishedDate: becomingPublished ? JOBS_REFERENCE_DATE : job.publishedDate,
        };
      })
    );
  };

  const publishJob = (jobId: string) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId
          ? {
              ...job,
              status: 'Published',
              applicationsEnabled: true,
              publishedDate: job.publishedDate || JOBS_REFERENCE_DATE,
              lastUpdated: JOBS_REFERENCE_DATE,
              expiryReason: undefined,
            }
          : job
      )
    );
  };

  const pauseJob = (jobId: string) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId
          ? {
              ...job,
              status: 'Paused',
              applicationsEnabled: false,
              lastUpdated: JOBS_REFERENCE_DATE,
            }
          : job
      )
    );
  };

  const closeJob = (jobId: string) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId
          ? {
              ...job,
              status: 'Closed',
              applicationsEnabled: false,
              lastUpdated: JOBS_REFERENCE_DATE,
            }
          : job
      )
    );
  };

  const reopenJob = (jobId: string, newDeadline: string) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId
          ? {
              ...job,
              status: 'Published',
              applicationsEnabled: true,
              applicationDeadline: newDeadline,
              publishedDate: job.publishedDate || JOBS_REFERENCE_DATE,
              lastUpdated: JOBS_REFERENCE_DATE,
              expiryReason: undefined,
            }
          : job
      )
    );
  };

  const archiveJob = (jobId: string) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId
          ? {
              ...job,
              archived: true,
              applicationsEnabled: false,
              lastUpdated: JOBS_REFERENCE_DATE,
            }
          : job
      )
    );
  };

  const duplicateJob = (jobId: string): AdminJobRecord | null => {
    const source = jobs.find((j) => j.id === jobId);
    if (!source) return null;
    const nextNum = jobs.length + 1;
    const copy: AdminJobRecord = {
      ...source,
      id: `job-${Date.now()}`,
      jobCode: `TK-JOB-2026-${String(nextNum).padStart(2, '0')}`,
      title: `${source.title} (Copy)`,
      status: 'Draft',
      archived: false,
      applicationsEnabled: true,
      applicationsCount: 0,
      createdDate: JOBS_REFERENCE_DATE,
      lastUpdated: JOBS_REFERENCE_DATE,
      publishedDate: '',
      expiryReason: undefined,
    };
    setJobs((prev) => [copy, ...prev]);
    return copy;
  };

  const deleteJob = (jobId: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  };

  return (
    <AdminJobsContext.Provider
      value={{
        jobs,
        getJobById,
        createJob,
        updateJob,
        publishJob,
        pauseJob,
        closeJob,
        reopenJob,
        archiveJob,
        duplicateJob,
        deleteJob,
      }}
    >
      {children}
    </AdminJobsContext.Provider>
  );
}

export function useAdminJobs() {
  const ctx = useContext(AdminJobsContext);
  if (!ctx) {
    throw new Error('useAdminJobs must be used within AdminJobsProvider');
  }
  return ctx;
}
