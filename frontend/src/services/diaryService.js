import { apiRequest } from './apiClient'

export async function fetchDiaryByDate(dateISO) {
  const res = await apiRequest(`/diary?date=${encodeURIComponent(dateISO)}`)
  if (!res.ok) {
    throw new Error(res.message || 'Failed to load diary entry')
  }
  return res.data?.entry || null
}

export async function fetchDiaryByMonth(monthStr) {
  const res = await apiRequest(`/diary?month=${encodeURIComponent(monthStr)}`)
  if (!res.ok) {
    throw new Error(res.message || 'Failed to load monthly diary metadata')
  }
  return res.data?.entries || []
}

export async function upsertDiaryEntry(dateISO, payload) {
  const res = await apiRequest(`/diary/${encodeURIComponent(dateISO)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    return { ok: false, message: res.message || 'Failed to save diary entry' }
  }
  return { ok: true, entry: res.data?.entry || null }
}

export async function removeDiaryEntry(dateISO) {
  const res = await apiRequest(`/diary/${encodeURIComponent(dateISO)}`, {
    method: 'DELETE',
  })
  if (!res.ok) {
    return { ok: false, message: res.message || 'Failed to delete diary entry' }
  }
  return { ok: true }
}

function getCurrentMonthStr() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export async function getMoods(_userId, monthStr = getCurrentMonthStr()) {
  try {
    const entries = await fetchDiaryByMonth(monthStr)
    const map = {}
    for (const item of entries) {
      if (item.mood) map[item.entryDate] = item.mood
    }
    return map
  } catch {
    return {}
  }
}

export async function saveMood(_userId, dateISO, moodId) {
  const res = await upsertDiaryEntry(dateISO, { mood: moodId || null })
  return { ok: res.ok, entry: res.entry }
}

export async function getJournals(_userId, dateISO) {
  if (!dateISO) return {}
  try {
    const entry = await fetchDiaryByDate(dateISO)
    if (!entry || !entry.content) return {}
    return {
      [dateISO]: { text: entry.content, updatedAt: entry.updatedAt },
    }
  } catch {
    return {}
  }
}

export async function saveJournalEntry(_userId, dateISO, text) {
  const res = await upsertDiaryEntry(dateISO, { content: text })
  return { ok: res.ok, entry: res.entry }
}

export async function deleteJournalEntry(_userId, dateISO) {
  const res = await upsertDiaryEntry(dateISO, { content: '' })
  return { ok: res.ok, entry: res.entry }
}

export async function getStickers(_userId, monthStr = getCurrentMonthStr()) {
  try {
    const entries = await fetchDiaryByMonth(monthStr)
    const map = {}
    for (const item of entries) {
      if (Array.isArray(item.stickers) && item.stickers.length > 0) {
        map[item.entryDate] = item.stickers
      }
    }
    return map
  } catch {
    return {}
  }
}

export async function saveDateStickers(_userId, dateISO, stickerIds) {
  const res = await upsertDiaryEntry(dateISO, { stickers: stickerIds })
  return { ok: res.ok, entry: res.entry }
}
