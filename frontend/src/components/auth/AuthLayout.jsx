import { GraduationCap, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen bg-brand-background lg:grid-cols-[0.85fr_1.15fr]">
      <aside className="hidden bg-slate-950 px-12 py-10 text-white lg:flex lg:flex-col">
        <Link to="/" className="flex items-center gap-3 font-bold text-white">
          <span className="grid size-11 place-items-center rounded-xl bg-brand-600">
            <GraduationCap size={24} aria-hidden="true" />
          </span>
          EduManage
        </Link>
        <div className="my-auto max-w-md">
          <span className="grid size-12 place-items-center rounded-xl bg-white/10 text-brand-300">
            <ShieldCheck size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-6 text-4xl font-bold leading-tight text-white">
            Frontend demo authentication
          </h2>
          <p className="mt-4 leading-7 text-slate-300">
            This interface uses temporary local session data for demonstration.
            No credentials are sent to a backend service.
          </p>
        </div>
      </aside>
      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-8 flex items-center gap-2 font-bold text-slate-900 lg:hidden"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-brand-600 text-white">
              <GraduationCap size={20} aria-hidden="true" />
            </span>
            EduManage
          </Link>
          <header>
            <h1 className="text-3xl font-bold text-slate-950">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>}
          </header>
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
