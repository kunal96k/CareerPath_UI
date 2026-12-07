import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { DASHBOARD_STUDENT } from '../data/dashboardMockData';
import {
  INITIAL_STUDENT_PROFILE_DATA,
  type EducationRecord,
  type ProfileAchievement,
  type ProfileCertification,
  type ProfileExperience,
  type ProfilePersonalInfo,
  type ProfileProject,
  type ProfileResumeData,
  type ProfileSkill,
  type SkillCategory,
  type SkillProficiency,
  type StudentProfileData,
} from '../data/studentProfileMockData';
import {
  calculateProfileCompletion,
  type ProfileCompletionSummary,
} from '../utils/profileHelpers';

interface StudentProfileContextValue {
  profile: StudentProfileData;
  completion: ProfileCompletionSummary;
  updatePersonalInfo: (next: ProfilePersonalInfo) => void;
  updateAvatarUrl: (avatarUrl: string) => void;
  addEducation: (record: Omit<EducationRecord, 'id'>) => void;
  updateEducation: (id: string, record: Omit<EducationRecord, 'id'>) => void;
  deleteEducation: (id: string) => void;
  addSkill: (name: string, category: SkillCategory, proficiency: SkillProficiency) => boolean;
  updateSkillProficiency: (id: string, proficiency: SkillProficiency) => void;
  removeSkill: (id: string) => void;
  addProject: (record: Omit<ProfileProject, 'id'>) => void;
  updateProject: (id: string, record: Omit<ProfileProject, 'id'>) => void;
  deleteProject: (id: string) => void;
  addCertification: (record: Omit<ProfileCertification, 'id'>) => void;
  updateCertification: (id: string, record: Omit<ProfileCertification, 'id'>) => void;
  deleteCertification: (id: string) => void;
  addAchievement: (record: Omit<ProfileAchievement, 'id'>) => void;
  updateAchievement: (id: string, record: Omit<ProfileAchievement, 'id'>) => void;
  deleteAchievement: (id: string) => void;
  addExperience: (record: Omit<ProfileExperience, 'id'>) => void;
  updateExperience: (id: string, record: Omit<ProfileExperience, 'id'>) => void;
  deleteExperience: (id: string) => void;
  uploadResume: (resume: ProfileResumeData) => void;
  deleteResume: () => void;
}

const StudentProfileContext = createContext<StudentProfileContextValue | null>(null);

function createInitialProfile(): StudentProfileData {
  return {
    ...INITIAL_STUDENT_PROFILE_DATA,
    personal: {
      ...INITIAL_STUDENT_PROFILE_DATA.personal,
      avatarUrl: DASHBOARD_STUDENT.avatarUrl,
    },
  };
}

