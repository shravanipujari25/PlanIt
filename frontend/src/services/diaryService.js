// Temporary frontend diary service with a replaceable API interface.
// All diary data (moods, journals, stickers) is strictly scoped to the authenticated user's ID.

const STORAGE_PREFIX = 'planit_diary_v1'

function getKey(userId, kind) {
  return `${STORAGE_PREFIX}_${userId}_${kind}`
}

function readMap(userId, kind) {
  try {
    const raw = localStorage.getItem(getKey(userId, kind))
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function writeMap(userId, kind, map) {
  try {
    localStorage.setItem(getKey(userId, kind), JSON.stringify(map))
  } catch {
    // Ignore storage quota errors
  }
}

export async function getMoods(userId) {
  return readMap(userId, 'moods')
}

export async function saveMood(userId, dateISO, moodId) {
  const map = readMap(userId, 'moods')
  if (moodId) {
    map[dateISO] = moodId
  } else {
    delete map[dateISO]
  }
  writeMap(userId, 'moods', map)
  return { ok: true, data: map }
}

export async function getJournals(userId) {
  return readMap(userId, 'journals')
}

export async function saveJournalEntry(userId, dateISO, text) {
  const map = readMap(userId, 'journals')
  if (text.trim()) {
    map[dateISO] = { text, updatedAt: new Date().toISOString() }
  } else {
    delete map[dateISO]
  }
  writeMap(userId, 'journals', map)
  return { ok: true, data: map }
}

export async function deleteJournalEntry(userId, dateISO) {
  const map = readMap(userId, 'journals')
  delete map[dateISO]
  writeMap(userId, 'journals', map)
  return { ok: true, data: map }
}

export async function getStickers(userId) {
  return readMap(userId, 'stickers')
}

export async function saveDateStickers(userId, dateISO, stickerIds) {
  const map = readMap(userId, 'stickers')
  if (stickerIds.length > 0) {
    map[dateISO] = stickerIds
  } else {
    delete map[dateISO]
  }
  writeMap(userId, 'stickers', map)
  return { ok: true, data: map }
}
