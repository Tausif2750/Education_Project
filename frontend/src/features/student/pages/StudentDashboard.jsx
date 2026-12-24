import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  TrendingUp,
} from 'lucide-react'
import Card from '../../../components/ui/Card'
import Button from '../../../components/ui/Button'
import Badge from '../../../components/ui/Badge'
import StudentSidebar from '../components/StudentSidebar'
import StatCard from '../components/StatCard'
import LearningChart from '../components/LearningChart'
import { useAuth } from '../../../auth/AuthContext'

const activities = [
  { title: 'Completed “JavaScript Fundamentals”', time: 'Today, 9:30 AM', tone: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  { title: 'Submitted UI Design assignment', time: 'Yesterday, 4:15 PM', tone: 'bg-brand-100 text-brand-700', icon: BookOpenCheck },
  { title: 'New certificate available', time: 'Nov 20, 11:20 AM', tone: 'bg-amber-100 text-amber-700', icon: GraduationCap },
]

const assignments = [
  { title: 'React Components Project', course: 'Complete Web Development', due: 'Nov 26', status: 'Due soon', progress: 70 },
  { title: 'Wireframe Presentation', course: 'UI/UX Design Masterclass', due: 'Nov 28', status: 'In progress', progress: 45 },
  { title: 'Marketing Campaign Plan', course: 'Digital Marketing Strategy', due: 'Dec 02', status: 'Not started', progress: 10 },
]

const courseProgress = [
  { title: 'Complete Web Development', progress: 72, image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=300&q=80' },
  { title: 'UI/UX Design Masterclass', progress: 58, image: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=300&q=80' },
]

function StudentDashboard() {
  const { user } = useAuth()
  const firstName = user?.name?.split(/[\s@]/)[0] || 'Student'

  return (
    <div className="-mx-4 -my-10 flex gap-6 sm:-mx-6 lg:-mx-8">
      <div className="px-4 pt-6 sm:px-6 lg:px-8">
        <StudentSidebar />
      </div>

      <div className="min-w-0 flex-1 pr-4 pt-6 sm:pr-6 lg:pr-8">
        <header className="mb-6">
          <p className="text-sm font-semibold text-brand-600">Student Dashboard</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-950 sm:text-3xl">
            Welcome back, {firstName}!
          </h1>
          <p className="mt-2 text-sm text-slate-500">Here is your learning overview for today.</p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Enrolled Courses" value="8" detail="2 added this month" icon={BookOpenCheck} />
          <StatCard title="Completed Courses" value="3" detail="One in the last week" icon={CheckCircle2} tone="bg-emerald-50 text-emerald-700" />
          <StatCard title="Upcoming Classes" value="5" detail="Next class today at 3 PM" icon={CalendarDays} tone="bg-violet-50 text-violet-700" />
          <StatCard title="Average Progress" value="64%" detail="+8% from last month" icon={TrendingUp} tone="bg-amber-50 text-amber-700" />
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Learning Progress</h2>
                <p className="mt-1 text-sm text-slate-500">Weekly course completion</p>
              </div>
              <Badge variant="primary">+8%</Badge>
            </div>
            <div className="mt-4">
              <LearningChart />
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Course Progress</h2>
              <button type="button" className="text-sm font-bold text-brand-700">View all</button>
            </div>
            <div className="mt-5 space-y-5">
              {courseProgress.map((course) => (
                <div key={course.title} className="flex gap-3">
                  <img src={course.image} alt="" className="size-14 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">{course.title}</p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand-600" style={{ width: `${course.progress}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{course.progress}% complete</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.35fr]">
          <Card>
            <h2 className="text-lg font-bold text-slate-900">Recent Activities</h2>
            <div className="mt-5 space-y-5">
              {activities.map(({ title, time, tone, icon: Icon }) => (
                <div key={title} className="flex items-start gap-3">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${tone}`}>
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{title}</p>
                    <p className="mt-1 text-xs text-slate-400">{time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Upcoming Assignments</h2>
              <Button variant="ghost" size="sm">
                View all <ArrowRight size={15} aria-hidden="true" />
              </Button>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {assignments.map((assignment) => (
                <div key={assignment.title} className="grid gap-3 py-4 first:pt-0 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div>
                    <p className="font-bold text-slate-900">{assignment.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{assignment.course}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant={assignment.status === 'Due soon' ? 'danger' : 'neutral'}>
                        {assignment.status}
                      </Badge>
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Clock3 size={13} aria-hidden="true" /> Due {assignment.due}
                      </span>
                    </div>
                  </div>
                  <div className="text-right text-xs font-bold text-slate-500">{assignment.progress}%</div>
                </div>
              ))}
            </div>
          </Card>
        </section>
      </div>
    </div>
  )
}

export default StudentDashboard
