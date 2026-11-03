import { EMPTY_SNAPSHOT, type Snapshot } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { missionById } from '@/content'
import { EXPRESSIVE, expressiveGroup, isExpressive } from './expressive'
import { INSTRUMENTS } from './instruments'

describe('expressive modes', () => {
  it('name real instruments and real Create missions', () => {
    const ids = new Set(INSTRUMENTS.map((i) => i.id))
    for (const g of EXPRESSIVE) {
      expect(missionById(g.mission)?.kind, g.id).toBe('create')
      for (const i of g.instruments) expect(ids.has(i), i).toBe(true)
    }
  })
  it('open once the quest is passed, only for that group', () => {
    const passed: Snapshot = {
      ...EMPTY_SNAPSHOT,
      missions: { '3.5': { stars: 1, bestAccuracy: 1, attempts: 1, lastPlayed: '', testedOut: false } },
    }
    expect(isExpressive('cellos', EMPTY_SNAPSHOT)).toBe(false)
    expect(isExpressive('cellos', passed)).toBe(true)
    expect(isExpressive('trombone', passed)).toBe(false)
    expect(expressiveGroup('piano')).toBeUndefined()
  })
})
