import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  BookOpen,
  CircleDollarSign,
  Edit3,
  Plus,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react'
import { useAuth } from '../../../auth/AuthContext'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Modal from '../../../components/ui/Modal'
import Table from '../../../components/ui/Table'
import PhotoInput from '../components/PhotoInput'
import AdminSidebar from '../components/AdminSidebar'
import AdminStatCard from '../components/AdminStatCard'
import { formatCurrency } from '../../../utils/formatCurrency'
import { usePersistentData } from '../../../hooks/usePersistentData'
import { apiRequest, deleteCourse as deleteCourseRecord, getCourseList, saveCourse as saveCourseRecord } from '../../../services/api'
import toast from 'react-hot-toast'


function AdminDashboard() {
  const { user, token } = useAuth()
  const location = useLocation()
  const section = location.pathname.split('/').pop() === 'dashboard'
    ? 'dashboard'
    : location.pathname.split('/').pop()

  const [accounts, setAccounts] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [accountError, setAccountError] = useState('')
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [removed, setRemoved] = useState(false)
  const students = accounts.filter(a => a.role === 'Student' && a.status === 'Active')
  const teachers = accounts.filter(a => a.role === 'Teacher' && a.status === 'Active')

  useEffect(() => {
    let active = true
    apiRequest('/auth/accounts', { token }).then(data => {
      if (!active) return
      setAccounts(data.accounts)
      setEnrollments(data.enrollments)
    }).catch(e => { if (active) setAccountError(e.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  async function saveAccount(id, body) {
    if (busy) return
    setBusy(true)
    try {
      const { account } = await apiRequest('/auth/accounts' + (id ? '/' + id : ''), {
        token, method: id ? 'PATCH' : 'POST', body,
      })
      setAccounts(list => id ? list.map(a => a.id === id ? account : a) : [account, ...list])
      setDraft(null)
      if (!id) { setRemoved(false); setSearch('') }
      toast.success('Account updated')
    } catch (e) { toast.error(e.message) }
    finally { setBusy(false) }
  }
  const [platformCourses, setPlatformCourses] = useState([])
  const [categories, setCategories] = usePersistentData('edumanage-admin-categories', ['Development', 'Design', 'Marketing', 'Business', 'IT & Software', 'Languages'])
  const [settings, setSettings] = usePersistentData('edumanage-admin-settings', {
      platformName: 'EduManage',
      logo: 'EduManage',
      email: 'info@edumanage.com',
      phone: '+1 (000) 000-0000',
      address: 'Online Education Platform',
    })

  const [transactions, setTransactions] = useState([])
  const [notifications, setNotifications] = usePersistentData('edumanage-admin-notifications', [])

  useEffect(() => {
    if (!token) return
    let active = true
    getCourseList({ all: true, token })
      .then((courses) => { if (active) setPlatformCourses(courses) })
      .catch((error) => { if (active) toast.error(error.message || 'Unable to load courses from MongoDB') })
    return () => { active = false }
  }, [token])

  useEffect(() => {
    if (!token) return
    let active = true
    apiRequest('/payments', { token })
      .then(({ payments }) => {
        if (!active) return
        setTransactions(payments.map((payment) => ({
          id: payment.reference || payment._id,
          utr: payment.utr || '',
          student: payment.studentId?.name || 'Student',
          email: payment.studentId?.email || '',
          course: payment.courseId?.title || 'Course',
          amount: payment.amount / 100,
          status: ({ pending_payment: 'Awaiting payment', pending_verification: 'Needs review', verified: 'Completed', rejected: 'Rejected', created: 'Awaiting payment', failed: 'Failed', cancelled: 'Cancelled', refunded: 'Refunded' })[payment.status] || payment.status,
          date: payment.createdAt?.slice(0, 10) || '',
        })))
      })
      .catch((error) => { if (active) toast.error(error.message || 'Unable to load payments') })
    return () => { active = false }
  }, [token])

  const revenue = transactions.reduce((sum, t) => t.status === 'Completed' ? sum + t.amount : sum, 0)
  const [courseModal, setCourseModal] = useState(null)
  const [courseForm, setCourseForm] = useState({ title: '', category: 'Development', price: '', status: 'Pending' })

  const openCourse = (course = null) => {
    setCourseModal(course?.id || 'new')
    setCourseForm(
      course
        ? { teacherId: course.teacherId || '', image: course.image || '', liveUrl: course.liveUrl || '', instructor: course.instructor || '', title: course.title, category: course.category, price: course.price, status: course.status }
        : { teacherId: '', image: '', liveUrl: '', instructor: '', title: '', category: 'Development', price: '', status: 'Pending' },
    )
  }

  const saveCourse = async (event) => {
    event.preventDefault()
    try {
      const existing = platformCourses.find((item) => item.id === courseModal)
      const course = await saveCourseRecord({
        ...existing,
        id: courseModal === 'new' ? undefined : courseModal,
        title: courseForm.title,
        liveUrl: courseForm.liveUrl.trim(),
        teacherId: courseForm.teacherId || null,
        instructorAvatar: courseForm.teacherId || existing?.teacherId ? '' : existing?.instructorAvatar || '',
        instructor: courseForm.instructor.trim() || user.name,
        category: courseForm.category,
        price: Number(courseForm.price),
        image: courseForm.image || 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80',
        status: courseForm.status,
      }, token)
      setPlatformCourses((current) => courseModal === 'new'
        ? [course, ...current]
        : current.map((item) => item.id === course.id ? course : item))
      toast.success('Course saved to MongoDB.')
      setCourseModal(null)
    } catch (error) {
      toast.error(error.message || 'Unable to save course')
    }
  }

  const approveCourse = async (course) => {
    try {
      const updated = await saveCourseRecord({ ...course, status: 'Approved' }, token)
      setPlatformCourses((current) => current.map((item) => item.id === updated.id ? updated : item))
      toast.success('Course published.')
    } catch (error) {
      toast.error(error.message || 'Unable to publish course')
    }
  }

  const removeCourse = async (course) => {
    try {
      await deleteCourseRecord(course.id, token)
      setPlatformCourses((current) => current.filter((item) => item.id !== course.id))
      toast.success('Course deleted.')
    } catch (error) {
      toast.error(error.message || 'Unable to delete course')
    }
  }


  const dashboard = (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold text-brand-600">Admin Dashboard</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950 sm:text-3xl">Platform overview</h1>
        <p className="mt-1 text-sm text-slate-500">Signed in as {user?.name || 'Administrator'}</p>
      </header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard title="Total Students" value={students.length} detail="Active accounts" icon={Users} />
        <AdminStatCard title="Total Teachers" value={teachers.length} detail="Active accounts" icon={UserCheck} tone="bg-violet-50 text-violet-700" />
        <AdminStatCard title="Total Courses" value={platformCourses.length} detail="All courses" icon={BookOpen} tone="bg-emerald-50 text-emerald-700" />
        <AdminStatCard title="Total Revenue" value={formatCurrency(revenue)} detail="Verified payments" icon={CircleDollarSign} tone="bg-amber-50 text-amber-700" />
      </section>
      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <h2 className="text-lg font-bold">Manage your platform</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {Object.entries({courses:'Courses & prices', 'live-classes':'Live class links', teachers:'Teachers', students:'Students', payments:'Payments', profile:'My profile'}).map(([path, label]) =>
              <Link key={path} className="rounded-xl bg-blue-50 p-4 font-semibold text-blue-900 hover:bg-blue-100" to={'/admin/' + path}>{label} →</Link>)}
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-bold text-slate-900">Recent registrations</h2>
          <div className="mt-5 space-y-4">
            {students.slice(0, 4).map((student) => (
              <div key={student.id} className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                  {student.name.charAt(0)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{student.name}</p>
                  <p className="truncate text-xs text-slate-500">{student.email}</p>
                </div>
                <Badge variant={student.status === 'Active' ? 'success' : 'warning'} className="ml-auto">{student.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </section>
      <Card>
        <h2 className="text-lg font-bold text-slate-900">Recent transactions</h2>
        <div className="mt-4 overflow-x-auto">
          <Table><thead><tr><th>Order</th><th>Student</th><th>Amount</th><th>Status</th></tr></thead><tbody>
            {transactions.slice(0, 4).map((item) => (
              <tr key={item.id}><td className="font-bold">{item.id}</td><td>{item.student}</td><td>{formatCurrency(item.amount)}</td><td><Badge variant={item.status === 'Completed' ? 'success' : item.status === 'Refunded' ? 'danger' : 'warning'}>{item.status}</Badge></td></tr>
            ))}
          </tbody></Table>
        </div>
      </Card>
    </div>
  )

  function directory(role) {
    const list = accounts.filter(a => a.role === role && (a.status === 'Removed') === removed &&
      (a.name + ' ' + a.email).toLowerCase().includes(search.trim().toLowerCase()))
    return <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{role}s</h1>
        <Button disabled={busy || loading || !!accountError} onClick={() => setDraft({ role })}><Plus size={16}/>Add {role.toLowerCase()}</Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input className="control max-w-sm" type="search" aria-label="Search accounts" placeholder="Search by name or email" value={search} onChange={e => setSearch(e.target.value)} />
        <Button variant="outline" onClick={() => setRemoved(!removed)}>{removed ? 'Show active' : 'Show removed'}</Button>
      </div>
      {loading ? <p>Loading accounts…</p> : !list.length ? <Card>No matching accounts.</Card> :
        <Card><Table caption={role + ' accounts'}>
          <thead><tr><th>Name</th><th>Email</th><th>Access</th><th>Actions</th></tr></thead>
          <tbody>{list.map(a => <tr key={a.id}>
            <td className="font-semibold">{a.teachingPhoto && <img src={a.teachingPhoto} className="mr-2 inline-block size-9 rounded-full object-cover" alt="" />}{a.name}</td><td>{a.email}</td><td>{a.status}</td>
            <td><div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={busy} onClick={() => setDraft(a)}>Edit</Button>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => {
                if (removed || window.confirm('Remove access for ' + a.email + '? Their records will be retained.'))
                  saveAccount(a.id, { disabled: !removed })
              }}>{removed ? 'Restore' : 'Remove'}</Button>
            </div></td>
          </tr>)}</tbody>
        </Table></Card>}
    </div>
  }

  const coursesSection = (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4"><div><p className="text-sm font-bold text-brand-600">Catalog management</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Courses</h1></div><Button onClick={() => openCourse()}><Plus size={17} /> Create course</Button></div>
      <Table caption="Platform courses"><thead><tr><th>Course</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        {platformCourses.map((course) => <tr key={course.id}><td className="font-bold text-slate-900">{course.title}</td><td>{course.category}</td><td>{formatCurrency(course.price)}</td><td><Badge variant={course.status === 'Approved' ? 'success' : 'warning'}>{course.status}</Badge></td><td><div className="flex gap-1"><Button variant="outline" size="sm" onClick={() => approveCourse(course)}>Approve</Button><Button variant="ghost" size="sm" onClick={() => openCourse(course)}><Edit3 size={16} /> Edit</Button><Button variant="ghost" size="sm" onClick={() => removeCourse(course)}><Trash2 size={16} className="text-red-500" /></Button></div></td></tr>)}
      </tbody></Table>
    </div>
  )

  const categoriesSection = (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-950">Categories</h1>
      <Card>
        <form className="flex gap-3" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const name = data.get('category')?.trim(); if (name) setCategories((current) => [...current, name]); event.currentTarget.reset() }}>
          <input name="category" required className="control" placeholder="New category name" />
          <Button type="submit" className="shrink-0">Add category</Button>
        </form>
        <div className="mt-5 flex flex-wrap gap-2">
          {categories.map((category) => <span key={category} className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">{category}<button type="button" onClick={() => setCategories((current) => current.filter((item) => item !== category))} aria-label={`Delete ${category}`}>×</button></span>)}
        </div>
      </Card>
    </div>
  )

  const paymentsSection = (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-950">Payment Transactions</h1>
      <Table caption="UPI payment submissions"><thead><tr><th>Payment reference</th><th>Student</th><th>Course</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead><tbody>
        {transactions.map((item) => <tr key={item.id}><td className="font-bold">{item.id}</td><td>{item.student}</td><td>{item.course}</td><td>{item.amount}</td><td><Badge variant={item.status === 'Completed' ? 'success' : item.status === 'Refunded' ? 'danger' : 'warning'}>{item.status}</Badge></td><td>{item.date}</td></tr>)}
      </tbody></Table>
    </div>
  )

  const ordersSection = (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-950">Orders</h1>
      <Table caption="Order details"><thead><tr><th>Order</th><th>Customer</th><th>Course</th><th>Total</th><th>Details</th></tr></thead><tbody>
        {transactions.map((item) => <tr key={item.id}><td className="font-bold">{item.id}</td><td>{item.student}</td><td>{item.course}</td><td>{formatCurrency(item.amount)}</td><td><Button variant="outline" size="sm" onClick={() => window.alert(`${item.id}: ${item.course} · ${item.status}`)}>View details</Button></td></tr>)}
      </tbody></Table>
    </div>
  )

  const enrollmentsSection = (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-950">Enrollments</h1>
      <Table caption="Course enrollments"><thead><tr><th>Student</th><th>Course</th><th>Status</th><th>Enrolled on</th></tr></thead><tbody>
        {enrollments.map(e => <tr key={e._id}><td>{accounts.find(a => a.id === e.studentId)?.name || 'Unavailable'}</td><td>{e.courseId?.title}</td><td>Enrolled</td><td>{e.createdAt?.slice(0,10)}</td></tr>)}
      </tbody></Table>
    </div>
  )

  const liveClassesSection = <div className="space-y-4">
    <h1 className="text-2xl font-bold">Live classes</h1>
    <p>Set one HTTPS meeting link per course. Clear it to end access.</p>
    {!platformCourses.length && <Link to="/admin/courses">Create a course first →</Link>}
    {platformCourses.map(course => <Card key={course.id}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="font-bold">{course.title}</h2>
          {course.liveUrl ? <a className="text-blue-700 underline" href={course.liveUrl} target="_blank" rel="noopener noreferrer">Open meeting ↗</a> : 'No link set'}</div>
        <Button onClick={() => openCourse(course)}>Edit class link</Button>
      </div>
    </Card>)}
  </div>
  const reportsSection = (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-950">Reports</h1>
      <div className="grid gap-5 md:grid-cols-3">
        <Card><h2 className="font-bold">Revenue report</h2><p className="mt-2 text-3xl font-extrabold text-brand-700">{formatCurrency(revenue)}</p><p className="mt-1 text-sm text-slate-500">Annual platform revenue</p></Card>
        <Card><h2 className="font-bold">Student report</h2><p className="mt-2 text-3xl font-extrabold text-brand-700">{students.length}</p><p className="mt-1 text-sm text-slate-500">Registered students</p></Card>
        <Card><h2 className="font-bold">Course report</h2><p className="mt-2 text-3xl font-extrabold text-brand-700">{platformCourses.length}</p><p className="mt-1 text-sm text-slate-500">Published courses</p></Card>
      </div>
    </div>
  )

  const notificationsSection = (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-950">Notifications</h1>
      {notifications.map((notification) => <Card key={notification.id} className={notification.read ? 'opacity-70' : ''}><div className="flex items-center justify-between gap-4"><div><h2 className="font-bold text-slate-900">{notification.title}</h2><p className="mt-1 text-sm text-slate-500">{notification.text}</p></div><Button variant="outline" size="sm" onClick={() => setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, read: true } : item))}>{notification.read ? 'Read' : 'Mark read'}</Button></div></Card>)}
    </div>
  )

  const settingsSection = (
    <Card className="max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-950">Platform Settings</h1>
      <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); window.alert('Platform settings saved') }}>
        <div><label className="text-sm font-bold text-slate-700">Platform name</label><input className="control mt-1" value={settings.platformName} onChange={(event) => setSettings((current) => ({ ...current, platformName: event.target.value }))} /></div>
        <div><label className="text-sm font-bold text-slate-700">Logo text</label><input className="control mt-1" value={settings.logo} onChange={(event) => setSettings((current) => ({ ...current, logo: event.target.value }))} /></div>
        <div><label className="text-sm font-bold text-slate-700">Contact email</label><input type="email" className="control mt-1" value={settings.email} onChange={(event) => setSettings((current) => ({ ...current, email: event.target.value }))} /></div>
        <div><label className="text-sm font-bold text-slate-700">Phone</label><input className="control mt-1" value={settings.phone} onChange={(event) => setSettings((current) => ({ ...current, phone: event.target.value }))} /></div>
        <div className="sm:col-span-2"><label className="text-sm font-bold text-slate-700">Address</label><input className="control mt-1" value={settings.address} onChange={(event) => setSettings((current) => ({ ...current, address: event.target.value }))} /></div>
        <div className="sm:col-span-2"><Button type="submit">Save settings</Button></div>
      </form>
    </Card>
  )

  const content = {
    dashboard,
    students: section === 'students' && directory('Student'),
    teachers: section === 'teachers' && directory('Teacher'),
    courses: coursesSection,
    categories: categoriesSection,
    enrollments: enrollmentsSection,
    payments: paymentsSection,
    orders: ordersSection,
    'live-classes': liveClassesSection,
    reports: reportsSection,
    notifications: notificationsSection,
    settings: settingsSection,
  }[section] || dashboard

  return (
    <div className="-mx-4 -my-10 flex gap-6 sm:-mx-6 lg:-mx-8">
      <div className="px-4 pt-6 sm:px-6 lg:px-8"><AdminSidebar /></div>
      <main className="min-w-0 flex-1 pr-4 pt-6 sm:pr-6 lg:pr-8">{accountError && <p role="alert" className="mb-4 text-red-700">{accountError}</p>}{content}</main>

      {draft && <Modal open onClose={() => setDraft(null)} title={(draft.id ? 'Edit ' : 'Add ') + draft.role.toLowerCase()}>
        <form className="space-y-4" onSubmit={e => {
          e.preventDefault()
          const body = Object.fromEntries(new FormData(e.currentTarget))
          if (!body.password) delete body.password
          if (draft.role === 'Teacher') body.teachingPhoto = draft.teachingPhoto || ''
          if (!draft.id) body.role = draft.role
          if (draft.id && body.email === draft.email) delete body.email
          saveAccount(draft.id, body)
        }}>
          {draft.role === 'Teacher' && <PhotoInput portrait label="Teacher photo" value={draft.teachingPhoto} onChange={photo => setDraft(d => ({ ...d, teachingPhoto: photo }))} />}
          <label className="block">Full name<input className="control mt-1" name="name" required minLength={2} maxLength={100} defaultValue={draft.name} /></label>
          <label className="block">Email<input className="control mt-1" type="email" name="email" required defaultValue={draft.email} /></label>
          <label className="block">{draft.id ? 'New password (optional)' : 'Initial password'}
            <input className="control mt-1" name="password" type="password" required={!draft.id} minLength={8} maxLength={128} autoComplete="new-password" placeholder="At least 8 characters" />
          </label>
          {draft.id && <p className="text-sm text-slate-600">Changing the email or password signs this user out.</p>}
          <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save account'}</Button>
        </form>
      </Modal>}
      <Modal open={Boolean(courseModal)} onClose={() => setCourseModal(null)} title={courseModal === 'new' ? 'Create course' : 'Edit course'}>
        <form onSubmit={saveCourse} className="space-y-4">
          <div><label className="text-sm font-bold text-slate-700">Course title</label><input required value={courseForm.title} onChange={(event) => setCourseForm((current) => ({ ...current, title: event.target.value }))} className="control mt-1" /></div>
          <div className="grid gap-4 sm:grid-cols-2"><div><label className="text-sm font-bold text-slate-700">Category</label><select value={courseForm.category} onChange={(event) => setCourseForm((current) => ({ ...current, category: event.target.value }))} className="control mt-1">{categories.map((category) => <option key={category}>{category}</option>)}</select></div><div><label className="text-sm font-bold text-slate-700">Price (INR)</label><input type="number" min="1" step="0.01" required value={courseForm.price} onChange={(event) => setCourseForm((current) => ({ ...current, price: event.target.value }))} className="control mt-1" /></div></div>
          <PhotoInput label="Course cover" value={courseForm.image} onChange={image => setCourseForm(c => ({ ...c, image }))} />
          <label className="block">Assign teacher
            <select className="control mt-1" value={courseForm.teacherId} onChange={e => {
              const teacher = teachers.find(t => t.id === e.target.value)
              setCourseForm({ ...courseForm, teacherId: e.target.value, instructor: teacher?.name || '' })
            }}>
              <option value="">Enter instructor manually</option>
              {courseForm.teacherId && !teachers.some(t => t.id === courseForm.teacherId) && <option value={courseForm.teacherId}>Current assignment</option>}
              {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.email})</option>)}
            </select>
          </label>
          {!courseForm.teacherId && <label className="block">Instructor name<input className="control mt-1" value={courseForm.instructor} onChange={e => setCourseForm({...courseForm, instructor:e.target.value})} /></label>}
          <label className="block">Live class link (enrolled students only)<input type="url" pattern="https://.+" placeholder="https://meet.google.com/…" className="control mt-1" value={courseForm.liveUrl} onChange={e => setCourseForm({...courseForm, liveUrl:e.target.value})} /></label>
          <div><label className="text-sm font-bold text-slate-700">Status</label><select value={courseForm.status} onChange={(event) => setCourseForm((current) => ({ ...current, status: event.target.value }))} className="control mt-1"><option>Pending</option><option>Approved</option></select></div>
          <Button type="submit" className="w-full">Save course</Button>
        </form>
      </Modal>
    </div>
  )
}

export default AdminDashboard
