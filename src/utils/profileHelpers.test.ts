import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STUDENT_PROFILE_DATA } from '../data/studentProfileMockData';
import {
  calculateProfileCompletion,
  formatDisplayDate,
  formatMonthYear,
  MAX_RESUME_FILE_SIZE_BYTES,
  validateEducationRecord,
  validateExperienceRecord,
  validatePersonalInfo,
  validateProjectRecord,
  validateResumeFile,
} from './profileHelpers';

test('calculateProfileCompletion returns 100% when all mandatory sections are filled and does not penalize empty experience', () => {
  const full = calculateProfileCompletion(INITIAL_STUDENT_PROFILE_DATA);
  assert.equal(full.percentage, 100);
  assert.equal(full.pendingCount, 0);

  const noExperience = calculateProfileCompletion({
    ...INITIAL_STUDENT_PROFILE_DATA,
    experiences: [],
  });
  assert.equal(noExperience.percentage, 100);
  assert.equal(noExperience.pendingCount, 0);
  const expSection = noExperience.sections.find((s) => s.id === 'experience');
  assert.equal(expSection?.status, 'optional');
});

test('calculateProfileCompletion drops dynamically when resume, projects, or education are removed', () => {
  const withoutResume = calculateProfileCompletion({
    ...INITIAL_STUDENT_PROFILE_DATA,
    resume: null,
  });
  assert.equal(withoutResume.percentage, 85);
  assert.equal(withoutResume.pendingCount, 1);

  const withoutEduAndCerts = calculateProfileCompletion({
    ...INITIAL_STUDENT_PROFILE_DATA,
    education: [],
    certifications: [],
  });
  assert.equal(withoutEduAndCerts.percentage, 70);
  assert.equal(withoutEduAndCerts.pendingCount, 2);
});

test('validatePersonalInfo catches missing fields, bad PIN, and invalid optional email', () => {
  const valid = validatePersonalInfo(INITIAL_STUDENT_PROFILE_DATA.personal);
  assert.equal(Object.keys(valid).length, 0);

  const invalid = validatePersonalInfo({
    ...INITIAL_STUDENT_PROFILE_DATA.personal,
    firstName: '',
    pinCode: '123',
    alternativeEmail: 'not-an-email',
  });
  assert.ok(invalid.firstName);
  assert.ok(invalid.pinCode);
  assert.ok(invalid.alternativeEmail);
});

test('validateEducationRecord, validateProjectRecord, and validateExperienceRecord enforce required rules', () => {
  const badEdu = validateEducationRecord({
    qualification: 'Undergraduate',
    degreeName: 'B.Tech',
    specialization: 'CSE',
    collegeName: 'MTI',
    universityBoard: 'VTU',
    startYear: '2025',
    passingYear: '2023',
    score: '8.5',
    status: 'Completed',
  });
  assert.ok(badEdu.passingYear);

  const badProj = validateProjectRecord({
    title: '',
    description: 'Too short',
    technologies: [],
    projectType: 'Academic',
    startDate: '',
    endDate: '',
    githubUrl: 'invalid-url',
  });
  assert.ok(badProj.title);
  assert.ok(badProj.description);
  assert.ok(badProj.technologies);
  assert.ok(badProj.githubUrl);

  const validCurrentExp = validateExperienceRecord({
    organization: 'Acme Corp',
    designation: 'Software Intern',
    employmentType: 'Internship',
    startDate: '2026-06',
    endDate: '',
    currentlyWorking: true,
    location: 'Bengaluru',
    description: 'Working on backend REST APIs and automated testing.',
    responsibilities: [],
    technologies: ['Java'],
  });
  assert.equal(Object.keys(validCurrentExp).length, 0);
});

test('validateResumeFile enforces PDF-only format and 5 MB limit', () => {
  assert.equal(
    validateResumeFile({ name: 'Resume.pdf', type: 'application/pdf', size: 220_000 }).valid,
    true
  );
  assert.equal(
    validateResumeFile({ name: 'Resume.docx', type: 'application/msword', size: 120_000 }).valid,
    false
  );
  assert.equal(
    validateResumeFile({
      name: 'Huge.pdf',
      type: 'application/pdf',
      size: MAX_RESUME_FILE_SIZE_BYTES + 1,
    }).valid,
    false
  );
});

test('date formatting helpers render clean human-readable dates', () => {
  assert.equal(formatMonthYear('2026-09'), 'Sep 2026');
  assert.equal(formatMonthYear('Present'), 'Present');
  assert.equal(formatDisplayDate('2003-05-14'), 'May 14, 2003');
});
