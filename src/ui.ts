import type { Priority } from './types'

/** Kolory znacznika priorytetu (kropka / pasek). */
export const PRIORITY_DOT: Record<Priority, string> = {
  high: '#ef4444', // czerwony
  medium: '#f59e0b', // żółty/pomarańczowy
  low: '#64748b', // szary
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}
