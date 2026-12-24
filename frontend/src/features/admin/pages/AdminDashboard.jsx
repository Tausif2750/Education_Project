import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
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
import AdminSidebar from '../components/AdminSidebar'
import AdminStatCard from '../components/AdminStatCard'
import { formatCurrency } from '../../../utils/formatCurrency'
import { usePersistentData } from '../../../hooks/usePersistentData'
import { apiRequest, deleteCourse as deleteCourseRecord, getCourseList, saveCourse as saveCourseRecord } from '../../../services/api'
import toast from 'react-hot-toast'

const initialStudents = [
  { id: 1, name: 'Olivia Brown', email: 'olivia@example.com', status: 'Active', course: 'Web Development' },
  { id: 2, name: 'James Wilson', email: 'james@example.com', status: 'Active', course: 'Marketing' },
  { id: 3, name: 'Sophia Davis', email: 'sophia@example.com', status: 'Pending', course: 'UI/UX Design' },
  { id: 4, name: 'Noah Carter', email: 'noah@example.com', status: 'Active', course: 'Data Science' },
]

const initialTeachers = [
  { id: 1, name: 'Sarah Johnson', email: 'sarah@example.com', courses: ['Web Development'], status: 'Active' },
  { id: 2, name: 'Michael Chen', email: 'michael@example.com', courses: ['UI/UX Design'], status: 'Active' },
  { id: 3, name: 'David Miller', email: 'david@example.com', courses: ['Business Analytics'], status: 'Pending' },
]

const revenueData = [
  { month: 'Jan', revenue: 180000 },
  { month: 'Feb', revenue: 230000 },
  { month: 'Mar', revenue: 215000 },
  { month: 'Apr', revenue: 290000 },
  { month: 'May', revenue: 340000 },
  { month: 'Jun', revenue: 390000 },
  { month: 'Jul', revenue: 445000 },
  { month: 'Aug', revenue: 420000 },
  { month: 'Sep', revenue: 510000 },
  { month: 'Oct', revenue: 548000 },
  { month: 'Nov', revenue: 620000 },
]

