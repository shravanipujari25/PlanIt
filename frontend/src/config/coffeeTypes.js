export const COFFEE_TYPES = [
  {
    id: 'espresso',
    index: '01',
    name: 'ESPRESSO',
    label: 'Espresso',
    durationMinutes: 15,
    subtitle: 'Quick focus session',
  },
  {
    id: 'cappuccino',
    index: '02',
    name: 'CAPPUCCINO',
    label: 'Cappuccino',
    durationMinutes: 25,
    subtitle: 'Classic Pomodoro session',
  },
  {
    id: 'americano',
    index: '03',
    name: 'AMERICANO',
    label: 'Americano',
    durationMinutes: 50,
    subtitle: 'Deep focus session',
  },
]

export const BREAK_DURATIONS = [5, 10, 15]
export const LOYALTY_CARD_SIZE = 8

export function getCoffeeById(id) {
  return COFFEE_TYPES.find((c) => c.id === id) || COFFEE_TYPES[1]
}
