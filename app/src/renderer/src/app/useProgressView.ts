import { useMemo } from 'react'
import { ACTS, COURSE, missionById } from '@/content'
import { campaignStatus, ringOpenFrom } from '@/engine/campaign'
import { conceptById } from '@/engine/concepts'
import type { ProgressView } from '@/engine/unlock'
import { mondayOf, weeklyChallenge, weeklyProgress } from '@/engine/weekly'
import { localDate } from '@/lib/dates'
import { keyCount } from '@/stores/device'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'

/** The player's progress as the unlock engine sees it, kept in step with the stores. */
export function useProgressView(): ProgressView {
  const snapshot = useProgress((s) => s.snapshot)
  const calibration = useSettings((s) => s.calibration)
  const inputOffsetMs = useSettings((s) => s.inputOffsetMs)

  return useMemo(() => {
    const missionStars = (id: string) => snapshot.missions[id]?.stars ?? 0
    return {
      missionStars,
      skillTier: (id) => snapshot.skills[id]?.tier ?? undefined,
      skillTempo: (id) => snapshot.skills[id]?.bestTempo ?? undefined,
      skillIds: () => Object.keys(snapshot.skills),
      chapterKnown: (n) => snapshot.chapters.includes(n),
      ringOpen: ringOpenFrom(ACTS, missionStars),
      keyCount: keyCount(calibration?.low, calibration?.high),
      calibrated: Boolean(calibration),
      timingChecked: inputOffsetMs !== undefined,
      missionTitle: (id) => missionById(id)?.title,
      conceptLabel: (id) => conceptById(id)?.label,
    }
  }, [snapshot, calibration, inputOffsetMs])
}

export function useCampaign() {
  const view = useProgressView()
  return useMemo(() => ({ view, status: campaignStatus(COURSE, view) }), [view])
}

/** This week's challenge and how far along it is (docs/03 §9.10); undefined until the player has begun a core concept. */
export function useWeekly() {
  const view = useProgressView()
  const snapshot = useProgress((s) => s.snapshot)
  const week = mondayOf(localDate())
  return useMemo(() => {
    const openRings = [4, 3, 2, 1].find((n) => view.ringOpen(n)) ?? 1
    const challenge = weeklyChallenge(week, snapshot, openRings)
    return challenge ? { challenge, progress: weeklyProgress(snapshot, challenge) } : undefined
  }, [week, snapshot, view])
}
