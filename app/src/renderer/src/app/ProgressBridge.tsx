import { useEffect, useRef } from 'react'
import { CODEX } from '@/content/codex'
import { newlyEarned } from '@/engine/codex'
import { dailyTasks } from '@/engine/daily'
import { ALL_KEYS, ringOf } from '@/engine/theory/key'
import { localDate } from '@/lib/dates'
import { useCelebrations } from '@/stores/celebrations'
import { useFilm } from '@/stores/film'
import { useProgress } from '@/stores/progress'
import { useProgressView, useWeekly } from './useProgressView'

/**
 * Loads progress from the database at start-up, sets out today's daily tasks once per day, stores Mood Codex
 * entries as the player earns them, and pays out a finished weekly challenge.
 */
export function ProgressBridge() {
  const loaded = useProgress((s) => s.loaded)
  const snapshot = useProgress((s) => s.snapshot)
  const view = useProgressView()

  useEffect(() => {
    void useProgress.getState().load()
    void useFilm.getState().load()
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
      .then(() => {
        useCelebrations.getState().push(
          ...ids.flatMap((id) => {
            const entry = CODEX.find((e) => e.id === id)
            return entry
              ? [
                  {
                    kind: 'codex' as const,
                    key: id,
                    icon: 'sparkle' as const,
                    title: `Mood codex: ${entry.name}`,
                    detail: entry.feeling,
                  },
                ]
              : []
          }),
        )
      })
      .finally(() => {
        unlocking.current = false
      })
  }, [loaded, snapshot])

  // A finished weekly challenge pays out once; the database refuses a second claim for the same week.
  const weekly = useWeekly()
  const claiming = useRef(false)
  useEffect(() => {
    if (!loaded || !weekly || claiming.current || !weekly.progress.complete || weekly.progress.claimed) return
    claiming.current = true
    void useProgress
      .getState()
      .claimWeekly(weekly.challenge.week, weekly.challenge.xp)
      .then(() =>
        useCelebrations.getState().push({
          kind: 'weekly',
          key: weekly.challenge.week,
          icon: 'trophy',
          title: 'Weekly challenge complete',
          detail: `+${weekly.challenge.xp} XP`,
        }),
      )
      .finally(() => {
        claiming.current = false
      })
  }, [loaded, weekly])

  return null
}
