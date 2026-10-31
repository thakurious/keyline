import { useEffect, useRef } from 'react'
import { newlyEarned } from '@/engine/codex'
import { dailyTasks } from '@/engine/daily'
import { ALL_KEYS, ringOf } from '@/engine/theory/key'
import { localDate } from '@/lib/dates'
import { useProgress } from '@/stores/progress'
import { useProgressView } from './useProgressView'

/**
 * Loads progress from the database at start-up, sets out today's daily tasks once per day, and stores Mood Codex
 * entries as the player earns them.
 */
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

  // Unlocks are stored, so an entry stays open (and can be marked new) whatever happens to the evidence later.
  const unlocking = useRef(false)
  useEffect(() => {
    if (!loaded || unlocking.current) return
    const ids = newlyEarned(snapshot)
    if (!ids.length) return
    unlocking.current = true
    void useProgress
      .getState()
      .unlockCodex(ids)
      .finally(() => {
        unlocking.current = false
      })
  }, [loaded, snapshot])

  return null
}
