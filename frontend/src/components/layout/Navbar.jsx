import { useState } from 'react'
import { GraduationCap, Menu, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

const navigation = [
  { to: '/', label: 'Home' },
  { to: '/courses', label: 'Courses' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

function Navbar() {
  const { user, isAuthenticated } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const closeMobileMenu = () => setMobileOpen(false)

  const accountLinks = isAuthenticated
    ? [{ to: '/' + user.role.toLowerCase() + '/dashboard', label: 'My dashboard' }]
    : [{ to: '/login', label: 'Login' }, { to: '/register', label: 'Register' }]

  const actions = accountLinks.map(({ to, label }) => (
    <Link
      key={to}
      to={to}
      onClick={closeMobileMenu}
      className={`rounded-[var(--radius-control)] px-4 py-2 text-center text-sm font-semibold transition-colors ${
        to === '/login' ? 'text-slate-700 hover:bg-slate-100' : 'bg-brand-600 text-white hover:bg-brand-700'
      }`}
    >
      {label}
    </Link>
  ))

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 text-lg font-bold text-slate-900"
          onClick={closeMobileMenu}
        >
          <span className="grid size-10 place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
            <GraduationCap size={22} aria-hidden="true" />
          </span>
          <span>EduManage</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-[var(--radius-control)] px-3 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {actions}
        </div>

        <button
          type="button"
          className="grid size-10 place-items-center rounded-[var(--radius-control)] border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 lg:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-slate-200 bg-white px-4 py-4 shadow-card lg:hidden"
        >
          <nav className="mx-auto flex max-w-7xl flex-col gap-1" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `rounded-[var(--radius-control)] px-3 py-3 text-sm font-semibold ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 grid grid-flow-col auto-cols-fr gap-3 border-t border-slate-100 pt-4">
              {actions}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Navbar
