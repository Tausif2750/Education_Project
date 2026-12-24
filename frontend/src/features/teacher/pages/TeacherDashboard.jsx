import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Plus,
  Trash2,
  Upload,
  UserPlus,
  Users,
  BookOpen,
} from 'lucide-react'
import { courses as catalogCourses } from '../../../data/courses'
import { useAuth } from '../../../auth/AuthContext'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Modal from '../../../components/ui/Modal'
import Table from '../../../components/ui/Table'
import TeacherSidebar from '../components/TeacherSidebar'
import TeacherStatCard from '../components/TeacherStatCard'
import { formatCurrency } from '../../../utils/formatCurrency'
import { usePersistentData } from '../../../hooks/usePersistentData'

const assignedCourseIds = [1, 5]
const initialCourses = catalogCourses
  .filter((course) => assignedCourseIds.includes(course.id))
  .map((course) => ({ ...course, lessons: course.lessons || 42 }))

const initialStudents = [
  { id: 1, name: 'Olivia Brown', email: 'olivia@example.com', courseId: 1, course: 'Complete Web Development Bootcamp', progress: 72, status: 'Active' },
  { id: 2, name: 'James Wilson', email: 'james@example.com', courseId: 1, course: 'Complete Web Development Bootcamp', progress: 64, status: 'Active' },
  { id: 3, name: 'Sophia Davis', email: 'sophia@example.com', courseId: 5, course: 'Python for Data Science', progress: 58, status: 'Active' },
  { id: 4, name: 'Noah Carter', email: 'noah@example.com', courseId: 5, course: 'Python for Data Science', progress: 81, status: 'Active' },
]

