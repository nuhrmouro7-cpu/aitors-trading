import type { CardState } from './types'
import { dayKey } from './format'

// Repetición espaciada tipo Leitner. Cajas 1..5 con intervalos crecientes.
export const INTERVALS = [0, 1, 3, 7, 16, 35] // días, índice = caja

export function newCard(today = new Date()): CardState {
  return { box: 0, due: dayKey(today), reviews: 0, lapses: 0 }
}

export type Grade = 'again' | 'hard' | 'good'

export function review(card: CardState | undefined, grade: Grade, today = new Date()): CardState {
  const c = card ?? newCard(today)
  let box = c.box
  if (grade === 'again') box = 1
  else if (grade === 'hard') box = Math.max(1, box)
  else box = Math.min(5, box + 1)
  const due = new Date(today)
  due.setDate(due.getDate() + INTERVALS[box])
  return { box, due: dayKey(due), reviews: c.reviews + 1, lapses: c.lapses + (grade === 'again' ? 1 : 0) }
}

export function isDue(card: CardState | undefined, today = new Date()): boolean {
  if (!card) return true
  return card.due <= dayKey(today)
}
