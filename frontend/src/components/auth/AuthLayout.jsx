import { ArrowUpRight, BookOpenCheck, GraduationCap, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-[minmax(360px,0.95fr)_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 px-12 py-10 text-white lg:flex lg:flex-col xl:px-16">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-28 size-[28rem] rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-12 size-80 rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-36 size-[30rem] rounded-full bg-blue-500/10 blur-3xl" />
        <Link to="/" className="relative flex items-center gap-3 font-bold tracking-tight text-white">
          <span className="grid size-11 place-items-center rounded-2xl bg-white text-blue-800 shadow-lg shadow-blue-950/30">
            <GraduationCap size={24} aria-hidden="true" />
          </span>
          <span className="text-lg">EduManage</span>
        </Link>
        <div className="relative my-auto max-w-lg py-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-blue-100">
            <span className="size-1.5 rounded-full bg-cyan-300" />
            Learn with purpose
          </span>
          <h2 className="mt-7 text-4xl font-bold leading-[1.12] tracking-tight text-white xl:text-5xl">
            Make room for your next big idea.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-blue-100/75">
            A focused place to learn, teach, and keep every part of your education moving forward.
          </p>
          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-400/15 text-blue-200"><BookOpenCheck size={20} aria-hidden="true" /></span>
              <span className="text-sm font-semibold text-white">Learn at your pace</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200"><UsersRound size={20} aria-hidden="true" /></span>
              <span className="text-sm font-semibold text-white">Grow together</span>
            </div>
          </div>
        </div>
        <div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-xs text-blue-100/60">
          <span>EduManage learning platform</span>
          <Link to="/courses" className="inline-flex items-center gap-1 font-semibold text-blue-100 transition hover:text-white">Explore courses <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </div>
      </aside>
      <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,_#e0eaff_0%,_#f8fafc_38%,_#f8fafc_100%)] px-4 py-8 sm:px-8 lg:px-12">
        <div className="w-full max-w-[440px]">
          <Link
            to="/"
            className="mb-8 flex items-center gap-2.5 font-bold tracking-tight text-slate-900 lg:hidden"
          >
            <span className="grid size-10 place-items-center rounded-2xl bg-blue-700 text-white shadow-lg shadow-blue-700/20">
              <GraduationCap size={20} aria-hidden="true" />
            </span>
            EduManage
          </Link>
          <section className="rounded-[1.75rem] border border-white/80 bg-white/90 p-6 shadow-[0_24px_80px_-32px_rgba(15,23,42,0.25)] backdrop-blur sm:p-9">
            <header>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Your learning space</p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{title}</h1>
              {subtitle && <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>}
            </header>
            <div className="mt-7">{children}</div>
          </section>
          <p className="mt-5 text-center text-xs text-slate-400">A brighter way to learn and teach.</p>
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
