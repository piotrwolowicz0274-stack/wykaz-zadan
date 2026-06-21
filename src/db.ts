import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Task } from './types'

interface DiaryDB extends DBSchema {
  tasks: {
    key: string
    value: Task
    indexes: { 'by-date': string }
  }
}

const DB_NAME = 'wykaz-zadan'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<DiaryDB>> | null = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<DiaryDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore('tasks', { keyPath: 'id' })
        store.createIndex('by-date', 'date')
      },
    })
  }
  return dbPromise
}

/** Wszystkie zadania danego dnia (YYYY-MM-DD), bez sortowania. */
export async function getTasksByDate(date: string): Promise<Task[]> {
  const db = await getDB()
  return db.getAllFromIndex('tasks', 'by-date', date)
}

/** Wszystkie zadania — używane do oznaczania dni w kalendarzu. */
export async function getAllTasks(): Promise<Task[]> {
  const db = await getDB()
  return db.getAll('tasks')
}

export async function putTask(task: Task): Promise<void> {
  const db = await getDB()
  await db.put('tasks', task)
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('tasks', id)
}
