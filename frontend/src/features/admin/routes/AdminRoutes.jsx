import { Navigate, Route, Routes } from 'react-router-dom'
import RoleGuard from '../../../auth/RoleGuard'
import AcademicModulesPage from '../../../components/academic/AcademicModulesPage'
import PaymentManagementPage from '../../../components/payments/PaymentManagementPage'
import ProfileManagement from '../../../components/profile/ProfileManagement'
import AdminDashboard from '../pages/AdminDashboard'

function adminOnly(element) {
  return <RoleGuard role="Admin">{element}</RoleGuard>
}

function AdminRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="dashboard" element={adminOnly(<AdminDashboard />)} />
      <Route path="profile" element={adminOnly(<ProfileManagement role="Admin" />)} />
      <Route path="settings/profile" element={adminOnly(<ProfileManagement role="Admin" />)} />
      <Route path="notes" element={adminOnly(<AcademicModulesPage role="Admin" />)} />
      <Route path="assignments" element={adminOnly(<AcademicModulesPage role="Admin" />)} />
      <Route path="attendance" element={adminOnly(<AcademicModulesPage role="Admin" />)} />
      <Route path="payments" element={adminOnly(<PaymentManagementPage role="Admin" />)} />
      <Route path="orders" element={adminOnly(<PaymentManagementPage role="Admin" />)} />
      <Route path="reports/payments" element={adminOnly(<PaymentManagementPage role="Admin" />)} />
      <Route path="*" element={adminOnly(<AdminDashboard />)} />
    </Routes>
  )
}

export default AdminRoutes
