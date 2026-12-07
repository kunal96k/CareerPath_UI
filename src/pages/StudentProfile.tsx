import { useEffect, useState } from 'react';
import { StudentLayout } from '../components/layout/StudentLayout';
import { useNotification } from '../hooks/useNotification';
import { ProfileCompletion } from '../components/profile/ProfileCompletion';
import { ProfileHeader } from '../components/profile/ProfileHeader';
import { ProfileSectionNavigation } from '../components/profile/ProfileSectionNavigation';
import { ProfilePreviewModal } from '../components/profile/modals/ProfilePreviewModal';
import { CertificationsSection } from '../components/profile/sections/CertificationsSection';
import { EducationSection } from '../components/profile/sections/EducationSection';
import { ExperienceSection } from '../components/profile/sections/ExperienceSection';
import { PersonalInformation } from '../components/profile/sections/PersonalInformation';
import { ProjectsSection } from '../components/profile/sections/ProjectsSection';
import { ResumeSection } from '../components/profile/sections/ResumeSection';
import { SkillsSection } from '../components/profile/sections/SkillsSection';
import { useStudentProfile } from '../context/StudentProfileContext';
import type { ProfilePersonalInfo, ProfileSectionId } from '../data/studentProfileMockData';

const OBSERVED_SECTIONS: ProfileSectionId[] = [
  'overview',
  'personal',
  'education',
  'skills',
  'projects',
  'certifications',
  'experience',
  'resume',
];

export function StudentProfile() {
  const {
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
  } = useStudentProfile();

  const notify = useNotification();
  const [activeSection, setActiveSection] = useState<ProfileSectionId>('overview');
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  const showStatus = (message: string) => {
    notify.success(message);
  };

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const elements = OBSERVED_SECTIONS.map((id) => document.getElementById(`section-${id}`)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const sectionId = visible[0].target.id.replace('section-', '') as ProfileSectionId;
          setActiveSection(sectionId);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleSelectSection = (sectionId: ProfileSectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(`section-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEditPersonalFromHeader = () => {
    setIsEditingPersonal(true);
    handleSelectSection('personal');
  };

  const handleSavePersonal = (next: ProfilePersonalInfo) => {
    updatePersonalInfo(next);
    setIsEditingPersonal(false);
    showStatus('Personal information updated successfully.');
  };

  const handleDownloadResume = () => {
    if (!profile.resume) {
      handleSelectSection('resume');
      return;
    }

    const link = document.createElement('a');
    if (profile.resume.objectUrl) {
      link.href = profile.resume.objectUrl;
      link.download = profile.resume.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const summaryLines = [
        `${profile.personal.fullName} (${profile.personal.studentId})`,
        `${profile.personal.trainingCourse} · ${profile.personal.batch}`,
        `Email: ${profile.personal.registeredEmail} | Phone: ${profile.personal.primaryMobile}`,
        '',
        'Career Objective:',
        profile.personal.careerObjective,
        '',
        'Skills:',
        profile.skills.map((s) => `${s.name} (${s.proficiency})`).join(', '),
      ];
      const blob = new Blob([summaryLines.join('\n')], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.download = profile.resume.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    showStatus(`Downloading ${profile.resume.fileName}.`);
  };

  return (
    <StudentLayout pageTitle="My Profile" breadcrumbLabel="Career Profile">
      <div className="space-y-5 sm:space-y-6">
        <ProfileHeader
          personal={profile.personal}
          resume={profile.resume}
          completionPercentage={completion.percentage}
          onEditPersonal={handleEditPersonalFromHeader}
          onOpenPreview={() => setPreviewModalOpen(true)}
          onDownloadResume={handleDownloadResume}
          onChangeAvatar={(dataUrl) => {
            updateAvatarUrl(dataUrl);
            showStatus('Profile photo updated.');
          }}
        />

        <div className="flex flex-col lg:flex-row lg:items-start gap-5 lg:gap-6">
          <ProfileSectionNavigation
            activeSection={activeSection}
            completion={completion}
            onSelectSection={handleSelectSection}
          />

          <div className="flex-1 min-w-0 space-y-5 sm:space-y-6">
            <ProfileCompletion
              completion={completion}
              onJumpToSection={handleSelectSection}
            />

            <PersonalInformation
              personal={profile.personal}
              isEditing={isEditingPersonal}
              onStartEdit={() => setIsEditingPersonal(true)}
              onSave={handleSavePersonal}
              onCancel={() => setIsEditingPersonal(false)}
            />

            <EducationSection
              records={profile.education}
              onAdd={(record) => {
                addEducation(record);
                showStatus('Education record added.');
              }}
              onUpdate={(id, record) => {
                updateEducation(id, record);
                showStatus('Education record updated.');
              }}
              onDelete={(id) => {
                deleteEducation(id);
                showStatus('Education record removed.');
              }}
            />

            <SkillsSection
              skills={profile.skills}
              onAddSkill={addSkill}
              onUpdateProficiency={updateSkillProficiency}
              onRemoveSkill={removeSkill}
            />

            <ProjectsSection
              projects={profile.projects}
              onAdd={(record) => {
                addProject(record);
                showStatus('Project added to your portfolio.');
              }}
              onUpdate={(id, record) => {
                updateProject(id, record);
                showStatus('Project details updated.');
              }}
              onDelete={(id) => {
                deleteProject(id);
                showStatus('Project removed from your profile.');
              }}
            />

            <CertificationsSection
              certifications={profile.certifications}
              achievements={profile.achievements}
              onAddCertification={(record) => {
                addCertification(record);
                showStatus('Certification added.');
              }}
              onUpdateCertification={(id, record) => {
                updateCertification(id, record);
                showStatus('Certification updated.');
              }}
              onDeleteCertification={(id) => {
                deleteCertification(id);
                showStatus('Certification removed.');
              }}
              onAddAchievement={(record) => {
                addAchievement(record);
                showStatus('Achievement added.');
              }}
              onUpdateAchievement={(id, record) => {
                updateAchievement(id, record);
                showStatus('Achievement updated.');
              }}
              onDeleteAchievement={(id) => {
                deleteAchievement(id);
                showStatus('Achievement removed.');
              }}
              onNotifyStatus={showStatus}
            />

            <ExperienceSection
              experiences={profile.experiences}
              onAdd={(record) => {
                addExperience(record);
                showStatus('Experience record added.');
              }}
              onUpdate={(id, record) => {
                updateExperience(id, record);
                showStatus('Experience record updated.');
              }}
              onDelete={(id) => {
                deleteExperience(id);
                showStatus('Experience record removed.');
              }}
            />

            <ResumeSection
              resume={profile.resume}
              personal={profile.personal}
              onUploadResume={(nextResume) => {
                uploadResume(nextResume);
                showStatus(`Active resume updated to ${nextResume.fileName}.`);
              }}
              onDeleteResume={() => {
                deleteResume();
                showStatus(
                  'Profile resume removed. Previously submitted job applications keep their own resume copy.'
                );
              }}
              onDownloadResume={handleDownloadResume}
            />
          </div>
        </div>
      </div>

      <ProfilePreviewModal
        isOpen={previewModalOpen}
        profile={profile}
        completionPercentage={completion.percentage}
        onClose={() => setPreviewModalOpen(false)}
      />
    </StudentLayout>
  );
}
