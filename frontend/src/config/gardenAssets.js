import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  subDays,
  subWeeks,
  subMonths,
  subYears,
  addDays,
  isWithinInterval,
  parseISO,
} from 'date-fns'

export const CATEGORY_BOTANICAL_META = {
  Work: { color: '#2563EB', bg: '#DBEAFE', plant: 'Bluebell' },
  Study: { color: '#8B5CF6', bg: '#EDE9FE', plant: 'Lavender' },
  Personal: { color: '#10B981', bg: '#D1FAE5', plant: 'Sage Fern' },
  Fitness: { color: '#F59E0B', bg: '#FEF3C7', plant: 'Sunflower' },
  Other: { color: '#EC4899', bg: '#FCE7F3', plant: 'Wild Rose' },
}

export function getCategoryMeta(name) {
  return CATEGORY_BOTANICAL_META[name] || CATEGORY_BOTANICAL_META.Other
}

export function getDateRangeBounds(rangeKey, customStart, customEnd) {
  const now = new Date()
  switch (rangeKey) {
    case 'week': {
      const start = startOfWeek(now, { weekStartsOn: 1 })
      const end = endOfWeek(now, { weekStartsOn: 1 })
      const prevStart = subWeeks(start, 1)
      const prevEnd = subWeeks(end, 1)
      return { start, end, prevStart, prevEnd, label: 'This week' }
    }
    case 'month': {
      const start = startOfMonth(now)
      const end = endOfMonth(now)
      const prevStart = startOfMonth(subMonths(now, 1))
      const prevEnd = endOfMonth(subMonths(now, 1))
      return { start, end, prevStart, prevEnd, label: 'This month' }
    }
    case 'year': {
      const start = startOfYear(now)
      const end = endOfYear(now)
      const prevStart = startOfYear(subYears(now, 1))
      const prevEnd = endOfYear(subYears(now, 1))
      return { start, end, prevStart, prevEnd, label: 'This year' }
    }
    case 'custom': {
      const s = customStart ? parseISO(customStart) : subDays(now, 14)
      const e = customEnd ? parseISO(customEnd) : now
      const start = s <= e ? s : e
      const end = s <= e ? e : s
      return { start, end, prevStart: null, prevEnd: null, label: 'Custom range' }
    }
    case 'all':
    default:
      return { start: null, end: null, prevStart: null, prevEnd: null, label: 'All time' }
  }
}

export function isIsoInRange(iso, start, end) {
  if (!start || !end) return true
  if (!iso) return false
  try {
    const d = parseISO(iso.slice(0, 10))
    return isWithinInterval(d, { start, end })
  } catch {
    return false
  }
}

export function computeStreaks(personalTasks) {
  const completedDates = new Set(
    personalTasks
      .filter((t) => t.completed && t.completedAt)
      .map((t) => t.completedAt.slice(0, 10))
  )

  if (completedDates.size === 0) {
    return { currentStreak: 0, longestStreak: 0, completedDates }
  }

  // Current streak: consecutive days ending today or yesterday
  const today = new Date()
  const todayIso = format(today, 'yyyy-MM-dd')
  const yesterdayIso = format(subDays(today, 1), 'yyyy-MM-dd')

  let currentStreak = 0
  let cursor = completedDates.has(todayIso)
    ? today
    : completedDates.has(yesterdayIso)
    ? subDays(today, 1)
    : null

  while (cursor) {
    const iso = format(cursor, 'yyyy-MM-dd')
    if (completedDates.has(iso)) {
      currentStreak += 1
      cursor = subDays(cursor, 1)
    } else {
      break
    }
  }

  // Longest streak across all recorded dates
  const sorted = Array.from(completedDates).sort()
  let longestStreak = 1
  let run = 1
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = parseISO(sorted[i - 1])
    const expected = format(addDays(prev, 1), 'yyyy-MM-dd')
    if (sorted[i] === expected) {
      run += 1
      if (run > longestStreak) longestStreak = run
    } else {
      run = 1
    }
  }

  return { currentStreak, longestStreak, completedDates }
}
