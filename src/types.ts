export type Priority = 'high' | 'medium' | 'low'

export interface Task {
  id: string
  /** Data w formacie YYYY-MM-DD */
  date: string
  text: string
  /** Godzina HH:MM lub null gdy bez godziny */
  time: string | null
  done: boolean
  priority: Priority
  comment: string | null
  createdAt: number
  /** true, jeśli zadanie zostało automatycznie przeniesione z poprzedniego dnia */
  carriedOver?: boolean
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  high: 'Wysoki',
  medium: 'Średni',
  low: 'Niski',
}

/** Waga priorytetu do sortowania malejącego (wyższy = wcześniej). */
export const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
}
