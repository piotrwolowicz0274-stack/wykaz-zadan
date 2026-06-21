export const WEEKDAYS_SHORT = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Nd']

export const MONTHS = [
  'styczeń',
  'luty',
  'marzec',
  'kwiecień',
  'maj',
  'czerwiec',
  'lipiec',
  'sierpień',
  'wrzesień',
  'październik',
  'listopad',
  'grudzień',
]

/** Lokalna data -> 'YYYY-MM-DD' (bez przesunięć strefy jak w toISOString). */
export function toKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayKey(): string {
  return toKey(new Date())
}

/** Indeks dnia tygodnia z poniedziałkiem = 0. */
function mondayIndex(d: Date): number {
  return (d.getDay() + 6) % 7
}

/**
 * Siatka 6 tygodni (42 dni) dla danego miesiąca, zaczynając od poniedziałku.
 * Zwraca tablicę dat (część należy do sąsiednich miesięcy).
 */
export function monthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1)
  const start = new Date(year, month, 1 - mondayIndex(first))
  const days: Date[] = []
  for (let i = 0; i < 42; i++) {
    days.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
  }
  return days
}

const DOW_LONG = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota']

/** Skróty dni do paska tygodnia, indeks = poniedziałek..niedziela. */
const WEEKDAYS_UP = ['PON', 'WT', 'ŚR', 'CZW', 'PT', 'SO', 'NIE']

const MONTHS_GEN = [
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia',
]

/** np. „sobota, 21 czerwca 2026" */
export function formatLongDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return `${DOW_LONG[date.getDay()]}, ${d} ${MONTHS_GEN[m - 1]} ${y}`
}

/** Nagłówek dnia: „Poniedziałek · 22 czerwca" (bez roku). */
export function formatDayHeading(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const dow = DOW_LONG[date.getDay()]
  const dowCap = dow.charAt(0).toUpperCase() + dow.slice(1)
  return `${dowCap} · ${d} ${MONTHS_GEN[m - 1]}`
}

export function keyToDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDaysKey(key: string, n: number): string {
  const d = keyToDate(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

/** Wielka skrót dnia tygodnia (PON, WT, …) dla daty. */
export function weekdayUpper(d: Date): string {
  return WEEKDAYS_UP[mondayIndex(d)]
}

/**
 * Okno dni do paska tygodnia: `before` dni wstecz i `after` w przód
 * względem wybranego dnia (domyślnie 4 wstecz + dziś + 2 w przód = 7).
 */
export function dayStrip(key: string, before = 4, after = 2): Date[] {
  const out: Date[] = []
  for (let i = -before; i <= after; i++) out.push(keyToDate(addDaysKey(key, i)))
  return out
}
