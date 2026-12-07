import React, { createContext, useContext, useState } from 'react';
import {
  INITIAL_ADMIN_STUDENTS,
  type AdminStudentRecord,
  type StudentAccountStatus,
  type StudentCertificationEntry,
  type StudentEducationEntry,
  type StudentExperienceEntry,
  type StudentProjectEntry,
  type StudentSkillsGroup,
  type StudentVerificationStatus,
} from '../data/adminStudentsMockData';
import {
  deriveStudentInitials,
  pickAvatarTint,
  type StudentFormValues,
} from '../utils/adminStudentsHelpers';
import { sanitizePlainText } from '../utils/inputSecurity';

export interface ProfileEditPayload {
  fullName: string;
  dob: string;
  gender: AdminStudentRecord['gender'];
  email: string;
  mobile: string;
  alternateMobile: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  course: string;
  batch: string;
  education: StudentEducationEntry[];
  skills: StudentSkillsGroup;
  projects: StudentProjectEntry[];
  certifications: StudentCertificationEntry[];
  experience: StudentExperienceEntry[];
}

export interface ResumeUploadPayload {
  fileName: string;
  fileType: 'PDF' | 'DOC' | 'DOCX';
  fileSizeKb: number;
  note: string;
}

interface AdminStudentsContextValue {
  students: AdminStudentRecord[];
  draftStudent: StudentFormValues | null;
  saveDraftStudent: (values: StudentFormValues | null) => void;
  addStudent: (values: StudentFormValues) => AdminStudentRecord;
  updateStudentFromForm: (id: string, values: StudentFormValues) => AdminStudentRecord | null;
  deleteStudent: (id: string) => void;
  toggleAccountStatus: (id: string) => StudentAccountStatus | null;
  updateStudentStatuses: (
    id: string,
    updates: {
      accountStatus?: StudentAccountStatus;
      verificationStatus?: StudentVerificationStatus;
      remarks?: string;
    }
  ) => void;
  approveVerification: (id: string, remarks?: string) => void;
  rejectVerification: (id: string, reason: string, remarks?: string) => void;
  requestVerificationInfo: (id: string, infoNote: string, remarks?: string) => void;
  saveVerificationRemarks: (id: string, remarks: string) => void;
  updateStudentProfile: (id: string, payload: ProfileEditPayload) => void;
  uploadOrReplaceResume: (id: string, payload: ResumeUploadPayload) => void;
}

const AdminStudentsContext = createContext<AdminStudentsContextValue | null>(null);

function todayIsoDate(): string {
  return '2026-12-06';
}

