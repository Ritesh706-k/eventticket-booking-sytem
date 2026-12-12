export interface Filters {
  name: string
  venue: string
  category: string
  dateFrom: string // yyyy-mm-dd, as given by <input type="date">
  dateTo: string
  minPrice: string
  maxPrice: string
}

export const emptyFilters: Filters = {
  name: '',
  venue: '',
  category: '',
  dateFrom: '',
  dateTo: '',
  minPrice: '',
  maxPrice: '',
}

/** Map UI filters to the API's query parameters, skipping empty ones. */
export function buildSearchParams(filters: Filters): URLSearchParams {
  const params = new URLSearchParams()
  const set = (key: string, value: string) => {
    if (value.trim()) params.set(key, value.trim())
  }
  set('name', filters.name)
  set('venue', filters.venue)
  set('category', filters.category)
  set('min_price', filters.minPrice)
  set('max_price', filters.maxPrice)
  // Dates are whole local days, sent as absolute (UTC) instants.
  if (filters.dateFrom) set('date_from', new Date(`${filters.dateFrom}T00:00:00`).toISOString())
  if (filters.dateTo) set('date_to', new Date(`${filters.dateTo}T23:59:59.999`).toISOString())
  return params
}
