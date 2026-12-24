import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Globe,
  PlayCircle,
  Star,
  UserRound,
} from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { formatCurrency } from '../utils/formatCurrency'
import Syllabus from '../components/courses/Syllabus'
import { getCourse } from '../services/api'

function CourseDetailsPage() {
  const { courseId } = useParams()
  const [courseResult, setCourseResult] = useState({ id: null, course: null, loading: true })

  useEffect(() => {
    let active = true
    getCourse(courseId)
      .then((item) => { if (active) setCourseResult({ id: courseId, course: item, loading: false }) })
      .catch(() => { if (active) setCourseResult({ id: courseId, course: null, loading: false }) })
    return () => { active = false }
  }, [courseId])
  const loading = courseResult.id !== courseId || courseResult.loading
  const course = courseResult.id === courseId ? courseResult.course : null

  if (loading) {
    return <div className="card p-10 text-center text-slate-600">Loading course…</div>
  }

  if (!course) {
    return (
      <div className="card p-10 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Course not found</h1>
        <Link to="/courses" className="mt-5 inline-block text-sm font-bold text-brand-700">
          Browse all courses
        </Link>
      </div>
    )
  }
  if (course.status === 'Pending' || course.published === false) {
    return (
      <div className="card p-10 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Course unavailable</h1>
        <p className="mt-2 text-slate-600">This course is not currently published.</p>
        <Link to="/courses" className="mt-5 inline-block text-sm font-bold text-brand-700">
          Browse published courses
        </Link>
      </div>
    )
  }

  const instructorImage =
    course.instructorAvatar ||
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80'

  return (
    <div className="-mx-4 -my-10 sm:-mx-6 lg:-mx-8">
      <section className="bg-slate-950 px-4 py-10 text-white sm:px-6 lg:px-8 lg:py-14">
        <div className="mx-auto max-w-7xl">
          <Link to="/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to courses
          </Link>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
            <div>
              <span className="rounded-full bg-brand-600 px-3 py-1 text-xs font-bold">
                {course.category}
              </span>
              <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight text-white sm:text-4xl">
                {course.title}
              </h1>
              <p className="mt-4 max-w-2xl leading-7 text-slate-300">{course.description}</p>
              <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-300">
                <span className="flex items-center gap-1.5 text-amber-400">
                  <Star size={17} className="fill-current" aria-hidden="true" />
                  <strong className="text-white">{course.rating}</strong>
                  <span className="text-slate-400">({course.reviewsCount.toLocaleString()} reviews)</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock3 size={17} aria-hidden="true" />
                  {course.duration}
                </span>
                <span className="flex items-center gap-1.5">
                  <UserRound size={17} aria-hidden="true" />
                  by {course.instructor}
                </span>
              </div>
            </div>
            <div className="overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-slate-900 lg:row-span-2">
              <img src={course.image} alt="" className="aspect-video w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
        <div className="space-y-8">
          <Card>
            <h2 className="text-xl font-bold text-slate-900">What students will learn</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {course.learn.map((item) => (
                <div key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
                  {item}
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-end justify-between">
              <h2 className="text-xl font-bold text-slate-900">Course syllabus</h2>
              <p className="text-sm text-slate-500">{course.lessons} lessons</p>
            </div>
            <div className="mt-5">
              <Syllabus sections={course.syllabus} />
            </div>
          </Card>

          <Card>
            <h2 className="text-xl font-bold text-slate-900">About the instructor</h2>
            <div className="mt-5 flex items-start gap-4">
              <img src={instructorImage} alt={course.instructor} className="size-16 rounded-full object-cover" />
              <div>
                <h3 className="font-bold text-slate-900">{course.instructor}</h3>
                <p className="text-sm text-brand-700">{course.instructorTitle}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{course.instructorBio}</p>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="text-xl font-bold text-slate-900">Student reviews</h2>
            <div className="mt-5 divide-y divide-slate-100">
              {course.reviews.map((review) => (
                <article key={review.name} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">{review.name}</h3>
                    <span className="flex items-center gap-1 text-sm font-bold text-amber-500">
                      <Star size={15} className="fill-current" aria-hidden="true" />
                      {review.rating}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{review.text}</p>
                </article>
              ))}
            </div>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            <p className="text-3xl font-extrabold text-slate-950">{formatCurrency(course.price)}</p>
            <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Clock3 size={17} className="text-brand-600" aria-hidden="true" />
                Duration: {course.duration}
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <PlayCircle size={17} className="text-brand-600" aria-hidden="true" />
                {course.lessons} on-demand lessons
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Globe size={17} className="text-brand-600" aria-hidden="true" />
                Full lifetime access
              </div>
            </div>
            <Link to={`/checkout/${course.id}`} className="mt-6 block">
              <Button className="w-full" size="lg">
                Purchase Course (Demo)
              </Button>
            </Link>
          </Card>
        </aside>
      </main>
    </div>
  )
}

export default CourseDetailsPage
