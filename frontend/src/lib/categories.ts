export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const

const STYLES: Record<string, { gradient: string; icon: string }> = {
  concert: { gradient: 'from-fuchsia-500 to-brand-600', icon: '🎸' },
  conference: { gradient: 'from-sky-500 to-indigo-600', icon: '🎤' },
  sports: { gradient: 'from-emerald-500 to-teal-600', icon: '🏟️' },
  theatre: { gradient: 'from-amber-500 to-rose-600', icon: '🎭' },
}

export const categoryStyle = (category: string) =>
  STYLES[category] ?? { gradient: 'from-slate-500 to-slate-700', icon: '🎫' }
