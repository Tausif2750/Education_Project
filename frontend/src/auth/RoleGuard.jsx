import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { canAccess } from './permissions'

function RoleGuard({ role, roles, permission, children }) {
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to={role === "Admin" ? "/admin/login" : role === "Teacher" ? "/teacher/login" : "/login"} replace state={{ from: location.pathname }} />
  }

  const allowedRoles = roles || (role ? [role] : null)
  const deniedByRole = allowedRoles && !allowedRoles.includes(user.role)
  const deniedByPermission = permission && !canAccess(user.role, permission)

  if (deniedByRole || deniedByPermission) {
    return <Navigate to="/unauthorized" replace state={{ from: location.pathname }} />
  }

  return children
}

export default RoleGuard
