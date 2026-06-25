import { useCallback, useEffect, useMemo, useState } from 'react'
import CalendarView, { highestPriority } from './components/CalendarView'
import DayView from './components/DayView'
import TaskEditor from './components/TaskEditor'
import { deleteTask, getAllTasks, putTask } from './db'
import { todayKey } from './dates'
import type { Priority, Task } from './types'

export default function App() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const [tasks, setTasks] = useState<Task[]>([])
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)

  const reload = useCallback(async () => {
    setTasks(await getAllTasks())
  }, [])

  // Przy starcie: przenieś niewykonane, zaległe zadania na dziś.
  // Idempotentne — po przeniesieniu date == today, więc kolejny start ich nie ruszy.
  useEffect(() => {
    let active = true
    ;(async () => {
      const all = await getAllTasks()
      const today = todayKey()
      const overdue = all.filter((t) => !t.done && t.date < today)
      if (overdue.length > 0) {
        await Promise.all(
          overdue.map((t) => putTask({ ...t, date: today, carriedOver: true })),
        )
      }
      if (active) setTasks(await getAllTasks())
    })()
    return () => {
      active = false
    }
  }, [])

  // Mapa: dateKey -> najwyższy priorytet (kolor kropki w kalendarzu)
  const markers = useMemo(() => {
    const byDate = new Map<string, Priority[]>()
    for (const t of tasks) {
      const arr = byDate.get(t.date)
      if (arr) arr.push(t.priority)
      else byDate.set(t.date, [t.priority])
    }
    const m = new Map<string, Priority>()
    for (const [k, list] of byDate) m.set(k, highestPriority(list))
    return m
  }, [tasks])

  const dayTasks = useMemo(
    () => (selectedDate ? tasks.filter((t) => t.date === selectedDate) : []),
    [tasks, selectedDate],
  )

  // Nawigacja miesiącami
  const prevMonth = () => {
    if (month === 0) {
      setMonth(11)
      setYear((y) => y - 1)
    } else setMonth((m) => m - 1)
  }
  const nextMonth = () => {
    if (month === 11) {
      setMonth(0)
      setYear((y) => y + 1)
    } else setMonth((m) => m + 1)
  }
  const goToday = () => {
    const d = new Date()
    setYear(d.getFullYear())
    setMonth(d.getMonth())
  }

  // Mutacje
  const handleSave = async (task: Task) => {
    await putTask(task)
    setEditorOpen(false)
    setEditing(null)
    await reload()
  }
  const handleToggleDone = async (t: Task) => {
    await putTask({ ...t, done: !t.done })
    await reload()
  }
  const handleDelete = async (t: Task) => {
    await deleteTask(t.id)
    await reload()
  }
  const openAdd = () => {
    setEditing(null)
    setEditorOpen(true)
  }
  const openEdit = (t: Task) => {
    setEditing(t)
    setEditorOpen(true)
  }

  return (
    <div className="mx-auto h-full max-w-lg select-none text-slate-100">
      {selectedDate ? (
        <DayView
          date={selectedDate}
          tasks={dayTasks}
          markers={markers}
          onBack={() => setSelectedDate(null)}
          onSelectDate={(key) => setSelectedDate(key)}
          onAdd={openAdd}
          onToggleDone={handleToggleDone}
          onEdit={openEdit}
        />
      ) : (
        <CalendarView
          year={year}
          month={month}
          markers={markers}
          onPrev={prevMonth}
          onNext={nextMonth}
          onToday={goToday}
          onSelectDay={(key) => setSelectedDate(key)}
        />
      )}

      {editorOpen && (
        <TaskEditor
          date={selectedDate ?? todayKey()}
          existing={editing}
          onSave={handleSave}
          onDelete={async (t) => {
            await handleDelete(t)
            setEditorOpen(false)
            setEditing(null)
          }}
          onClose={() => {
            setEditorOpen(false)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
