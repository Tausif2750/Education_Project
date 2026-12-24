import { useState } from 'react'
import {
  Award,
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookTabs,
  UserCircle,
  Video,
  WalletCards,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../auth/AuthContext'

const menuItems = [
  { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
  { label: 'My Courses', to: '/student/courses', icon: BookOpen },
  { label: 'Online Classes', to: '/student/classes', icon: Video },
  { label: 'My Notes', to: '/student/notes', icon: NotebookTabs },
  { label: 'Assignments', to: '/student/assignments', icon: ClipboardCheck },
  { label: 'Attendance', to: '/student/attendance', icon: CalendarCheck },
  { label: 'Payments', to: '/student/payments', icon: WalletCards },
  { label: 'Certificates', to: '/student/certificates', icon: Award },
  { label: 'Notifications', to: '/student/notifications', icon: Bell, badge: '3' },
  { label: 'My Profile', to: '/student/profile', icon: UserCircle },
]

function SidebarContent({ onNavigate }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <nav className="flex-1 space-y-1" aria-label="Student dashboard navigation">
        {menuItems.map(({ label, to, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            {badge && (
              <span className="ml-auto grid size-5 place-items-center rounded-full bg-red-500 text-[10px] text-white">
                {badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <button
        type="button"
        onClick={handleLogout}
        className="mt-4 flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
      >
        <LogOut size={18} aria-hidden="true" />
        Logout
      </button>
    </>
  )
}

function StudentSidebar() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 lg:hidden"
      >
        <Menu size={18} aria-hidden="true" />
        Student menu
      </button>

      <aside className="hidden h-[calc(100vh-11rem)] w-64 shrink-0 flex-col rounded-[var(--radius-card)] border border-slate-200 bg-white p-3 shadow-card lg:flex">
        <SidebarContent />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/40"
            onClick={() => setOpen(false)}
            aria-label="Close student menu"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white p-3 shadow-modal">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mb-3 ml-auto grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Close student menu"
            >
              <X size={19} />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </>
  )
}

export default StudentSidebar
