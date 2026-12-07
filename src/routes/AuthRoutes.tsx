import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminDashboard } from '../pages/AdminDashboard';
import { AdminActiveJobs } from '../pages/admin/AdminActiveJobs';
import { AdminAddCompany } from '../pages/admin/AdminAddCompany';
import { AdminAddPlacement } from '../pages/admin/AdminAddPlacement';
import { AdminAddStudent } from '../pages/admin/AdminAddStudent';
import { AdminAllAnnouncements } from '../pages/admin/AdminAllAnnouncements';
import { AdminAllApplications } from '../pages/admin/AdminAllApplications';
import { AdminAllCompanies } from '../pages/admin/AdminAllCompanies';
import { AdminAllInterviews } from '../pages/admin/AdminAllInterviews';
import { AdminAllJobs } from '../pages/admin/AdminAllJobs';
import { AdminAllStudents } from '../pages/admin/AdminAllStudents';
import { AdminApplicationReports } from '../pages/admin/AdminApplicationReports';
import { AdminAppliedApplications } from '../pages/admin/AdminAppliedApplications';
import { AdminCompanyContacts } from '../pages/admin/AdminCompanyContacts';
import { AdminCompletedInterviews } from '../pages/admin/AdminCompletedInterviews';
import { AdminCreateAnnouncement } from '../pages/admin/AdminCreateAnnouncement';
import { AdminCreateJob } from '../pages/admin/AdminCreateJob';
import { AdminExpiredJobs } from '../pages/admin/AdminExpiredJobs';
import { AdminNotifications } from '../pages/admin/AdminNotifications';
import { AdminOfferedApplications } from '../pages/admin/AdminOfferedApplications';
import { AdminPlacedStudents } from '../pages/admin/AdminPlacedStudents';
import { AdminPlacementOverview } from '../pages/admin/AdminPlacementOverview';
import { AdminPlacementRecords } from '../pages/admin/AdminPlacementRecords';
import { AdminPlacementReports } from '../pages/admin/AdminPlacementReports';
import { AdminRejectedApplications } from '../pages/admin/AdminRejectedApplications';
import { AdminResumeManagement } from '../pages/admin/AdminResumeManagement';
import { AdminScheduleInterview } from '../pages/admin/AdminScheduleInterview';
import { AdminSelectedApplications } from '../pages/admin/AdminSelectedApplications';
import { AdminShortlistedApplications } from '../pages/admin/AdminShortlistedApplications';
import { AdminStudentProfiles } from '../pages/admin/AdminStudentProfiles';
import { AdminStudentReports } from '../pages/admin/AdminStudentReports';
import { AdminStudentVerification } from '../pages/admin/AdminStudentVerification';
import { AdminUnderReviewApplications } from '../pages/admin/AdminUnderReviewApplications';
import { AdminUpcomingInterviews } from '../pages/admin/AdminUpcomingInterviews';
import { ForgotPassword } from '../pages/ForgotPassword';
import { Jobs } from '../pages/Jobs';
import { Login } from '../pages/Login';
import { MyApplications } from '../pages/MyApplications';
import { Notifications } from '../pages/Notifications';
import { ResetPassword } from '../pages/ResetPassword';
import { Signup } from '../pages/Signup';
import { StudentDashboard } from '../pages/StudentDashboard';
import { StudentProfile } from '../pages/StudentProfile';
import { VerifyEmail } from '../pages/VerifyEmail';

export function AuthRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/dashboard" element={<StudentDashboard />} />
      <Route path="/jobs" element={<Jobs />} />
      <Route path="/applications" element={<MyApplications />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/profile" element={<StudentProfile />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/students" element={<AdminAllStudents />} />
      <Route path="/admin/students/add" element={<AdminAddStudent />} />
      <Route path="/admin/students/verification" element={<AdminStudentVerification />} />
      <Route path="/admin/students/profiles" element={<AdminStudentProfiles />} />
      <Route path="/admin/students/resumes" element={<AdminResumeManagement />} />
      <Route path="/admin/companies" element={<AdminAllCompanies />} />
      <Route path="/admin/companies/add" element={<AdminAddCompany />} />
      <Route path="/admin/companies/contacts" element={<AdminCompanyContacts />} />
      <Route path="/admin/jobs" element={<AdminAllJobs />} />
      <Route path="/admin/jobs/create" element={<AdminCreateJob />} />
      <Route path="/admin/jobs/active" element={<AdminActiveJobs />} />
      <Route path="/admin/jobs/expired" element={<AdminExpiredJobs />} />
      <Route path="/admin/applications" element={<AdminAllApplications />} />
      <Route path="/admin/applications/applied" element={<AdminAppliedApplications />} />
      <Route path="/admin/applications/under-review" element={<AdminUnderReviewApplications />} />
      <Route path="/admin/applications/shortlisted" element={<AdminShortlistedApplications />} />
      <Route path="/admin/applications/selected" element={<AdminSelectedApplications />} />
      <Route path="/admin/applications/offered" element={<AdminOfferedApplications />} />
      <Route path="/admin/applications/rejected" element={<AdminRejectedApplications />} />
      <Route path="/admin/interviews" element={<AdminAllInterviews />} />
      <Route path="/admin/interviews/schedule" element={<AdminScheduleInterview />} />
      <Route path="/admin/interviews/upcoming" element={<AdminUpcomingInterviews />} />
      <Route path="/admin/interviews/completed" element={<AdminCompletedInterviews />} />
      <Route path="/admin/placements" element={<AdminPlacementOverview />} />
      <Route path="/admin/placements/students" element={<AdminPlacedStudents />} />
      <Route path="/admin/placements/records" element={<AdminPlacementRecords />} />
      <Route path="/admin/placements/add" element={<AdminAddPlacement />} />
      <Route path="/admin/announcements" element={<AdminAllAnnouncements />} />
      <Route path="/admin/announcements/create" element={<AdminCreateAnnouncement />} />
      <Route path="/admin/reports/students" element={<AdminStudentReports />} />
      <Route path="/admin/reports/applications" element={<AdminApplicationReports />} />
      <Route path="/admin/reports/placements" element={<AdminPlacementReports />} />
      <Route path="/admin/notifications" element={<AdminNotifications />} />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
