import { GARDEN_MILESTONES } from '../config/gardenMilestones'
import { BOTANICAL_ACHIEVEMENTS } from '../config/achievementConfig'

// Temporary frontend persistence service for The Productivity Garden.
// Replace with authenticated backend endpoints (/api/garden) when ready.
const STORAGE_PREFIX = 'planit_garden_v1_'

function getKey(userId) {
  return `${STORAGE_PREFIX}${userId || 'guest'}`
}

function readState(userId) {
  try {
    const raw = localStorage.getItem(getKey(userId))
    if (raw) {
      return JSON.parse(raw)
    }
  } catch {
    // Ignore storage errors
  }
  return {
    lifetimeCompleted: 0,
    unlockedMilestones: {},
    unlockedAchievements: {},
  }
}

function writeState(userId, state) {
  try {
    localStorage.setItem(getKey(userId), JSON.stringify(state))
  } catch {
    // Ignore storage errors
  }
}

export async function syncGardenProgress(
  userId,
  { lifetimeCompleted, longestStreak, totalFocusMinutes }
) {
  const prev = readState(userId)
  const todayISO = new Date().toISOString().slice(0, 10)
  // Lifetime progress never shrinks even if tasks are later reopened or archived
  const nextLifetime = Math.max(prev.lifetimeCompleted || 0, lifetimeCompleted || 0)

  const unlockedMilestones = { ...(prev.unlockedMilestones || {}) }
  for (const ms of GARDEN_MILESTONES) {
    if (nextLifetime >= ms.threshold && !unlockedMilestones[ms.id]) {
      unlockedMilestones[ms.id] = todayISO
    }
  }

  const unlockedAchievements = { ...(prev.unlockedAchievements || {}) }
  for (const ach of BOTANICAL_ACHIEVEMENTS) {
    const value =
      ach.type === 'tasks'
        ? nextLifetime
        : ach.type === 'streak'
        ? longestStreak
        : totalFocusMinutes
    if (value >= ach.target && !unlockedAchievements[ach.id]) {
      unlockedAchievements[ach.id] = todayISO
    }
  }

  const nextState = {
    lifetimeCompleted: nextLifetime,
    unlockedMilestones,
    unlockedAchievements,
  }
  writeState(userId, nextState)
  return { ok: true, data: nextState }
}
