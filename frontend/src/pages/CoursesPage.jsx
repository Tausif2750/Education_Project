import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import CourseCard from '../components/courses/CourseCard'
import CourseFilters from '../components/courses/CourseFilters'
import { getCourseList } from '../services/api'

function CoursesPage() {
  const { category: categoryParam } = useParams()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(categoryParam || 'All')
  const [price, setPrice] = useState('All')
  const [sort, setSort] = useState('popular')
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    getCourseList()
      .then((items) => { if (active) setCourses(items) })
      .catch((error) => { if (active) setLoadError(error.message || 'Could not load courses') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const filteredCourses = useMemo(() => {
    const result = courses.filter((course) => {
      const isPublished = course.status !== 'Pending' && course.published !== false
      const matchesSearch =
        course.title.toLowerCase().includes(search.trim().toLowerCase()) ||
        course.instructor.toLowerCase().includes(search.trim().toLowerCase())
      const normalizeCategory = (value) =>
        value.toLowerCase().replaceAll('&', '').replaceAll('-', ' ').replace(/\s+/g, ' ').trim()
      const matchesCategory =
        category === 'All' ||
        normalizeCategory(course.category) === normalizeCategory(category)
      const matchesPrice =
        price === 'All' ||
        (price === 'under2000' && course.price < 2000) ||
        (price === '2000to4000' && course.price >= 2000 && course.price <= 4000) ||
        (price === 'over4000' && course.price > 4000)

      return isPublished && matchesSearch && matchesCategory && matchesPrice
    })

    if (sort === 'priceLow') result.sort((a, b) => a.price - b.price)
    if (sort === 'priceHigh') result.sort((a, b) => b.price - a.price)
    if (sort === 'rating') result.sort((a, b) => b.rating - a.rating)
    if (sort === 'popular') result.sort((a, b) => b.reviewsCount - a.reviewsCount)

    return result
  }, [courses, search, category, price, sort])

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold uppercase tracking-wider text-brand-600">Explore learning</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">All Courses</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Find expert-led courses that help you build practical skills and advance your career.
        </p>
      </header>

      <CourseFilters
        search={search}
        onSearch={setSearch}
        category={category}
        onCategory={setCategory}
        price={price}
        onPrice={setPrice}
        sort={sort}
        onSort={setSort}
      />

      {loading && <p className="text-sm text-slate-500">Loading courses from MongoDB…</p>}
      {loadError && <div className="card p-5 text-sm text-red-700">{loadError}. Start the EduManage server and seed the catalog.</div>}

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'} found
        </p>
      </div>

      {filteredCourses.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCourses.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
      ) : (
        <div className="card p-10 text-center">
          <h2 className="text-lg font-bold text-slate-900">No courses found</h2>
          <p className="mt-2 text-sm text-slate-500">Try changing your search or filters.</p>
        </div>
      )}
    </div>
  )
}

export default CoursesPage
