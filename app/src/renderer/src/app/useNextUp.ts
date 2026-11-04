import { useMemo } from 'react'
import { crownGoals, type Goal, nextUp, skinGoals } from '@/engine/nextUp'
import { ringOf } from '@/engine/theory/key'
import { localDate } from '@/lib/dates'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'
import { useCampaign } from './useProgressView'

/** The goals worth working towards, nearest first. */
export function useNextUp(): Goal[] {
  const snapshot = useProgress((s) => s.snapshot)
  const studio = useSettings((s) => s.studio)
  const goalMinutes = useSettings((s) => s.dailyBudgetMin)
  const { status, view } = useCampaign()
  return useMemo(
    () =>
      nextUp({
        snapshot,
        campaign: status,
        goalMinutes,
        today: localDate(),
        studio,
        keyOpen: (k) => view.ringOpen(ringOf(k)),
        extra: [...skinGoals(snapshot), ...crownGoals(snapshot)],
      }),
    [snapshot, status, goalMinutes, studio, view],
  )
}
