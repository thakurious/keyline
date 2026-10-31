import { useEffect } from 'react'
import { dailyTasks } from '@/engine/daily'
import { ALL_KEYS, ringOf } from '@/engine/theory/key'
import { localDate } from '@/lib/dates'
import { useProgress } from '@/stores/progress'
import { useProgressView } from './useProgressView'

/** Loads progress from the database at start-up, and sets out today's daily tasks once per day. */
export function ProgressBridge() {
  const loaded = useProgress((s) => s.loaded)
  const snapshot = useProgress((s) => s.snapshot)
  const view = useProgressView()

  useEffect(() => {
    void useProgress.getState().load()
  }, [])

  useEffect(() => {
    const today = localDate()
    if (!loaded || snapshot.dailyTasks?.date === today) return
    const openKeys = ALL_KEYS.filter((k) => view.ringOpen(ringOf(k)))
    void useProgress.getState().setDailyTasks(dailyTasks(snapshot, today, openKeys))
  }, [loaded, snapshot, view])

  return null
}
