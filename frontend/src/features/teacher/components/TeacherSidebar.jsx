import { useState } from 'react'
import {
  Award,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookTabs,
  UserCircle,
  Users,
  X,
  ListChecks,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../auth/AuthContext'

const items = [
  { label: 'Dashboard', to: '/teacher/dashboard', icon: LayoutDashboard },
  { label: 'My Students', to: '/teacher/students', icon: Users },
  { label: 'My Courses', to: '/teacher/courses', icon: BookOpen },
  { label: 'Manage Classes', to: '/teacher/classes', icon: CalendarClock },
  { label: 'Upload Notes', to: '/teacher/notes', icon: NotebookTabs },
  { label: 'Assignments', to: '/teacher/assignments', icon: ClipboardCheck },
  { label: 'Attendance', to: '/teacher/attendance', icon: ListChecks },
  { label: 'Results', to: '/teacher/results', icon: Award },
  { label: 'Profile', to: '/teacher/profile', icon: UserCircle },
]

function SidebarContent({ close }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <nav className="flex-1 space-y-1" aria-label="Teacher dashboard navigation">
        {items.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={close}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <button
        type="button"
        onClick={handleLogout}
        className="mt-4 flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
      >
        <LogOut size={18} aria-hidden="true" />
        Logout
      </button>
    </>
  )
}

function TeacherSidebar() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold lg:hidden"
      >
        <Menu size={18} /> Teacher menu
      </button>
      <aside className="hidden h-[calc(100vh-11rem)] w-64 shrink-0 flex-col rounded-[var(--radius-card)] border border-slate-200 bg-white p-3 shadow-card lg:flex">
        <SidebarContent />
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-slate-950/40" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white p-3 shadow-modal">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mb-3 ml-auto grid size-9 place-items-center rounded-lg text-slate-500"
              aria-label="Close menu"
            >
              <X size={19} />
            </button>
            <SidebarContent close={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </>
  )
}

export default TeacherSidebar
