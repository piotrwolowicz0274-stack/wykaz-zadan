import { PRIORITY_WEIGHT, type Task } from './types'

/**
 * Jedyne źródło prawdy dla kolejności zadań w obrębie jednego dnia.
 *
 * Reguły (kolejno):
 *  1. Najpierw zadania Z GODZINĄ (time != null), rosnąco po godzinie.
 *  2. Potem zadania BEZ GODZINY (time == null).
 *  3. W grupie „bez godziny": malejąco po priorytecie (Wysoki → Średni → Niski),
 *     przy równym priorytecie rosnąco po createdAt (starsze wyżej).
 *
 * Zwraca NOWĄ tablicę — nie mutuje wejścia.
 */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const aHasTime = a.time != null
    const bHasTime = b.time != null

    // 1+2: zadania z godziną zawsze przed zadaniami bez godziny
    if (aHasTime !== bHasTime) {
      return aHasTime ? -1 : 1
    }

    if (aHasTime && bHasTime) {
      // 1: rosnąco po godzinie (HH:MM porównuje się leksykograficznie poprawnie)
      if (a.time! !== b.time!) {
        return a.time! < b.time! ? -1 : 1
      }
      // remis godzin — stabilnie po czasie utworzenia
      return a.createdAt - b.createdAt
    }

    // 3: obie bez godziny — malejąco po priorytecie
    const w = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
    if (w !== 0) return w
    // remis priorytetu — rosnąco po createdAt
    return a.createdAt - b.createdAt
  })
}
