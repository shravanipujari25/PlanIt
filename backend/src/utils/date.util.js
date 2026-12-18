export function normalizeTimeZone(tz) {
  if (!tz || typeof tz !== 'string') return 'UTC'
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz })
    return tz
  } catch {
    return 'UTC'
  }
}

export function toLocalDateString(dateInput = new Date(), tz = 'UTC') {
  const safeTz = normalizeTimeZone(tz)
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput)
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

export function getTimeZoneOffsetMinutes(date, tz) {
  const safeTz = normalizeTimeZone(tz)
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const map = {}
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value)
  }
  const hour = map.hour === 24 ? 0 : map.hour
  const asUtc = Date.UTC(
    map.year,
    map.month - 1,
    map.day,
    hour,
    map.minute,
    map.second
  )
  return Math.round((asUtc - date.getTime()) / 60000)
}

export function getLocalDayBoundsUtc(dateInput = new Date(), tz = 'UTC') {
  const safeTz = normalizeTimeZone(tz)
  const localDate = toLocalDateString(dateInput, safeTz)
  const [y, m, d] = localDate.split('-').map(Number)
  const roughUtc = new Date(Date.UTC(y, m - 1, d, 0, 0, 0))
  const offsetMins = getTimeZoneOffsetMinutes(roughUtc, safeTz)
  const startUtc = new Date(roughUtc.getTime() - offsetMins * 60000)
  const endUtc = new Date(startUtc.getTime() + 24 * 60 * 60 * 1000 - 1)
  return { startUtc, endUtc, localDate }
}
