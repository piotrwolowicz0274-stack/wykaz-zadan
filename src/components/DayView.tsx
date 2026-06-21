import { dayStrip, formatDayHeading, toKey, todayKey, weekdayUpper } from '../dates'
import { sortTasks } from '../sort'
import type { Priority, Task } from '../types'
import { PRIORITY_DOT } from '../ui'
import TaskItem from './TaskItem'

interface Props {
  date: string
  tasks: Task[]
  /** dateKey -> najwyższy priorytet (kropki w pasku dni) */
  markers: Map<string, Priority>
  onBack: () => void
  onSelectDate: (key: string) => void
  onAdd: () => void
  onToggleDone: (t: Task) => void
  onEdit: (t: Task) => void
}

export default function DayView({
  date,
  tasks,
  markers,
  onBack,
  onSelectDate,
  onAdd,
  onToggleDone,
  onEdit,
}: Props) {
  const sorted = sortTasks(tasks)
  const doneCount = tasks.filter((t) => t.done).length
  const total = tasks.length
  const progress = total === 0 ? 0 : (doneCount / total) * 100
  const strip = dayStrip(date)
  const today = todayKey()

  return (
    <div className="relative flex h-full flex-col">
      {/* Górny pasek: powrót do miesiąca */}
      <div className="safe-top flex items-center gap-2 px-4 pb-1">
        <button
          onClick={onBack}
          aria-label="Wróć do kalendarza"
          className="grid h-9 w-9 place-items-center rounded-full bg-card text-slate-200 ring-1 ring-line active:scale-95 transition"
        >
          ‹
        </button>
        <span className="text-sm font-semibold text-muted">Kalendarz</span>
      </div>

      {/* Pasek dni tygodnia */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2 pt-1">
        {strip.map((d) => {
          const key = toKey(d)
          const selected = key === date
          const isToday = key === today
          const marker = markers.get(key)
          return (
            <button
              key={key}
              onClick={() => onSelectDate(key)}
              className={[
                'flex h-[72px] w-[52px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95',
                selected
                  ? 'bg-accent text-white shadow-lg shadow-accent/30'
                  : 'bg-card text-slate-200 ring-1 ring-line',
              ].join(' ')}
            >
              <span
                className={[
                  'text-[10px] font-bold tracking-wide',
                  selected ? 'text-white/80' : 'text-muted',
                ].join(' ')}
              >
                {weekdayUpper(d)}
              </span>
              <span className="text-lg font-extrabold tabular-nums leading-none">{d.getDate()}</span>
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor: selected
                    ? marker
                      ? '#ffffff'
                      : 'rgba(255,255,255,.5)'
                    : marker
                      ? PRIORITY_DOT[marker]
                      : 'transparent',
                  outline: !selected && isToday && !marker ? '2px solid #2b313b' : 'none',
                }}
              />
            </button>
          )
        })}
      </div>

      {/* Nagłówek dnia + postęp */}
      <div className="px-5 pb-3 pt-2">
        <h1 className="text-2xl font-extrabold tracking-tight">
          {(() => {
            const h = formatDayHeading(date)
            const [dow, rest] = h.split(' · ')
            return (
              <>
                {dow} <span className="font-bold text-muted">· {rest}</span>
              </>
            )
          })()}
        </h1>
        <div className="mt-2 flex items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {total === 0 ? 'Brak zadań' : `${doneCount} z ${total} ukończone`}
          </p>
          {total > 0 && (
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Lista zadań */}
      <div className="flex-1 overflow-y-auto px-4 pb-36">
        {sorted.length === 0 ? (
          <div className="mt-16 flex flex-col items-center text-center text-muted">
            <div className="mb-3 text-5xl">🎙️</div>
            <p className="text-sm">
              Brak zadań na ten dzień.
              <br />
              Tapnij mikrofon, aby dodać pierwsze.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {sorted.map((t, i) => (
              <TaskItem
                key={t.id}
                task={t}
                index={i + 1}
                onToggleDone={onToggleDone}
                onOpen={onEdit}
              />
            ))}
          </ul>
        )}
      </div>

      {/* Duży zielony przycisk mikrofonu (FAB) */}
      <button
        onClick={onAdd}
        aria-label="Dodaj zadanie głosem"
        className="mic-glow safe-bottom fixed bottom-0 left-1/2 mb-5 grid h-16 w-16 -translate-x-1/2 place-items-center rounded-full bg-accent text-white active:scale-95 transition"
      >
        <MicIcon />
      </button>
    </div>
  )
}

function MicIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" fill="currentColor" stroke="none" />
      <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
      <line x1="12" y1="19" x2="12" y2="22" />
    </svg>
  )
}
