import { useMemo } from 'react'
import { ACTS, missionById } from '@/content'
import { campaignStatus, ringOpenFrom } from '@/engine/campaign'
import type { ProgressView } from '@/engine/unlock'
import { keyCount } from '@/stores/device'
import { skillTier, useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'

/** The player's progress as the unlock engine sees it, kept in step with the stores. */
export function useProgressView(): ProgressView {
  const missions = useProgress((s) => s.missions)
  const skills = useProgress((s) => s.skills)
  const chapters = useProgress((s) => s.chapters)
  const calibration = useSettings((s) => s.calibration)
  const inputOffsetMs = useSettings((s) => s.inputOffsetMs)

  return useMemo(() => {
    const missionStars = (id: string) => missions[id]?.stars ?? 0
    return {
      missionStars,
      skillTier: (id) => skillTier(skills[id]),
      skillIds: () => Object.keys(skills),
      chapterKnown: (n) => chapters.includes(n),
      ringOpen: ringOpenFrom(ACTS, missionStars),
      keyCount: keyCount(calibration?.low, calibration?.high),
      calibrated: Boolean(calibration),
      timingChecked: inputOffsetMs !== undefined,
      missionTitle: (id) => missionById(id)?.title,
    }
  }, [missions, skills, chapters, calibration, inputOffsetMs])
}

export function useCampaign() {
  const view = useProgressView()
  return useMemo(() => ({ view, status: campaignStatus(ACTS, view) }), [view])
}