function AdminDashboard() {
  const { user, token } = useAuth()
  const location = useLocation()
  const section = location.pathname.split('/').pop() === 'dashboard'
    ? 'dashboard'
    : location.pathname.split('/').pop()

  const [students, setStudents] = usePersistentData('edumanage-admin-students', initialStudents)
  const [teachers, setTeachers] = usePersistentData('edumanage-admin-teachers', initialTeachers)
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
  const [liveClasses, setLiveClasses] = usePersistentData('edumanage-admin-live-classes', [
    { id: 1, title: 'Web Development Q&A', teacher: 'Sarah Johnson', date: '2026-11-26', time: '15:00', status: 'Scheduled' },
  ])
  const [notifications, setNotifications] = usePersistentData('edumanage-admin-notifications', [
    { id: 1, title: 'New course awaiting approval', text: 'Cloud Computing Essentials was submitted.', read: false },
    { id: 2, title: 'Payment received', text: 'A payment of ₹4,999 was completed.', read: false },
  ])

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

  const [studentModal, setStudentModal] = useState(null)
  const [studentForm, setStudentForm] = useState({ name: '', email: '', course: '', status: 'Active' })
  const [teacherModal, setTeacherModal] = useState(null)
  const [teacherForm, setTeacherForm] = useState({ name: '', email: '', course: '', status: 'Active' })
  const [courseModal, setCourseModal] = useState(null)
  const [courseForm, setCourseForm] = useState({ title: '', category: 'Development', price: '', status: 'Pending' })
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const openStudent = (student = null) => {
    setStudentModal(student?.id || 'new')
    setStudentForm(student ? { ...student } : { name: '', email: '', course: '', status: 'Active' })
  }

  const saveStudent = (event) => {
    event.preventDefault()
    if (studentModal === 'new') {
      setStudents((current) => [...current, { id: Date.now(), ...studentForm }])
    } else {
      setStudents((current) => current.map((item) => item.id === studentModal ? { ...item, ...studentForm } : item))
    }
    setStudentModal(null)
  }

  const openTeacher = (teacher = null) => {
    setTeacherModal(teacher?.id || 'new')
    setTeacherForm(
      teacher
        ? { name: teacher.name, email: teacher.email, course: teacher.courses.join(', '), status: teacher.status }
        : { name: '', email: '', course: '', status: 'Active' },
    )
  }

  const saveTeacher = (event) => {
    event.preventDefault()
    const value = {
      name: teacherForm.name,
      email: teacherForm.email,
      courses: teacherForm.course.split(',').map((item) => item.trim()).filter(Boolean),
      status: teacherForm.status,
    }
    if (teacherModal === 'new') {
      setTeachers((current) => [...current, { id: Date.now(), ...value }])
    } else {
      setTeachers((current) => current.map((item) => item.id === teacherModal ? { ...item, ...value } : item))
    }
    setTeacherModal(null)
  }

  const openCourse = (course = null) => {
    setCourseModal(course?.id || 'new')
    setCourseForm(
      course
        ? { title: course.title, category: course.category, price: course.price, status: course.status }
        : { title: '', category: 'Development', price: '', status: 'Pending' },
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
        instructor: existing?.instructor || user?.name || 'EduManage Instructor',
        category: courseForm.category,
        price: Number(courseForm.price),
        image: existing?.image || 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80',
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

  const filteredStudents = students.filter((student) => {
    const matchesSearch = student.name.toLowerCase().includes(search.toLowerCase()) || student.email.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'All' || student.status === filter
    return matchesSearch && matchesFilter
  })

  const dashboard = (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold text-brand-600">Admin Dashboard</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950 sm:text-3xl">Platform overview</h1>
        <p className="mt-1 text-sm text-slate-500">Signed in as {user?.name || 'Administrator'}</p>
      </header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard title="Total Students" value={students.length + 248} detail="+18 this month" icon={Users} />
        <AdminStatCard title="Total Teachers" value={teachers.length + 27} detail="3 awaiting approval" icon={UserCheck} tone="bg-violet-50 text-violet-700" />
        <AdminStatCard title="Total Courses" value={platformCourses.length} detail="12 pending approval" icon={BookOpen} tone="bg-emerald-50 text-emerald-700" />
        <AdminStatCard title="Total Revenue" value={formatCurrency(284000)} detail="+14.8% this year" icon={CircleDollarSign} tone="bg-amber-50 text-amber-700" />
      </section>
      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <h2 className="text-lg font-bold text-slate-900">Monthly revenue</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="adminRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => [formatCurrency(value), 'Revenue']} contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0' }} />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} fill="url(#adminRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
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

  const studentsSection = (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4"><div><p className="text-sm font-bold text-brand-600">Platform users</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Students</h1></div><Button onClick={() => openStudent()}><Plus size={17} /> Add student</Button></div>
      <div className="grid gap-3 sm:grid-cols-2"><input value={search} onChange={(event) => setSearch(event.target.value)} className="control" placeholder="Search students" /><select value={filter} onChange={(event) => setFilter(event.target.value)} className="control"><option>All</option><option>Active</option><option>Pending</option></select></div>
      <Table caption="Platform students"><thead><tr><th>Student</th><th>Course</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        {filteredStudents.map((student) => <tr key={student.id}><td><p className="font-bold text-slate-900">{student.name}</p><p className="text-xs text-slate-500">{student.email}</p></td><td>{student.course}</td><td><Badge variant={student.status === 'Active' ? 'success' : 'warning'}>{student.status}</Badge></td><td><div className="flex gap-1"><Button variant="ghost" size="sm" onClick={() => openStudent(student)}><Edit3 size={16} /></Button><Button variant="ghost" size="sm" onClick={() => setStudents((current) => current.filter((item) => item.id !== student.id))}><Trash2 size={16} className="text-red-500" /></Button></div></td></tr>)}
      </tbody></Table>
    </div>
  )

  const teachersSection = (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4"><div><p className="text-sm font-bold text-brand-600">Instructor management</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Teachers</h1></div><Button onClick={() => openTeacher()}><Plus size={17} /> Add teacher</Button></div>
      <Table caption="Platform teachers"><thead><tr><th>Teacher</th><th>Assigned courses</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        {teachers.map((teacher) => <tr key={teacher.id}><td><p className="font-bold text-slate-900">{teacher.name}</p><p className="text-xs text-slate-500">{teacher.email}</p></td><td>{teacher.courses.join(', ')}</td><td><Badge variant={teacher.status === 'Active' ? 'success' : 'warning'}>{teacher.status}</Badge></td><td><div className="flex gap-1"><Button variant="ghost" size="sm" onClick={() => openTeacher(teacher)}><Edit3 size={16} /></Button><Button variant="ghost" size="sm" onClick={() => setTeachers((current) => current.filter((item) => item.id !== teacher.id))}><Trash2 size={16} className="text-red-500" /></Button></div></td></tr>)}
      </tbody></Table>
    </div>
  )

  const coursesSection = (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4"><div><p className="text-sm font-bold text-brand-600">Catalog management</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Courses</h1></div><Button onClick={() => openCourse()}><Plus size={17} /> Create course</Button></div>
      <Table caption="Platform courses"><thead><tr><th>Course</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        {platformCourses.slice(0, 12).map((course) => <tr key={course.id}><td className="font-bold text-slate-900">{course.title}</td><td>{course.category}</td><td>{formatCurrency(course.price)}</td><td><Badge variant={course.status === 'Approved' ? 'success' : 'warning'}>{course.status}</Badge></td><td><div className="flex gap-1"><Button variant="outline" size="sm" onClick={() => approveCourse(course)}>Approve</Button><Button variant="ghost" size="sm" onClick={() => openCourse(course)}><Edit3 size={16} /></Button><Button variant="ghost" size="sm" onClick={() => removeCourse(course)}><Trash2 size={16} className="text-red-500" /></Button></div></td></tr>)}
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
      <Table caption="Course enrollments"><thead><tr><th>Student</th><th>Course</th><th>Status</th><th>Progress</th></tr></thead><tbody>
        {students.map((student) => <tr key={student.id}><td className="font-bold">{student.name}</td><td>{student.course}</td><td><Badge variant="success">Enrolled</Badge></td><td>{20 + student.id * 13}%</td></tr>)}
      </tbody></Table>
    </div>
  )

  const liveClassesSection = (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-950">Live Classes</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {liveClasses.map((item) => <Card key={item.id}><Badge variant="primary">{item.status}</Badge><h2 className="mt-3 font-bold text-slate-900">{item.title}</h2><p className="mt-2 text-sm text-slate-500">{item.teacher} · {item.date} at {item.time}</p><button type="button" onClick={() => setLiveClasses((current) => current.filter((entry) => entry.id !== item.id))} className="mt-4 text-sm font-semibold text-red-500">Cancel class</button></Card>)}
      </div>
    </div>
  )

  const reportsSection = (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-950">Reports</h1>
      <div className="grid gap-5 md:grid-cols-3">
        <Card><h2 className="font-bold">Revenue report</h2><p className="mt-2 text-3xl font-extrabold text-brand-700">{formatCurrency(284000)}</p><p className="mt-1 text-sm text-slate-500">Annual platform revenue</p></Card>
        <Card><h2 className="font-bold">Student report</h2><p className="mt-2 text-3xl font-extrabold text-brand-700">{students.length + 248}</p><p className="mt-1 text-sm text-slate-500">Registered students</p></Card>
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
    students: studentsSection,
    teachers: teachersSection,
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
      <main className="min-w-0 flex-1 pr-4 pt-6 sm:pr-6 lg:pr-8">{content}</main>

      <Modal open={Boolean(studentModal)} onClose={() => setStudentModal(null)} title={studentModal === 'new' ? 'Add student' : 'Edit student'}>
        <form onSubmit={saveStudent} className="space-y-4">
          <div><label className="text-sm font-bold text-slate-700">Full name</label><input required value={studentForm.name} onChange={(event) => setStudentForm((current) => ({ ...current, name: event.target.value }))} className="control mt-1" /></div>
          <div><label className="text-sm font-bold text-slate-700">Email</label><input type="email" required value={studentForm.email} onChange={(event) => setStudentForm((current) => ({ ...current, email: event.target.value }))} className="control mt-1" /></div>
          <div><label className="text-sm font-bold text-slate-700">Course</label><input value={studentForm.course} onChange={(event) => setStudentForm((current) => ({ ...current, course: event.target.value }))} className="control mt-1" /></div>
          <div><label className="text-sm font-bold text-slate-700">Status</label><select value={studentForm.status} onChange={(event) => setStudentForm((current) => ({ ...current, status: event.target.value }))} className="control mt-1"><option>Active</option><option>Pending</option></select></div>
          <Button type="submit" className="w-full">Save student</Button>
        </form>
      </Modal>

      <Modal open={Boolean(teacherModal)} onClose={() => setTeacherModal(null)} title={teacherModal === 'new' ? 'Add teacher' : 'Edit teacher'}>
        <form onSubmit={saveTeacher} className="space-y-4">
          <div><label className="text-sm font-bold text-slate-700">Full name</label><input required value={teacherForm.name} onChange={(event) => setTeacherForm((current) => ({ ...current, name: event.target.value }))} className="control mt-1" /></div>
          <div><label className="text-sm font-bold text-slate-700">Email</label><input type="email" required value={teacherForm.email} onChange={(event) => setTeacherForm((current) => ({ ...current, email: event.target.value }))} className="control mt-1" /></div>
          <div><label className="text-sm font-bold text-slate-700">Assigned courses</label><input value={teacherForm.course} onChange={(event) => setTeacherForm((current) => ({ ...current, course: event.target.value }))} className="control mt-1" placeholder="Separate with commas" /></div>
          <div><label className="text-sm font-bold text-slate-700">Status</label><select value={teacherForm.status} onChange={(event) => setTeacherForm((current) => ({ ...current, status: event.target.value }))} className="control mt-1"><option>Active</option><option>Pending</option></select></div>
          <Button type="submit" className="w-full">Save teacher</Button>
        </form>
      </Modal>

      <Modal open={Boolean(courseModal)} onClose={() => setCourseModal(null)} title={courseModal === 'new' ? 'Create course' : 'Edit course'}>
        <form onSubmit={saveCourse} className="space-y-4">
          <div><label className="text-sm font-bold text-slate-700">Course title</label><input required value={courseForm.title} onChange={(event) => setCourseForm((current) => ({ ...current, title: event.target.value }))} className="control mt-1" /></div>
          <div className="grid gap-4 sm:grid-cols-2"><div><label className="text-sm font-bold text-slate-700">Category</label><select value={courseForm.category} onChange={(event) => setCourseForm((current) => ({ ...current, category: event.target.value }))} className="control mt-1">{categories.map((category) => <option key={category}>{category}</option>)}</select></div><div><label className="text-sm font-bold text-slate-700">Price</label><input type="number" min="0" required value={courseForm.price} onChange={(event) => setCourseForm((current) => ({ ...current, price: event.target.value }))} className="control mt-1" /></div></div>
          <div><label className="text-sm font-bold text-slate-700">Status</label><select value={courseForm.status} onChange={(event) => setCourseForm((current) => ({ ...current, status: event.target.value }))} className="control mt-1"><option>Pending</option><option>Approved</option></select></div>
          <Button type="submit" className="w-full">Save course</Button>
        </form>
      </Modal>
    </div>
  )
}

export default AdminDashboard