export function AdminStudentsProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<AdminStudentRecord[]>(INITIAL_ADMIN_STUDENTS);
  const [draftStudent, setDraftStudent] = useState<StudentFormValues | null>(null);

  const saveDraftStudent = (values: StudentFormValues | null) => {
    setDraftStudent(values);
  };

  const addStudent = (values: StudentFormValues): AdminStudentRecord => {
    const firstName = sanitizePlainText(values.firstName);
    const middleName = sanitizePlainText(values.middleName);
    const lastName = sanitizePlainText(values.lastName);
    const fullName = [firstName, middleName, lastName].filter(Boolean).join(' ');
    const id = `stu-${Date.now()}`;
    const today = todayIsoDate();

    const newRecord: AdminStudentRecord = {
      id,
      studentId: sanitizePlainText(values.studentId),
      firstName,
      middleName,
      lastName,
      fullName,
      initials: deriveStudentInitials(firstName, lastName),
      avatarTint: pickAvatarTint(fullName || values.studentId),
      avatarUrl: values.avatarUrl || undefined,
      dob: values.dob,
      gender: values.gender,
      email: sanitizePlainText(values.email).toLowerCase(),
      mobile: values.mobile.replace(/\D/g, ''),
      alternateMobile: values.alternateMobile.replace(/\D/g, ''),
      address: sanitizePlainText(values.address),
      city: sanitizePlainText(values.city),
      state: sanitizePlainText(values.state),
      pinCode: values.pinCode.replace(/\D/g, '').slice(0, 6),
      country: sanitizePlainText(values.country),
      course: sanitizePlainText(values.course),
      batch: sanitizePlainText(values.batch),
      enrollmentDate: values.enrollmentDate,
      completionDate: values.completionDate,
      qualification: sanitizePlainText(values.qualification),
      college: sanitizePlainText(values.college),
      accountStatus: values.accountActivated ? values.accountStatus : 'Inactive',
      verificationStatus: values.verificationStatus,
      registrationSource: values.registrationSource,
      registrationDate: today,
      accountActivated: values.accountActivated,
      submittedDocuments: [
        {
          id: `doc-${Date.now()}-1`,
          name: `Registration_Record_${values.studentId}.pdf`,
          category: 'Institute ID',
          fileType: 'PDF',
          fileSizeKb: 185,
          uploadedDate: today,
          status: values.verificationStatus === 'Verified' ? 'Verified' : 'Submitted',
        },
      ],
      verificationHistory:
        values.verificationStatus === 'Verified'
          ? [
              {
                id: `vh-${Date.now()}`,
                date: today,
                actor: 'Kunal Patil',
                action: 'Verified at Registration',
                status: 'Verified',
                remarks: 'Student registered and verified via Admin Portal.',
              },
            ]
          : [],
      internalRemarks: 'Registered through Admin Students module.',
      education: [
        {
          id: `edu-${Date.now()}`,
          qualification: sanitizePlainText(values.qualification),
          institution: sanitizePlainText(values.college),
          university: sanitizePlainText(values.college),
          passingYear: values.completionDate ? values.completionDate.slice(0, 4) : '2026',
          score: 'In Progress',
        },
      ],
      skills: {
        technical: [],
        languages: [],
        frameworksAndTools: [],
        other: [],
      },
      projects: [],
      certifications: [],
      experience: [],
      resume: null,
      resumeHistory: [],
    };

    setStudents((prev) => [newRecord, ...prev]);
    setDraftStudent(null);
    return newRecord;
  };

  const updateStudentFromForm = (
    id: string,
    values: StudentFormValues
  ): AdminStudentRecord | null => {
    const firstName = sanitizePlainText(values.firstName);
    const middleName = sanitizePlainText(values.middleName);
    const lastName = sanitizePlainText(values.lastName);
    const fullName = [firstName, middleName, lastName].filter(Boolean).join(' ');

    let updated: AdminStudentRecord | null = null;
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== id) return student;
        updated = {
          ...student,
          studentId: sanitizePlainText(values.studentId),
          firstName,
          middleName,
          lastName,
          fullName,
          initials: deriveStudentInitials(firstName, lastName),
          avatarUrl: values.avatarUrl || undefined,
          dob: values.dob,
          gender: values.gender,
          email: sanitizePlainText(values.email).toLowerCase(),
          mobile: values.mobile.replace(/\D/g, ''),
          alternateMobile: values.alternateMobile.replace(/\D/g, ''),
          address: sanitizePlainText(values.address),
          city: sanitizePlainText(values.city),
          state: sanitizePlainText(values.state),
          pinCode: values.pinCode.replace(/\D/g, '').slice(0, 6),
          country: sanitizePlainText(values.country),
          course: sanitizePlainText(values.course),
          batch: sanitizePlainText(values.batch),
          enrollmentDate: values.enrollmentDate,
          completionDate: values.completionDate,
          qualification: sanitizePlainText(values.qualification),
          college: sanitizePlainText(values.college),
          accountStatus: values.accountActivated ? values.accountStatus : 'Inactive',
          verificationStatus: values.verificationStatus,
          registrationSource: values.registrationSource,
          accountActivated: values.accountActivated,
        };
        return updated;
      })
    );
    return updated;
  };

  const deleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((student) => student.id !== id));
  };

  const toggleAccountStatus = (id: string): StudentAccountStatus | null => {
    let nextStatus: StudentAccountStatus | null = null;
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== id) return student;
        nextStatus = student.accountStatus === 'Active' ? 'Inactive' : 'Active';
        return {
          ...student,
          accountStatus: nextStatus,
          accountActivated: nextStatus === 'Active',
        };
      })
    );
    return nextStatus;
  };

  const updateStudentStatuses = (
    id: string,
    updates: {
      accountStatus?: StudentAccountStatus;
      verificationStatus?: StudentVerificationStatus;
      remarks?: string;
    }
  ) => {
    const today = todayIsoDate();
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== id) return student;
        const nextAccount = updates.accountStatus ?? student.accountStatus;
        const nextVerification = updates.verificationStatus ?? student.verificationStatus;
        const statusChanged = nextVerification !== student.verificationStatus;
        const cleanRemarks = updates.remarks ? sanitizePlainText(updates.remarks, { multiline: true }) : '';

        return {
          ...student,
          accountStatus: nextAccount,
          accountActivated: nextAccount === 'Active',
          verificationStatus: nextVerification,
          internalRemarks: cleanRemarks || student.internalRemarks,
          verificationHistory: statusChanged
            ? [
                {
                  id: `vh-${Date.now()}`,
                  date: today,
                  actor: 'Kunal Patil',
                  action: `Verification status changed to ${nextVerification}`,
                  status: nextVerification,
                  remarks: cleanRemarks || 'Updated from Student Profile status manager.',
                },
                ...student.verificationHistory,
              ]
            : student.verificationHistory,
        };
      })
    );
  };

  const approveVerification = (id: string, remarks?: string) => {
    const today = todayIsoDate();
    const cleanRemarks = remarks
      ? sanitizePlainText(remarks, { multiline: true })
      : 'Documents and academic eligibility verified.';

    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== id) return student;
        return {
          ...student,
          // Keep accountStatus strictly independent from verificationStatus
          verificationStatus: 'Verified',
          rejectionReason: undefined,
          requestedInfoNote: undefined,
          internalRemarks: cleanRemarks,
          submittedDocuments: student.submittedDocuments.map((doc) => ({
            ...doc,
            status: 'Verified',
          })),
          verificationHistory: [
            {
              id: `vh-${Date.now()}`,
              date: today,
              actor: 'Kunal Patil',
              action: 'Verification Approved',
              status: 'Verified',
              remarks: cleanRemarks,
            },
            ...student.verificationHistory,
          ],
        };
      })
    );
  };

  const rejectVerification = (id: string, reason: string, remarks?: string) => {
    const today = todayIsoDate();
    const cleanReason = sanitizePlainText(reason, { multiline: true });
    const cleanRemarks = remarks ? sanitizePlainText(remarks, { multiline: true }) : cleanReason;

    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== id) return student;
        return {
          ...student,
          verificationStatus: 'Rejected',
          rejectionReason: cleanReason,
          internalRemarks: cleanRemarks,
          verificationHistory: [
            {
              id: `vh-${Date.now()}`,
              date: today,
              actor: 'Kunal Patil',
              action: 'Verification Rejected',
              status: 'Rejected',
              remarks: cleanReason,
            },
            ...student.verificationHistory,
          ],
        };
      })
    );
  };

  const requestVerificationInfo = (id: string, infoNote: string, remarks?: string) => {
    const today = todayIsoDate();
    const cleanInfo = sanitizePlainText(infoNote, { multiline: true });
    const cleanRemarks = remarks ? sanitizePlainText(remarks, { multiline: true }) : cleanInfo;

    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== id) return student;
        return {
          ...student,
          verificationStatus: 'Under Review',
          requestedInfoNote: cleanInfo,
          internalRemarks: cleanRemarks,
          verificationHistory: [
            {
              id: `vh-${Date.now()}`,
              date: today,
              actor: 'Kunal Patil',
              action: 'Requested Additional Information',
              status: 'Under Review',
              remarks: cleanInfo,
            },
            ...student.verificationHistory,
          ],
        };
      })
    );
  };

  const saveVerificationRemarks = (id: string, remarks: string) => {
    const today = todayIsoDate();
    const cleanRemarks = sanitizePlainText(remarks, { multiline: true });

    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== id) return student;
        return {
          ...student,
          internalRemarks: cleanRemarks,
          verificationHistory: [
            {
              id: `vh-${Date.now()}`,
              date: today,
              actor: 'Kunal Patil',
              action: 'Internal Remarks Added',
              status: student.verificationStatus,
              remarks: cleanRemarks,
            },
            ...student.verificationHistory,
          ],
        };
      })
    );
  };

  const updateStudentProfile = (id: string, payload: ProfileEditPayload) => {
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== id) return student;
        const nameParts = sanitizePlainText(payload.fullName).split(/\s+/).filter(Boolean);
        const firstName = nameParts[0] ?? student.firstName;
        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : student.lastName;
        const middleName = nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : '';
        const fullName = nameParts.join(' ') || student.fullName;

        return {
          ...student,
          firstName,
          middleName,
          lastName,
          fullName,
          initials: deriveStudentInitials(firstName, lastName),
          dob: payload.dob,
          gender: payload.gender,
          email: sanitizePlainText(payload.email).toLowerCase(),
          mobile: payload.mobile.replace(/\D/g, ''),
          alternateMobile: payload.alternateMobile.replace(/\D/g, ''),
          address: sanitizePlainText(payload.address),
          city: sanitizePlainText(payload.city),
          state: sanitizePlainText(payload.state),
          pinCode: payload.pinCode.replace(/\D/g, '').slice(0, 6),
          country: sanitizePlainText(payload.country),
          course: sanitizePlainText(payload.course),
          batch: sanitizePlainText(payload.batch),
          education: payload.education,
          skills: payload.skills,
          projects: payload.projects,
          certifications: payload.certifications,
          experience: payload.experience,
        };
      })
    );
  };

  const uploadOrReplaceResume = (id: string, payload: ResumeUploadPayload) => {
    const today = todayIsoDate();
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== id) return student;
        const nextVersion = (student.resume?.version ?? 0) + 1;
        const cleanFileName = sanitizePlainText(payload.fileName);
        const cleanNote =
          sanitizePlainText(payload.note) ||
          (student.resume
            ? `Replaced active resume (v${student.resume.version} preserved for historical applications).`
            : 'Uploaded by Admin Placement Cell.');

        const newHistoryItem = {
          id: `rh-${Date.now()}`,
          version: nextVersion,
          fileName: cleanFileName,
          fileType: payload.fileType,
          fileSizeKb: payload.fileSizeKb,
          uploadedDate: today,
          uploadedBy: 'Admin' as const,
          usedInApplicationsCount: 0,
          note: cleanNote,
        };

        return {
          ...student,
          resume: {
            fileName: cleanFileName,
            fileType: payload.fileType,
            fileSizeKb: payload.fileSizeKb,
            lastUpdated: today,
            uploadedBy: 'Admin',
            version: nextVersion,
            usedInApplicationsCount: 0,
            summary: `${student.course} candidate (${student.batch}) — updated resume uploaded via Admin Resume Management.`,
          },
          // Preserve all previous versions intact so previously submitted application resumes are never overwritten
          resumeHistory: [newHistoryItem, ...student.resumeHistory],
        };
      })
    );
  };

  return (
    <AdminStudentsContext.Provider
      value={{
        students,
        draftStudent,
        saveDraftStudent,
        addStudent,
        updateStudentFromForm,
        deleteStudent,
        toggleAccountStatus,
        updateStudentStatuses,
        approveVerification,
        rejectVerification,
        requestVerificationInfo,
        saveVerificationRemarks,
        updateStudentProfile,
        uploadOrReplaceResume,
      }}
    >
      {children}
    </AdminStudentsContext.Provider>
  );
}

export function useAdminStudents(): AdminStudentsContextValue {
  const ctx = useContext(AdminStudentsContext);
  if (!ctx) {
    throw new Error('useAdminStudents must be used inside AdminStudentsProvider');
  }
  return ctx;
}
