import { ArrowRight, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import Card from '../ui/Card'
import { formatCurrency } from '../../utils/formatCurrency'

function CourseCard({ course }) {
  return (
    <Card className="group overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={course.image}
          alt=""
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-700 shadow-sm">
          {course.category}
        </span>
      </div>
      <div className="p-5">
        <h3 className="line-clamp-2 min-h-12 text-lg font-bold leading-6 text-slate-900">
          {course.title}
        </h3>
        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">{course.instructorAvatar && <img className="size-8 rounded-full object-cover" src={course.instructorAvatar} alt="" />}by {course.instructor}</p>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
          <div className="flex items-center gap-1.5">
            <Star size={16} className="fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="text-sm font-bold text-slate-800">{course.rating}</span>
            <span className="text-xs text-slate-400">
              ({(course.reviewsCount ?? course.reviews)?.toLocaleString()})
            </span>
          </div>
          <span className="text-lg font-bold text-brand-700">{formatCurrency(course.price)}</span>
        </div>
        <Link to={`/courses/${course.id}`} className="mt-4 block">
          <Button variant="outline" className="w-full">
            View Details
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </Card>
  )
}

export default CourseCard
