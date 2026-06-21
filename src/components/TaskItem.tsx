import { useState } from 'react'
import { PRIORITY_LABEL, type Task } from '../types'
import { PRIORITY_DOT } from '../ui'

interface Props {
  task: Task
  index: number
  onToggleDone: (t: Task) => void
  /** Otwiera edytor zadania (edycja / dodanie komentarza). */
  onOpen: (t: Task) => void
}

export default function TaskItem({ task, index, onToggleDone, onOpen }: Props) {
  const [showComment, setShowComment] = useState(false)
  const hasComment = !!task.comment && task.comment.trim().length > 0

  return (
    <li className="animate-in">
      <div
        onClick={() => onOpen(task)}
        className="cursor-pointer overflow-hidden rounded-3xl bg-card p-3.5 ring-1 ring-line transition active:scale-[0.99]"
      >
        <div className="flex items-start gap-3">
          {/* Checkbox zrealizowane */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              onToggleDone(task)
            }}
            aria-label={task.done ? 'Oznacz jako niezrealizowane' : 'Oznacz jako zrealizowane'}
            className={[
              'mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-2xl border-2 transition active:scale-90',
              task.done
                ? 'border-accent bg-accent text-white'
                : 'border-line bg-transparent text-transparent',
            ].join(' ')}
          >
            <CheckIcon />
          </button>

          {/* Treść */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 text-xs font-bold tabular-nums text-muted">
                {String(index).padStart(2, '0')}
              </span>
              <span
                className="mt-1 h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: PRIORITY_DOT[task.priority], opacity: task.done ? 0.4 : 1 }}
                title={`Priorytet: ${PRIORITY_LABEL[task.priority]}`}
              />
              <p
                className={[
                  'min-w-0 flex-1 break-words text-[16px] font-bold leading-snug',
                  task.done ? 'text-muted line-through' : 'text-slate-100',
                ].join(' ')}
              >
                {task.text}
              </p>
            </div>

            {/* Metadane: godzina + pigułka komentarza */}
            <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-6">
              {task.time && (
                <span
                  className={[
                    'flex items-center gap-1 text-xs font-semibold tabular-nums',
                    task.done ? 'text-muted' : 'text-slate-300',
                  ].join(' ')}
                >
                  <ClockIcon />
                  {task.time}
                </span>
              )}

              {hasComment ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowComment((v) => !v)
                  }}
                  className="flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-bold text-accent active:scale-95"
                >
                  <CommentIcon />
                  Komentarz
                  <span className="opacity-70">{showComment ? '▴' : '▾'}</span>
                </button>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onOpen(task)
                  }}
                  className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-muted ring-1 ring-line active:scale-95"
                >
                  + Dodaj notatkę
                </button>
              )}
            </div>

            {hasComment && showComment && (
              <p className="ml-6 mt-2 whitespace-pre-wrap rounded-2xl bg-card-2 p-3 text-sm text-slate-300">
                {task.comment}
              </p>
            )}
          </div>
        </div>
      </div>
    </li>
  )
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </svg>
  )
}

function CommentIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.38 8.38 0 0 1-3.8-.9L3 20l1.4-4.2a8.5 8.5 0 1 1 16.6-4.3z" />
    </svg>
  )
}
