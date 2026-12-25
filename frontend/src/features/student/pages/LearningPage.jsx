import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../../auth/AuthContext'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Upload,
} from 'lucide-react'
import { jsPDF } from 'jspdf'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import LessonSidebar from '../components/LessonSidebar'
import { allLessons, chapters } from '../../../data/learningContent'
import { apiRequest, getCourse } from '../../../services/api'
import { usePersistentData } from '../../../hooks/usePersistentData'

function LearningPage() {
  const { courseId } = useParams()
  const { token } = useAuth()
  const [courseResult, setCourseResult] = useState({ id: null, course: null, enrolled: false, accessError: false, loading: true })
  const [progress, setProgress] = usePersistentData(`edumanage-learning-progress-${courseId}`, {
    activeLessonId: allLessons[0].id,
    completedLessons: [1, 2],
  })
  const activeLessonId = progress?.activeLessonId || allLessons[0].id
  const completedLessons = progress?.completedLessons || []
  const setActiveLessonId = (id) => setProgress((current) => ({ ...current, activeLessonId: id }))
  const setCompletedLessons = (update) => setProgress((current) => ({
    ...current,
    completedLessons: typeof update === 'function' ? update(current.completedLessons || []) : update,
  }))

  useEffect(() => {
    let active = true
    Promise.allSettled([
      getCourse(courseId, token),
      apiRequest(`/enrollments/${encodeURIComponent(courseId)}`, { token }),
    ]).then(([courseResponse, accessResponse]) => {
      if (!active) return
      setCourseResult({
        id: courseId,
        course: courseResponse.status === 'fulfilled' ? courseResponse.value : null,
        enrolled: accessResponse.status === 'fulfilled' && accessResponse.value.enrolled,
        accessError: accessResponse.status === 'rejected',
        loading: false,
      })
    })
    return () => { active = false }
  }, [courseId, token])
  const courseLoading = courseResult.id !== courseId || courseResult.loading
  const course = courseResult.id === courseId ? courseResult.course : null

  const activeIndex = allLessons.findIndex((lesson) => lesson.id === activeLessonId)
  const activeLesson = allLessons[activeIndex] || allLessons[0]
  const lessonProgressPercent = Math.round((completedLessons.length / allLessons.length) * 100)
  const isComplete = completedLessons.includes(activeLesson.id)

  const currentAssignment = useMemo(
    () => ({
      title: 'Build a practical course project',
      due: 'November 28',
      description:
        'Apply the concepts from this lesson to create a polished project, then submit a short project summary.',
    }),
    [],
  )

  const selectLesson = (lesson) => setActiveLessonId(lesson.id)

  const markComplete = () => {
    setCompletedLessons((current) =>
      current.includes(activeLesson.id)
        ? current
        : [...current, activeLesson.id],
    )
  }

  const moveLesson = (offset) => {
    const nextIndex = Math.max(0, Math.min(allLessons.length - 1, activeIndex + offset))
    setActiveLessonId(allLessons[nextIndex].id)
  }

  const downloadNotes = () => {
    const pdf = new jsPDF()
    pdf.setFontSize(20)
    pdf.text(course.title, 20, 24)
    pdf.setFontSize(12)
    pdf.text(`Lesson: ${activeLesson.title}`, 20, 38)
    pdf.text('EduManage demo course notes', 20, 50)
    pdf.setFontSize(11)
    const lines = pdf.splitTextToSize(activeLesson.description, 170)
    pdf.text(lines, 20, 64)
    pdf.save(`edumanage-${activeLesson.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-notes.pdf`)
  }

  if (courseLoading) return <div className="card p-10 text-center text-slate-600">Loading lesson…</div>
  if (!course) return <div className="card p-10 text-center"><h1 className="text-xl font-bold">Course not found</h1><Link to="/courses" className="mt-4 inline-block text-brand-700">Browse courses</Link></div>
  if (!courseResult.enrolled) {
    return (
      <Card className="mx-auto max-w-xl p-10 text-center">
        <h1 className="text-2xl font-bold text-slate-950">Course access is locked</h1>
        <p className="mt-3 text-slate-600">
          {courseResult.accessError
            ? 'We could not confirm your enrollment. Please sign in again and retry.'
            : 'Complete the UPI payment for this course to open its lessons.'}
        </p>
        <Link to={`/checkout/${course.id}`} className="mt-5 inline-block"><Button>Go to UPI checkout</Button></Link>
      </Card>
    )
  }

  return (
    <div className="-mx-4 -my-10 lg:-mx-8">
      <div className="grid lg:grid-cols-[280px_minmax(0,1fr)]">
        <LessonSidebar
          chapters={chapters}
          activeLessonId={activeLesson.id}
          completedLessons={completedLessons}
          onSelectLesson={selectLesson}
        />

        <main className="min-w-0 bg-brand-background">
          <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
              <Link
                to="/student/dashboard"
                className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-brand-700"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Dashboard
              </Link>
              <div className="flex min-w-36 items-center gap-3 sm:min-w-52">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all duration-500"
                    style={{ width: `${lessonProgressPercent}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-600">{lessonProgressPercent}%</span>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
            <Card className="overflow-hidden p-0">
              <div className="aspect-video bg-slate-950">
                <video
                  key={activeLesson.video}
                  controls
                  autoPlay={false}
                  poster={course.image}
                  className="h-full w-full object-contain"
                >
                  <source src={activeLesson.video} type="video/mp4" />
                  Your browser does not support the video element.
                </video>
              </div>
            </Card>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-3xl">
                <p className="text-sm font-semibold text-brand-600">{activeLesson.chapterTitle}</p>
                {course.liveUrl && <a href={course.liveUrl} target="_blank" rel="noopener noreferrer" className="my-3 inline-flex rounded-xl bg-blue-700 px-5 py-3 font-bold text-white">Join live class ↗</a>}
                <h1 className="mt-1 text-2xl font-bold text-slate-950 sm:text-3xl">
                  {activeLesson.title}
                </h1>
                <p className="mt-3 leading-7 text-slate-600">{activeLesson.description}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button variant="secondary" onClick={downloadNotes}>
                  <Download size={17} aria-hidden="true" />
                  Notes
                </Button>
                <Button variant={isComplete ? 'secondary' : 'primary'} onClick={markComplete}>
                  {isComplete ? (
                    <><CheckCircle2 size={17} aria-hidden="true" /> Completed</>
                  ) : (
                    'Mark complete'
                  )}
                </Button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 border-y border-slate-200 py-5 sm:grid-cols-2">
              <Button
                variant="secondary"
                className="justify-start"
                disabled={activeIndex === 0}
                onClick={() => moveLesson(-1)}
              >
                <ArrowLeft size={17} aria-hidden="true" />
                Previous lesson
              </Button>
              <Button
                variant="secondary"
                className="justify-end"
                disabled={activeIndex === allLessons.length - 1}
                onClick={() => moveLesson(1)}
              >
                Next lesson
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
            </div>

            <Card className="mt-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
                    <FileText size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Assignment</p>
                    <h2 className="mt-1 font-bold text-slate-900">{currentAssignment.title}</h2>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                      {currentAssignment.description}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <p className="text-xs text-slate-400">Due date</p>
                  <p className="mt-1 text-sm font-bold text-slate-800">{currentAssignment.due}</p>
                  <Button variant="outline" size="sm" className="mt-3">
                    <Upload size={15} aria-hidden="true" />
                    Submit
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}

export default LearningPage
