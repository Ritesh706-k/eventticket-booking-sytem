import { useState, type FormEvent } from 'react'
import { CATEGORIES } from '../lib/categories'
import { emptyFilters, type Filters } from '../lib/search'
import { Field } from './Field'
import { Icon } from './Icon'

export function SearchFilters({ onSearch }: { onSearch: (filters: Filters) => void }) {
  const [filters, setFilters] = useState(emptyFilters)
  const bind = (key: keyof Filters) => ({
    value: filters[key],
    onChange: (e: { target: { value: string } }) =>
      setFilters((f) => ({ ...f, [key]: e.target.value })),
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    onSearch(filters)
  }

  function clear() {
    setFilters(emptyFilters)
    onSearch(emptyFilters)
  }

  return (
    <form onSubmit={submit} aria-label="Search events" className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
      <Field label="Event name" placeholder="e.g. Jazz" {...bind('name')} />
      <Field label="Venue" placeholder="e.g. Arena" {...bind('venue')} />
      <label className="label">
        Category
        <select className="input" {...bind('category')}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c[0].toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Min price" type="number" min={0} {...bind('minPrice')} />
        <Field label="Max price" type="number" min={0} {...bind('maxPrice')} />
      </div>
      <Field label="From date" type="date" {...bind('dateFrom')} />
      <Field label="To date" type="date" {...bind('dateTo')} />
      <div className="flex items-end gap-2 sm:col-span-2">
        <button type="submit" className="btn-primary min-w-32 flex-1 lg:ml-auto lg:flex-none">
          <Icon name="search" />
          Search
        </button>
        <button type="button" onClick={clear} className="btn-secondary">
          Clear
        </button>
      </div>
    </form>
  )
}
