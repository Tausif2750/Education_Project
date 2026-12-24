import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import StudentDashboard from "../features/student/pages/StudentDashboard";
import TeacherDashboard from "../features/teacher/pages/TeacherDashboard";
import AdminDashboard from "../features/admin/pages/AdminDashboard";
import HomePage from "../pages/HomePage";
import NotFoundPage from "../pages/NotFoundPage";
import CoursesPage from "../pages/CoursesPage";
import CourseDetailsPage from "../pages/CourseDetailsPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "../pages/auth/ResetPasswordPage";
import RoleGuard from "../auth/RoleGuard";
import LearningPage from "../features/student/pages/LearningPage";
import ProfileManagement from "../components/profile/ProfileManagement";
import AcademicModulesPage from "../components/academic/AcademicModulesPage";
import PaymentManagementPage from "../components/payments/PaymentManagementPage";
import CheckoutPage from "../pages/CheckoutPage";
import RoleBasedRoute from "../auth/RoleBasedRoute";
import UnauthorizedPage from "../pages/UnauthorizedPage";

function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/teacher/login"
        element={<LoginPage fixedRole="Teacher" />}
      />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/category/:category" element={<CoursesPage />} />
        <Route path="/courses/:courseId" element={<CourseDetailsPage />} />
        <Route
          path="/checkout/:courseId"
          element={
            <RoleBasedRoute permission="PURCHASE_COURSES">
              <CheckoutPage />
            </RoleBasedRoute>
          }
        />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route
          path="/student"
          element={
            <RoleGuard role="Student">
              <StudentDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/student/dashboard"
          element={
            <RoleGuard role="Student">
              <StudentDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/student/learn/:courseId"
          element={
            <RoleBasedRoute
              role="Student"
              permission="ACCESS_PURCHASED_COURSES"
            >
              <LearningPage />
            </RoleBasedRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <RoleGuard role="Student">
              <ProfileManagement role="Student" />
            </RoleGuard>
          }
        />
        <Route
          path="/student/notes"
          element={
            <RoleGuard role="Student">
              <AcademicModulesPage role="Student" />
            </RoleGuard>
          }
        />
        <Route
          path="/student/assignments"
          element={
            <RoleGuard role="Student">
              <AcademicModulesPage role="Student" />
            </RoleGuard>
          }
        />
        <Route
          path="/student/attendance"
          element={
            <RoleGuard role="Student">
              <AcademicModulesPage role="Student" />
            </RoleGuard>
          }
        />
        <Route
          path="/student/marks"
          element={
            <RoleGuard role="Student">
              <AcademicModulesPage role="Student" />
            </RoleGuard>
          }
        />
        <Route
          path="/student/payments"
          element={
            <RoleGuard role="Student">
              <PaymentManagementPage role="Student" />
            </RoleGuard>
          }
        />
        <Route
          path="/student/*"
          element={
            <RoleGuard role="Student">
              <StudentDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/teacher"
          element={
            <RoleGuard role="Teacher">
              <TeacherDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/teacher/dashboard"
          element={
            <RoleGuard role="Teacher">
              <TeacherDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/teacher/profile"
          element={
            <RoleGuard role="Teacher">
              <ProfileManagement role="Teacher" />
            </RoleGuard>
          }
        />
        <Route
          path="/teacher/notes"
          element={
            <RoleGuard role="Teacher">
              <AcademicModulesPage role="Teacher" />
            </RoleGuard>
          }
        />
        <Route
          path="/teacher/assignments"
          element={
            <RoleGuard role="Teacher">
              <AcademicModulesPage role="Teacher" />
            </RoleGuard>
          }
        />
        <Route
          path="/teacher/attendance"
          element={
            <RoleGuard role="Teacher">
              <AcademicModulesPage role="Teacher" />
            </RoleGuard>
          }
        />
        <Route
          path="/teacher/add-course"
          element={
            <RoleBasedRoute role="Teacher">
              <UnauthorizedPage />
            </RoleBasedRoute>
          }
        />
        <Route
          path="/teacher/*"
          element={
            <RoleGuard role="Teacher">
              <TeacherDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/admin"
          element={
            <RoleGuard role="Admin">
              <AdminDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <RoleGuard role="Admin">
              <AdminDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/profile"
          element={
            <RoleGuard role="Admin">
              <ProfileManagement role="Admin" />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/notes"
          element={
            <RoleGuard role="Admin">
              <AcademicModulesPage role="Admin" />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/assignments"
          element={
            <RoleGuard role="Admin">
              <AcademicModulesPage role="Admin" />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/attendance"
          element={
            <RoleGuard role="Admin">
              <AcademicModulesPage role="Admin" />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/payments"
          element={
            <RoleGuard role="Admin">
              <PaymentManagementPage role="Admin" />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <RoleGuard role="Admin">
              <PaymentManagementPage role="Admin" />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/reports/payments"
          element={
            <RoleGuard role="Admin">
              <PaymentManagementPage role="Admin" />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/settings/profile"
          element={
            <RoleGuard role="Admin">
              <ProfileManagement role="Admin" />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/*"
          element={
            <RoleGuard role="Admin">
              <AdminDashboard />
            </RoleGuard>
          }
        />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default AppRouter;
