import { Search } from 'lucide-react'
import { formatCurrency } from '../../utils/formatCurrency'

function CourseFilters({
  search,
  onSearch,
  category,
  onCategory,
  price,
  onPrice,
  sort,
  onSort,
}) {
  return (
    <div className="card grid gap-3 p-4 md:grid-cols-2 lg:grid-cols-4">
      <div className="relative md:col-span-2 lg:col-span-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          className="control pl-10"
          placeholder="Search courses"
          aria-label="Search courses"
        />
      </div>
      <select value={category} onChange={(event) => onCategory(event.target.value)} className="control" aria-label="Filter by category">
        <option value="All">All categories</option>
        <option value="Development">Development</option>
        <option value="Design">Design</option>
        <option value="Marketing">Marketing</option>
        <option value="Business">Business</option>
        <option value="IT & Software">IT & Software</option>
        <option value="Languages">Languages</option>
      </select>
      <select value={price} onChange={(event) => onPrice(event.target.value)} className="control" aria-label="Filter by price">
        <option value="All">All prices</option>
        <option value="under2000">Under {formatCurrency(2000)}</option>
        <option value="2000to4000">{formatCurrency(2000)} - {formatCurrency(4000)}</option>
        <option value="over4000">Over {formatCurrency(4000)}</option>
      </select>
      <select value={sort} onChange={(event) => onSort(event.target.value)} className="control" aria-label="Sort courses">
        <option value="popular">Most popular</option>
        <option value="priceLow">Price: low to high</option>
        <option value="priceHigh">Price: high to low</option>
        <option value="rating">Highest rated</option>
      </select>
    </div>
  )
}

export default CourseFilters
