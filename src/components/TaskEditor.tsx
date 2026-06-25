import { useEffect, useRef, useState } from 'react'
import { useSpeech } from '../speech'
import { PRIORITY_LABEL, type Priority, type Task } from '../types'
import { PRIORITY_DOT, newId } from '../ui'

interface Props {
  date: string
  /** Zadanie do edycji lub null gdy dodajemy nowe. */
  existing: Task | null
  onSave: (task: Task) => void
  onDelete: (task: Task) => void
  onClose: () => void
}

const PRIORITIES: Priority[] = ['high', 'medium', 'low']

export default function TaskEditor({ date, existing, onSave, onDelete, onClose }: Props) {
  const [text, setText] = useState(existing?.text ?? '')
  const [time, setTime] = useState<string>(existing?.time ?? '')
  const [priority, setPriority] = useState<Priority>(existing?.priority ?? 'medium')
  const [comment, setComment] = useState(existing?.comment ?? '')
  const [showComment, setShowComment] = useState(!!existing?.comment)

  const textSpeech = useSpeech()
  const commentSpeech = useSpeech()
  const textAreaRef = useRef<HTMLTextAreaElement>(null)

  // Synchronizacja transkrypcji na żywo z polami tekstowymi
  useEffect(() => {
    if (textSpeech.listening) setText(textSpeech.transcript)
  }, [textSpeech.transcript, textSpeech.listening])

  useEffect(() => {
    if (commentSpeech.listening) setComment(commentSpeech.transcript)
  }, [commentSpeech.transcript, commentSpeech.listening])

  const toggleTextMic = () => {
    if (textSpeech.listening) {
      textSpeech.stop()
    } else {
      commentSpeech.stop()
      textSpeech.start(text)
    }
  }

  const toggleCommentMic = () => {
    if (commentSpeech.listening) {
      commentSpeech.stop()
    } else {
      textSpeech.stop()
      setShowComment(true)
      commentSpeech.start(comment)
    }
  }

  const canSave = text.trim().length > 0

  const handleSave = () => {
    if (!canSave) return
    textSpeech.stop()
    commentSpeech.stop()
    const task: Task = {
      id: existing?.id ?? newId(),
      date,
      text: text.trim(),
      time: time.trim() ? time : null,
      done: existing?.done ?? false,
      priority,
      comment: comment.trim() ? comment.trim() : null,
      createdAt: existing?.createdAt ?? Date.now(),
      carriedOver: existing?.carriedOver,
    }
    onSave(task)
  }

  const supported = textSpeech.supported

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center">
      <div className="animate-in flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-card ring-1 ring-line sm:rounded-3xl">
        {/* Pasek górny */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <button onClick={onClose} className="text-sm font-medium text-slate-400">
            Anuluj
          </button>
          <h2 className="text-base font-bold">{existing ? 'Edytuj zadanie' : 'Nowe zadanie'}</h2>
          <button
            onClick={handleSave}
            disabled={!canSave}
            className={[
              'rounded-full px-4 py-1.5 text-sm font-bold transition active:scale-95',
              canSave ? 'bg-accent text-white' : 'bg-card-2 text-slate-500',
            ].join(' ')}
          >
            Zapisz
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {/* Brak wsparcia mowy */}
          {!supported && (
            <div className="mb-3 rounded-xl bg-amber-500/15 px-3 py-2 text-sm text-amber-300 ring-1 ring-amber-500/30">
              Ta przeglądarka nie obsługuje rozpoznawania mowy. Wpisz zadanie ręcznie poniżej.
            </div>
          )}

          {/* Duży przycisk mikrofonu — treść zadania */}
          {supported && (
            <div className="mb-3 flex flex-col items-center">
              <button
                onClick={toggleTextMic}
                className={[
                  'grid h-20 w-20 place-items-center rounded-full text-3xl transition active:scale-95',
                  textSpeech.listening
                    ? 'mic-listening bg-red-500 text-white'
                    : 'bg-accent text-white',
                ].join(' ')}
                aria-label={textSpeech.listening ? 'Zatrzymaj nasłuch' : 'Dyktuj zadanie'}
              >
                {textSpeech.listening ? '■' : '🎤'}
              </button>
              <p className="mt-2 text-sm font-medium text-slate-400">
                {textSpeech.listening ? 'Słucham… mów teraz' : 'Tapnij i powiedz zadanie'}
              </p>
              {textSpeech.error && (
                <p className="mt-1 text-xs text-red-400">{textSpeech.error}</p>
              )}
            </div>
          )}

          {/* Pole treści (zawsze edytowalne) */}
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Treść zadania
          </label>
          <textarea
            ref={textAreaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            placeholder="Np. Zadzwonić do urzędu"
            className="mb-4 w-full resize-none rounded-xl bg-card-2 px-3 py-2.5 text-[15px] text-slate-100 outline-none ring-1 ring-line placeholder:text-slate-500 focus:ring-accent"
          />

          {/* Godzina */}
          <div className="mb-4">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Godzina (opcjonalnie)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="rounded-xl bg-card-2 px-3 py-2.5 text-[15px] text-slate-100 outline-none ring-1 ring-line focus:ring-accent [color-scheme:dark]"
              />
              {time && (
                <button
                  onClick={() => setTime('')}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800"
                >
                  Wyczyść
                </button>
              )}
            </div>
          </div>

          {/* Priorytet */}
          <div className="mb-4">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Priorytet
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  onClick={() => setPriority(p)}
                  className={[
                    'flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition active:scale-95',
                    priority === p
                      ? 'bg-card-2 text-white ring-2'
                      : 'bg-card-2 text-slate-400 ring-1 ring-line',
                  ].join(' ')}
                  style={priority === p ? { boxShadow: `inset 0 0 0 2px ${PRIORITY_DOT[p]}` } : undefined}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PRIORITY_DOT[p] }} />
                  {PRIORITY_LABEL[p]}
                </button>
              ))}
            </div>
          </div>

          {/* Komentarz */}
          <div className="mb-2">
            <div className="mb-1 flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Komentarz (opcjonalnie)
              </label>
              {supported && (
                <button
                  onClick={toggleCommentMic}
                  className={[
                    'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition active:scale-95',
                    commentSpeech.listening
                      ? 'mic-listening bg-red-500 text-white'
                      : 'bg-card-2 text-accent ring-1 ring-line',
                  ].join(' ')}
                >
                  {commentSpeech.listening ? '■ Stop' : '🎤 Dyktuj'}
                </button>
              )}
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onFocus={() => setShowComment(true)}
              rows={showComment || comment ? 3 : 1}
              placeholder="Dodatkowe szczegóły…"
              className="w-full resize-none rounded-xl bg-card-2 px-3 py-2.5 text-[15px] text-slate-100 outline-none ring-1 ring-line placeholder:text-slate-500 focus:ring-accent"
            />
            {commentSpeech.error && (
              <p className="mt-1 text-xs text-red-400">{commentSpeech.error}</p>
            )}
          </div>

          {/* Usuwanie (tylko przy edycji istniejącego zadania) */}
          {existing && (
            <button
              onClick={() => {
                if (confirm('Usunąć to zadanie?')) onDelete(existing)
              }}
              className="mt-4 w-full rounded-xl bg-red-500/10 py-2.5 text-sm font-bold text-red-400 ring-1 ring-red-500/25 active:scale-95"
            >
              Usuń zadanie
            </button>
          )}
        </div>

        <div className="safe-bottom px-4 pt-1" />
      </div>
    </div>
  )
}
