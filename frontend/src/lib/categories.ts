export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const

/** One muted accent per category, used as a thin marker rather than a background. */
const DOTS: Record<string, string> = {
  concert: 'bg-violet-600',
  conference: 'bg-sky-600',
  sports: 'bg-emerald-600',
  theatre: 'bg-amber-600',
}

export const categoryDot = (category: string) => DOTS[category] ?? 'bg-slate-500'