export function StudentProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<StudentProfileData>(createInitialProfile);

  const updatePersonalInfo = useCallback((next: ProfilePersonalInfo) => {
    setProfile((prev) => {
      const computedFullName = [next.firstName.trim(), next.lastName.trim()]
        .filter(Boolean)
        .join(' ');
      return {
        ...prev,
        personal: {
          ...next,
          // Registered email is verified & immutable without email verification flow
          registeredEmail: prev.personal.registeredEmail,
          fullName: computedFullName || prev.personal.fullName,
        },
      };
    });
  }, []);

  const updateAvatarUrl = useCallback((avatarUrl: string) => {
    setProfile((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        avatarUrl,
      },
    }));
  }, []);

  const addEducation = useCallback((record: Omit<EducationRecord, 'id'>) => {
    setProfile((prev) => ({
      ...prev,
      education: [{ ...record, id: `edu-${Date.now()}` }, ...prev.education],
    }));
  }, []);

  const updateEducation = useCallback((id: string, record: Omit<EducationRecord, 'id'>) => {
    setProfile((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...record, id } : item)),
    }));
  }, []);

  const deleteEducation = useCallback((id: string) => {
    setProfile((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  }, []);

  const addSkill = useCallback(
    (name: string, category: SkillCategory, proficiency: SkillProficiency): boolean => {
      const trimmed = name.trim();
      if (!trimmed) return false;
      let added = false;
      setProfile((prev) => {
        const exists = prev.skills.some(
          (s) => s.name.toLowerCase() === trimmed.toLowerCase() && s.category === category
        );
        if (exists) return prev;
        added = true;
        return {
          ...prev,
          skills: [
            ...prev.skills,
            { id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: trimmed, category, proficiency },
          ],
        };
      });
      return added;
    },
    []
  );

  const updateSkillProficiency = useCallback((id: string, proficiency: SkillProficiency) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.map((item) => (item.id === id ? { ...item, proficiency } : item)),
    }));
  }, []);

  const removeSkill = useCallback((id: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item.id !== id),
    }));
  }, []);

  const addProject = useCallback((record: Omit<ProfileProject, 'id'>) => {
    setProfile((prev) => ({
      ...prev,
      projects: [{ ...record, id: `proj-${Date.now()}` }, ...prev.projects],
    }));
  }, []);

  const updateProject = useCallback((id: string, record: Omit<ProfileProject, 'id'>) => {
    setProfile((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...record, id } : item)),
    }));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProfile((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }));
  }, []);

  const addCertification = useCallback((record: Omit<ProfileCertification, 'id'>) => {
    setProfile((prev) => ({
      ...prev,
      certifications: [{ ...record, id: `cert-${Date.now()}` }, ...prev.certifications],
    }));
  }, []);

  const updateCertification = useCallback(
    (id: string, record: Omit<ProfileCertification, 'id'>) => {
      setProfile((prev) => ({
        ...prev,
        certifications: prev.certifications.map((item) =>
          item.id === id ? { ...record, id } : item
        ),
      }));
    },
    []
  );

  const deleteCertification = useCallback((id: string) => {
    setProfile((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((item) => item.id !== id),
    }));
  }, []);

  const addAchievement = useCallback((record: Omit<ProfileAchievement, 'id'>) => {
    setProfile((prev) => ({
      ...prev,
      achievements: [{ ...record, id: `ach-${Date.now()}` }, ...prev.achievements],
    }));
  }, []);

  const updateAchievement = useCallback((id: string, record: Omit<ProfileAchievement, 'id'>) => {
    setProfile((prev) => ({
      ...prev,
      achievements: prev.achievements.map((item) => (item.id === id ? { ...record, id } : item)),
    }));
  }, []);

  const deleteAchievement = useCallback((id: string) => {
    setProfile((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((item) => item.id !== id),
    }));
  }, []);

  const addExperience = useCallback((record: Omit<ProfileExperience, 'id'>) => {
    setProfile((prev) => ({
      ...prev,
      experiences: [{ ...record, id: `exp-${Date.now()}` }, ...prev.experiences],
    }));
  }, []);

  const updateExperience = useCallback((id: string, record: Omit<ProfileExperience, 'id'>) => {
    setProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) => (item.id === id ? { ...record, id } : item)),
    }));
  }, []);

  const deleteExperience = useCallback((id: string) => {
    setProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((item) => item.id !== id),
    }));
  }, []);

  const uploadResume = useCallback((resume: ProfileResumeData) => {
    setProfile((prev) => ({
      ...prev,
      resume,
    }));
  }, []);

  const deleteResume = useCallback(() => {
    setProfile((prev) => ({
      ...prev,
      resume: null,
    }));
  }, []);

  const completion = useMemo(() => calculateProfileCompletion(profile), [profile]);

  const value = useMemo<StudentProfileContextValue>(
    () => ({
      profile,
      completion,
      updatePersonalInfo,
      updateAvatarUrl,
      addEducation,
      updateEducation,
      deleteEducation,
      addSkill,
      updateSkillProficiency,
      removeSkill,
      addProject,
      updateProject,
      deleteProject,
      addCertification,
      updateCertification,
      deleteCertification,
      addAchievement,
      updateAchievement,
      deleteAchievement,
      addExperience,
      updateExperience,
      deleteExperience,
      uploadResume,
      deleteResume,
    }),
    [
      profile,
      completion,
      updatePersonalInfo,
      updateAvatarUrl,
      addEducation,
      updateEducation,
      deleteEducation,
      addSkill,
      updateSkillProficiency,
      removeSkill,
      addProject,
      updateProject,
      deleteProject,
      addCertification,
      updateCertification,
      deleteCertification,
      addAchievement,
      updateAchievement,
      deleteAchievement,
      addExperience,
      updateExperience,
      deleteExperience,
      uploadResume,
      deleteResume,
    ]
  );

  return (
    <StudentProfileContext.Provider value={value}>{children}</StudentProfileContext.Provider>
  );
}

export function useStudentProfile(): StudentProfileContextValue {
  const ctx = useContext(StudentProfileContext);
  if (!ctx) {
    throw new Error('useStudentProfile must be used within a StudentProfileProvider');
  }
  return ctx;
}
