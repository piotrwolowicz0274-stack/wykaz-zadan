import { MONTHS, WEEKDAYS_SHORT, monthGrid, toKey, todayKey } from '../dates'
import { PRIORITY_WEIGHT, type Priority } from '../types'
import { PRIORITY_DOT } from '../ui'

interface Props {
  year: number
  month: number
  /** dateKey -> najwyższy priorytet zadań tego dnia (do koloru kropki) */
  markers: Map<string, Priority>
  onPrev: () => void
  onNext: () => void
  onToday: () => void
  onSelectDay: (key: string) => void
}

export default function CalendarView({
  year,
  month,
  markers,
  onPrev,
  onNext,
  onToday,
  onSelectDay,
}: Props) {
  const days = monthGrid(year, month)
  const today = todayKey()

  return (
    <div className="flex h-full flex-col">
      {/* Nagłówek miesiąca */}
      <div className="safe-top flex items-center justify-between px-4 pb-3">
        <h1 className="text-2xl font-bold capitalize tracking-tight">
          {MONTHS[month]} <span className="text-slate-400 font-semibold">{year}</span>
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={onToday}
            className="rounded-full bg-card px-4 py-2 text-sm font-semibold text-slate-200 ring-1 ring-line active:scale-95 transition"
          >
            Dziś
          </button>
          <button
            onClick={onPrev}
            aria-label="Poprzedni miesiąc"
            className="grid h-10 w-10 place-items-center rounded-full bg-card text-slate-200 ring-1 ring-line active:scale-95 transition"
          >
            ‹
          </button>
          <button
            onClick={onNext}
            aria-label="Następny miesiąc"
            className="grid h-10 w-10 place-items-center rounded-full bg-card text-slate-200 ring-1 ring-line active:scale-95 transition"
          >
            ›
          </button>
        </div>
      </div>

      {/* Nazwy dni tygodnia */}
      <div className="grid grid-cols-7 px-3 pb-1 text-center text-xs font-semibold text-slate-500">
        {WEEKDAYS_SHORT.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {/* Siatka dni */}
      <div className="grid flex-1 grid-cols-7 gap-1 px-3 pb-3">
        {days.map((d) => {
          const key = toKey(d)
          const inMonth = d.getMonth() === month
          const isToday = key === today
          const marker = markers.get(key)
          return (
            <button
              key={key}
              onClick={() => onSelectDay(key)}
              className={[
                'relative flex flex-col items-center justify-start rounded-2xl pt-2 transition active:scale-95',
                inMonth ? 'text-slate-100' : 'text-slate-600',
                isToday ? 'bg-accent/15 ring-1 ring-accent' : 'hover:bg-card/60',
              ].join(' ')}
            >
              <span
                className={[
                  'grid h-9 w-9 place-items-center rounded-full text-sm font-semibold',
                  isToday ? 'bg-accent text-white' : '',
                ].join(' ')}
              >
                {d.getDate()}
              </span>
              {marker && (
                <span
                  className="mt-1 h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: PRIORITY_DOT[marker] }}
                />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Pomocnik: najwyższy priorytet z listy priorytetów. */
export function highestPriority(list: Priority[]): Priority {
  return list.reduce((best, p) =>
    PRIORITY_WEIGHT[p] > PRIORITY_WEIGHT[best] ? p : best,
  )
}
