import { describe, expect, it } from 'vitest'
import { whatIsMissing } from './unlock'

describe('what a Cue is missing', () => {
  it('counts the missions still to play instead of naming only the next one', () => {
    const view = {
      missionStars: (id: string) => (id === '2.1' ? 3 : 0),
      skillTier: () => undefined,
      skillIds: () => [],
      chapterKnown: () => true,
      ringOpen: () => true,
      keyCount: 25,
      calibrated: true,
      timingChecked: true,
      missionTitle: (id: string) => `Mission ${id}`,
    }
    const rule = { all: [{ mission: '2.1' }, { mission: '2.2' }, { mission: '2.3' }] }
    expect(whatIsMissing(rule, view)).toBe(
      'Needs the other 2 missions in this section first. Next: 2.2, Mission 2.2',
    )
    expect(whatIsMissing({ all: [{ mission: '2.1' }, { mission: '2.2' }] }, view)).toBe(
      'Unlocks after 2.2 (Mission 2.2)',
    )
  })
})