function TeacherDashboard() {
  const { user } = useAuth()
  const location = useLocation()
  const section = location.pathname.split('/').pop() === 'dashboard'
    ? 'dashboard'
    : location.pathname.split('/').pop()

  const [students, setStudents] = usePersistentData('edumanage-teacher-students', initialStudents)
  const [teacherCourses, setTeacherCourses] = usePersistentData('edumanage-teacher-courses', initialCourses)
  const [classes, setClasses] = usePersistentData('edumanage-teacher-classes', [
    { id: 1, title: 'JavaScript Q&A', courseId: 1, date: '2026-11-26', time: '15:00', url: 'https://meet.example.com/js-qa' },
  ])
  const [notes, setNotes] = usePersistentData('edumanage-teacher-notes', [
    { id: 1, name: 'JavaScript Fundamentals.pdf', courseId: 1, uploaded: '2026-11-20' },
  ])
  const [assignments, setAssignments] = usePersistentData('edumanage-teacher-assignments', [
    { id: 1, title: 'Build a Portfolio Page', courseId: 1, due: '2026-11-28', submissions: 18 },
  ])
  const [attendance, setAttendance] = usePersistentData('edumanage-teacher-attendance', {})
  const [results, setResults] = usePersistentData('edumanage-teacher-results', {
    1: 88,
    2: 76,
    3: 91,
    4: 84,
  })

  const [studentModal, setStudentModal] = useState(null)
  const [studentSearch, setStudentSearch] = useState('')
  const [studentCourseFilter, setStudentCourseFilter] = useState('All')
  const [courseModal, setCourseModal] = useState(null)
  const [courseForm, setCourseForm] = useState({ title: '', category: 'Development', price: '', lessons: 1 })
  const [classModal, setClassModal] = useState(false)
  const [assignmentModal, setAssignmentModal] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)

  const assignedCourses = teacherCourses.filter((course) => assignedCourseIds.includes(course.id) || course.assigned)
  const filteredStudents = students.filter((student) => {
    const matchesCourse = studentCourseFilter === 'All' || student.courseId === Number(studentCourseFilter)
    const matchesSearch =
      student.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      student.email.toLowerCase().includes(studentSearch.toLowerCase())
    return matchesCourse && matchesSearch
  })

  const titleCaseSection = section === 'add-course'
    ? 'Create Course'
    : section.charAt(0).toUpperCase() + section.slice(1)

  const addStudent = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const courseId = Number(data.get('course'))
    const course = assignedCourses.find((item) => item.id === courseId)
    setStudents((current) => [
      ...current,
      {
        id: Date.now(),
        name: data.get('name'),
        email: data.get('email'),
        courseId,
        course: course?.title || 'Assigned Course',
        progress: 0,
        status: 'Active',
      },
    ])
    setStudentModal(null)
  }

  const submitCourse = (event) => {
    event.preventDefault()
    if (courseModal === 'new') {
      setTeacherCourses((current) => [
        ...current,
        {
          id: Date.now(),
          title: courseForm.title,
          category: courseForm.category,
          price: Number(courseForm.price),
          priceLabel: formatCurrency(courseForm.price),
          lessons: Number(courseForm.lessons),
          assigned: true,
        },
      ])
    } else {
      setTeacherCourses((current) =>
        current.map((course) =>
          course.id === courseModal
            ? {
                ...course,
                title: courseForm.title,
                category: courseForm.category,
                price: Number(courseForm.price),
                priceLabel: formatCurrency(courseForm.price),
                lessons: Number(courseForm.lessons),
              }
            : course,
        ),
      )
    }
    setCourseModal(null)
  }

  const scheduleClass = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setClasses((current) => [
      ...current,
      {
        id: Date.now(),
        title: data.get('title'),
        courseId: Number(data.get('course')),
        date: data.get('date'),
        time: data.get('time'),
        url: data.get('url'),
      },
    ])
    setClassModal(false)
  }

  const uploadNote = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const courseId = Number(event.target.dataset.course)
    setNotes((current) => [
      ...current,
      {
        id: Date.now(),
        name: file.name,
        courseId,
        uploaded: new Date().toISOString().slice(0, 10),
      },
    ])
  }

  const createAssignment = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setAssignments((current) => [
      ...current,
      {
        id: Date.now(),
        title: data.get('title'),
        courseId: Number(data.get('course')),
        due: data.get('due'),
        submissions: 0,
      },
    ])
    setAssignmentModal(false)
  }

  const dashboard = (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold text-brand-600">Teacher Dashboard</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950 sm:text-3xl">
          Welcome back, {user?.name || 'Teacher'}!
        </h1>
      </header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TeacherStatCard title="Total Students" value={students.length} detail="Across assigned courses" icon={Users} />
        <TeacherStatCard title="My Courses" value={assignedCourses.length} detail="Assigned by EduManage" icon={BookOpen} tone="bg-violet-50 text-violet-700" />
        <TeacherStatCard title="Upcoming Classes" value={classes.length} detail="Next: JavaScript Q&A" icon={CalendarClock} tone="bg-emerald-50 text-emerald-700" />
        <TeacherStatCard title="Assignments" value={assignments.length} detail={`${assignments.reduce((sum, item) => sum + item.submissions, 0)} submissions`} icon={ClipboardCheck} tone="bg-amber-50 text-amber-700" />
      </section>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-bold text-slate-900">Upcoming classes</h2>
          <div className="mt-4 space-y-3">
            {classes.map((item) => (
              <div key={item.id} className="flex items-center gap-3 border-b border-slate-100 pb-3 last:border-0">
                <span className="grid size-10 place-items-center rounded-lg bg-brand-50 text-brand-700"><CalendarClock size={18} /></span>
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.date} at {item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-bold text-slate-900">Recent activity</h2>
          <div className="mt-4 space-y-4 text-sm">
            <p className="flex items-center gap-2 text-slate-600"><CheckCircle2 size={16} className="text-emerald-500" /> 18 assignments submitted</p>
            <p className="flex items-center gap-2 text-slate-600"><UserPlus size={16} className="text-brand-600" /> 2 students added this week</p>
            <p className="flex items-center gap-2 text-slate-600"><Upload size={16} className="text-violet-600" /> Course notes updated</p>
          </div>
        </Card>
      </div>
    </div>
  )

  const studentsSection = (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold text-brand-600">Assigned student access</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-950">My Students</h1>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          value={studentSearch}
          onChange={(event) => setStudentSearch(event.target.value)}
          className="control"
          placeholder="Search by name or email"
        />
        <select value={studentCourseFilter} onChange={(event) => setStudentCourseFilter(event.target.value)} className="control">
          <option value="All">All assigned courses</option>
          {assignedCourses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
      </div>
      <Table caption="Students enrolled in assigned courses">
        <thead><tr><th>Student</th><th>Course</th><th>Progress</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {filteredStudents.map((student) => (
            <tr key={student.id}>
              <td><p className="font-bold text-slate-900">{student.name}</p><p className="text-xs text-slate-500">{student.email}</p></td>
              <td>{student.course}</td>
              <td><div className="w-24"><div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-600" style={{ width: `${student.progress}%` }} /></div></div></td>
              <td><Badge variant="success">{student.status}</Badge></td>
              <td>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => setStudentModal(student)} aria-label={`View ${student.name}`}><Eye size={16} /></Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )

  const coursesSection = (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div><p className="text-sm font-bold text-brand-600">Assigned course access</p><h1 className="mt-1 text-2xl font-bold text-slate-950">{titleCaseSection}</h1></div>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {assignedCourses.map((course) => (
          <Card key={course.id} className="p-5">
            <div className="flex gap-4">
              {course.image && <img src={course.image} alt="" className="h-24 w-32 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1">
                <Badge variant="primary">{course.category}</Badge>
                <h2 className="mt-2 font-bold text-slate-900">{course.title}</h2>
                <p className="mt-1 text-sm text-slate-500">{course.lessons} lessons · {formatCurrency(course.price)}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )

  const classesSection = (
    <div className="space-y-5">
      <div className="flex items-end justify-between"><div><p className="text-sm font-bold text-brand-600">Live learning</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Manage Classes</h1></div><Button onClick={() => setClassModal(true)}><CalendarClock size={17} /> Schedule class</Button></div>
      <div className="grid gap-4 md:grid-cols-2">
        {classes.map((item) => (
          <Card key={item.id}>
            <Badge variant="primary">Scheduled</Badge>
            <h2 className="mt-3 font-bold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-500">{item.date} · {item.time}</p>
            <a href={item.url} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-bold text-brand-700">Open meeting URL</a>
            <button type="button" onClick={() => setClasses((current) => current.filter((entry) => entry.id !== item.id))} className="mt-4 block text-sm font-semibold text-red-500">Cancel class</button>
          </Card>
        ))}
      </div>
    </div>
  )

  const notesSection = (
    <div className="space-y-5">
      <header><p className="text-sm font-bold text-brand-600">Course resources</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Upload Notes</h1></header>
      <Card>
        <label className="block text-sm font-bold text-slate-700">Upload PDF for assigned course</label>
        <select id="note-course" className="control mt-2" defaultValue={assignedCourses[0]?.id}>
          {assignedCourses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
        <input
          type="file"
          accept=".pdf"
          data-course={assignedCourses[0]?.id}
          onChange={(event) => {
            const select = document.getElementById('note-course')
            event.target.dataset.course = select.value
            uploadNote(event)
            event.target.value = ''
          }}
          className="control mt-3"
        />
      </Card>
      <Table caption="Uploaded course notes">
        <thead><tr><th>File</th><th>Course</th><th>Uploaded</th><th>Actions</th></tr></thead>
        <tbody>{notes.map((note) => (
          <tr key={note.id}>
            <td className="font-bold text-slate-900">{note.name}</td>
            <td>{assignedCourses.find((course) => course.id === note.courseId)?.title || 'Assigned course'}</td>
            <td>{note.uploaded}</td>
            <td><div className="flex gap-1"><Button variant="ghost" size="sm" onClick={() => window.alert(`Demo preview: ${note.name}`)}><Eye size={16} /></Button><Button variant="ghost" size="sm" onClick={() => setNotes((current) => current.filter((item) => item.id !== note.id))}><Trash2 size={16} className="text-red-500" /></Button></div></td>
          </tr>
        ))}</tbody>
      </Table>
    </div>
  )

  const assignmentsSection = (
    <div className="space-y-5">
      <div className="flex items-end justify-between"><div><p className="text-sm font-bold text-brand-600">Grading</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Assignments</h1></div><Button onClick={() => setAssignmentModal(true)}><Plus size={17} /> Create assignment</Button></div>
      <Table caption="Teacher assignments and submissions">
        <thead><tr><th>Assignment</th><th>Course</th><th>Due date</th><th>Submissions</th><th>Action</th></tr></thead>
        <tbody>{assignments.map((assignment) => (
          <tr key={assignment.id}>
            <td className="font-bold text-slate-900">{assignment.title}</td>
            <td>{assignedCourses.find((course) => course.id === assignment.courseId)?.title}</td>
            <td>{assignment.due}</td>
            <td>{assignment.submissions}</td>
            <td><Button variant="outline" size="sm" onClick={() => window.alert('Demo submissions opened')}>View submissions</Button></td>
          </tr>
        ))}</tbody>
      </Table>
    </div>
  )

  const attendanceSection = (
    <div className="space-y-5">
      <header><p className="text-sm font-bold text-brand-600">Today</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Attendance</h1></header>
      <Table caption="Student attendance">
        <thead><tr><th>Student</th><th>Course</th><th>Status</th></tr></thead>
        <tbody>{students.filter((student) => assignedCourseIds.includes(student.courseId) || student.courseId > 100).map((student) => (
          <tr key={student.id}>
            <td className="font-bold text-slate-900">{student.name}</td>
            <td>{student.course}</td>
            <td>
              <select
                className="control max-w-40"
                value={attendance[student.id] || 'Present'}
                onChange={(event) => setAttendance((current) => ({ ...current, [student.id]: event.target.value }))}
              >
                <option>Present</option><option>Absent</option><option>Late</option>
              </select>
            </td>
          </tr>
        ))}</tbody>
      </Table>
    </div>
  )

  const resultsSection = (
    <div className="space-y-5">
      <header><p className="text-sm font-bold text-brand-600">Marks management</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Results</h1></header>
      <Table caption="Student results">
        <thead><tr><th>Student</th><th>Course</th><th>Marks</th></tr></thead>
        <tbody>{students.map((student) => (
          <tr key={student.id}>
            <td className="font-bold text-slate-900">{student.name}</td>
            <td>{student.course}</td>
            <td><input type="number" min="0" max="100" className="control max-w-28" value={results[student.id] || ''} onChange={(event) => setResults((current) => ({ ...current, [student.id]: event.target.value }))} /></td>
          </tr>
        ))}</tbody>
      </Table>
    </div>
  )

  const profileSection = (
    <Card className="max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-950">Teacher Profile</h1>
      {profileSaved ? <div className="mt-5 rounded-lg bg-emerald-50 p-4 text-sm font-bold text-emerald-700">Profile saved in this demo session.</div> : null}
      <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); setProfileSaved(true) }}>
        <div><label className="text-sm font-bold text-slate-700">Full name</label><input className="control mt-1" defaultValue={user?.name || 'Demo Teacher'} /></div>
        <div><label className="text-sm font-bold text-slate-700">Email</label><input type="email" className="control mt-1" defaultValue={user?.email || 'teacher@example.com'} /></div>
        <div className="sm:col-span-2"><label className="text-sm font-bold text-slate-700">Expertise</label><input className="control mt-1" defaultValue="Web development and data science" /></div>
        <div className="sm:col-span-2"><Button type="submit">Save profile</Button></div>
      </form>
    </Card>
  )

  const content = {
    dashboard,
    students: studentsSection,
    courses: coursesSection,
    'add-course': coursesSection,
    classes: classesSection,
    notes: notesSection,
    assignments: assignmentsSection,
    attendance: attendanceSection,
    results: resultsSection,
    profile: profileSection,
  }[section] || dashboard

  return (
    <div className="-mx-4 -my-10 flex gap-6 sm:-mx-6 lg:-mx-8">
      <div className="px-4 pt-6 sm:px-6 lg:px-8"><TeacherSidebar /></div>
      <main className="min-w-0 flex-1 pr-4 pt-6 sm:pr-6 lg:pr-8">{content}</main>

      <Modal
        open={Boolean(studentModal)}
        onClose={() => setStudentModal(null)}
        title={studentModal === 'add' ? 'Add student' : 'Student details'}
      >
        {studentModal === 'add' ? (
          <form onSubmit={addStudent} className="space-y-4">
            <div>
              <label className="text-sm font-bold text-slate-700">Student name</label>
              <input name="name" required className="control mt-1" placeholder="Student name" />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-700">Email</label>
              <input name="email" type="email" required className="control mt-1" placeholder="student@example.com" />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-700">Assigned course</label>
              <select name="course" className="control mt-1" required>
                {assignedCourses.map((course) => (
                  <option key={course.id} value={course.id}>{course.title}</option>
                ))}
              </select>
            </div>
            <Button type="submit" className="w-full">Add student</Button>
          </form>
        ) : studentModal && typeof studentModal === 'object' ? (
          <div className="space-y-3">
            <p><span className="font-bold text-slate-700">Name:</span> {studentModal.name}</p>
            <p><span className="font-bold text-slate-700">Email:</span> {studentModal.email}</p>
            <p><span className="font-bold text-slate-700">Course:</span> {studentModal.course}</p>
            <p><span className="font-bold text-slate-700">Progress:</span> {studentModal.progress}%</p>
            <Badge variant="success">{studentModal.status}</Badge>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(courseModal)}
        onClose={() => setCourseModal(null)}
        title={courseModal === 'new' ? 'Create course' : 'Edit course'}
      >
        <form onSubmit={submitCourse} className="space-y-4">
          <div>
            <label className="text-sm font-bold text-slate-700">Course title</label>
            <input
              required
              value={courseForm.title}
              onChange={(event) => setCourseForm((current) => ({ ...current, title: event.target.value }))}
              className="control mt-1"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-bold text-slate-700">Category</label>
              <select
                value={courseForm.category}
                onChange={(event) => setCourseForm((current) => ({ ...current, category: event.target.value }))}
                className="control mt-1"
              >
                <option>Development</option>
                <option>Design</option>
                <option>Business</option>
                <option>Marketing</option>
                <option>IT & Software</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-bold text-slate-700">Price</label>
              <input
                type="number"
                min="0"
                required
                value={courseForm.price}
                onChange={(event) => setCourseForm((current) => ({ ...current, price: event.target.value }))}
                className="control mt-1"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Number of lessons</label>
            <input
              type="number"
              min="1"
              value={courseForm.lessons}
              onChange={(event) => setCourseForm((current) => ({ ...current, lessons: event.target.value }))}
              className="control mt-1"
            />
          </div>
          <Button type="submit" className="w-full">{courseModal === 'new' ? 'Create course' : 'Save changes'}</Button>
        </form>
      </Modal>

      <Modal open={classModal} onClose={() => setClassModal(false)} title="Schedule online class">
        <form onSubmit={scheduleClass} className="space-y-4">
          <div>
            <label className="text-sm font-bold text-slate-700">Class title</label>
            <input name="title" required className="control mt-1" />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Course</label>
            <select name="course" className="control mt-1">
              {assignedCourses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="text-sm font-bold text-slate-700">Date</label><input name="date" type="date" required className="control mt-1" /></div>
            <div><label className="text-sm font-bold text-slate-700">Time</label><input name="time" type="time" required className="control mt-1" /></div>
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Meeting URL</label>
            <input name="url" type="url" required className="control mt-1" placeholder="https://meet.example.com/class" />
          </div>
          <Button type="submit" className="w-full">Schedule class</Button>
        </form>
      </Modal>

      <Modal open={assignmentModal} onClose={() => setAssignmentModal(false)} title="Create assignment">
        <form onSubmit={createAssignment} className="space-y-4">
          <div>
            <label className="text-sm font-bold text-slate-700">Assignment title</label>
            <input name="title" required className="control mt-1" />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Assigned course</label>
            <select name="course" className="control mt-1">
              {assignedCourses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Due date</label>
            <input name="due" type="date" required className="control mt-1" />
          </div>
          <Button type="submit" className="w-full">Create assignment</Button>
        </form>
      </Modal>
    </div>
  )
}

export default TeacherDashboard
