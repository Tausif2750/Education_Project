import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Video, BookOpen } from 'lucide-react'
import { useAuth } from '../../../auth/AuthContext'
import { apiRequest } from '../../../services/api'
import StudentSidebar from '../components/StudentSidebar'

export default function StudentDashboard() {
  const { user, token } = useAuth()
  const { pathname } = useLocation()
  const classes = pathname === '/student/classes'
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    let fetching = false
    let timer
    async function refresh() {
      if (fetching || document.hidden) return
      fetching = true
      clearTimeout(timer)
      try {
        const data = await apiRequest('/enrollments', { token })
        if (!active) return
        setResult({ ...data, token })
        setError('')
        if (data.pending) timer = setTimeout(refresh, 15000)
      } catch (e) {
        if (active) setError(e.message)
      } finally { fetching = false }
    }
    refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      clearTimeout(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [token, retry, pathname])

  const data = result?.token === token ? result : null
  const courses = data?.courses || []
  return <div className="-mx-4 -my-10 flex gap-3 sm:-mx-6 lg:-mx-8 lg:gap-6">
    <div className="pl-3 pt-6 lg:pl-8"><StudentSidebar /></div>
    <section className="min-w-0 flex-1 space-y-6 py-7 pr-4 lg:pr-8">
      <header className="rounded-2xl bg-slate-950 p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-200">Student dashboard</p>
        <h1 className="my-2 text-2xl font-bold">Welcome back, {user.name?.split(' ')[0]}</h1>
        {data && <p className="text-sm text-blue-100">{courses.length} enrolled · {courses.filter(c => c.liveUrl).length} class links available</p>}
      </header>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {data?.pending > 0 && <p className="rounded-xl bg-amber-50 p-4 text-amber-950">
        Payment under review. Your course will appear here after approval. <Link className="underline" to="/student/payments">View payments</Link>
      </p>}
      {data?.unavailable > 0 && <p>Some enrolled courses are unpublished. Please contact your administrator.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{classes ? 'Online classes' : 'My courses'}</h2>
        <button className="font-semibold text-blue-700" onClick={() => setRetry(n => n + 1)}>Refresh</button>
      </div>
      {!data && !error && <p>Loading enrollments…</p>}
      {data && !courses.length && !data.pending && <p>No available courses yet. <Link className="font-semibold text-blue-700" to="/courses">Browse courses →</Link></p>}
      <div className="grid gap-5 xl:grid-cols-2">
        {courses.map(c => <article key={c.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {!classes && c.image && <img src={c.image} alt="" className="h-40 w-full object-cover" />}
          <div className="space-y-3 p-5">
            <p className="text-xs font-semibold text-emerald-700">Enrolled {c.joinedAt && new Date(c.joinedAt).toLocaleDateString('en-IN')}</p>
            <h3 className="text-lg font-bold">{c.title}</h3>
            <p className="flex items-center gap-2 text-sm text-slate-600">
              {c.instructorAvatar && <img src={c.instructorAvatar} alt="" className="size-9 rounded-full object-cover" />}{c.instructor}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
              <Link className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-white" to={'/student/learn/' + c.id}><BookOpen size={16}/>Open course</Link>
              {c.liveUrl ? <a href={c.liveUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-emerald-800"><Video size={16}/>Join live class</a> : <span className="font-normal text-slate-500">Class link not posted yet</span>}
            </div>
          </div>
        </article>)}
      </div>
    </section>
  </div>
}
