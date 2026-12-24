import { NavLink } from 'react-router-dom'
import { cn } from '../../utils/cn'

function Sidebar({ brand, items, footer, className }) {
  return (
    <aside
      className={cn(
        'sidebar flex h-full w-64 flex-col px-3 py-4',
        className,
      )}
    >
      {brand && <div className="mb-5 px-2">{brand}</div>}
      <nav className="flex-1 space-y-1" aria-label="Sidebar navigation">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-semibold transition-colors',
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )
            }
          >
            {item.icon && <item.icon size={18} aria-hidden="true" />}
            <span>{item.label}</span>
            {item.badge && <span className="ml-auto">{item.badge}</span>}
          </NavLink>
        ))}
      </nav>
      {footer && <div className="mt-4 border-t border-slate-200 px-2 pt-4">{footer}</div>}
    </aside>
  )
}

export default Sidebar
