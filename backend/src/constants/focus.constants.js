export const FOCUS_PRESETS_SECONDS = [900, 1500, 3000] // 15m, 25m, 50m
export const FOCUS_STATUSES = ['running', 'paused', 'completed', 'cancelled']
export const COFFEE_REWARD_TYPES = ['espresso', 'cappuccino', 'americano']

export function getCoffeeRewardForDuration(seconds) {
  if (seconds <= 900) return 'espresso'
  if (seconds <= 1500) return 'cappuccino'
  return 'americano'
}
