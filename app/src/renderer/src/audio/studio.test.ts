import { EMPTY_SNAPSHOT } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { MISSIONS } from '@/content'
import { buy, creditBalance, creditEarned, DEFAULT_STUDIO, isOwned } from './studio'

const cues = MISSIONS.filter((m) => m.kind === 'cue')

function withStars(stars: number) {
  const s = structuredClone(EMPTY_SNAPSHOT)
  for (const c of cues)
    s.missions[c.id] = { stars, bestAccuracy: 1, attempts: 1 } as (typeof s.missions)[string]
  return s
}

describe('the studio', () => {
  it('earns two credit per Cue star', () => {
    expect(creditEarned(EMPTY_SNAPSHOT)).toBe(0)
    expect(cues.length).toBeGreaterThan(3)
    expect(creditEarned(withStars(3))).toBe(cues.length * 6)
  })
  it('spends credit and never goes below zero', () => {
    const empty = EMPTY_SNAPSHOT
    expect(buy(empty, DEFAULT_STUDIO, 'room', 'hall')).toBe(DEFAULT_STUDIO)
    const rich = withStars(3)
    const bought = buy(rich, DEFAULT_STUDIO, 'room', 'hall')
    expect(isOwned(bought, 'room', 'hall')).toBe(true)
    expect(creditBalance(rich, bought)).toBe(cues.length * 6 - 5)
    expect(buy(rich, bought, 'room', 'hall')).toBe(bought)
  })
  it('gives the free room and microphone from the start', () => {
    expect(isOwned(DEFAULT_STUDIO, 'room', 'dry')).toBe(true)
    expect(isOwned(DEFAULT_STUDIO, 'mic', 'close')).toBe(true)
    expect(isOwned(DEFAULT_STUDIO, 'room', 'cathedral')).toBe(false)
  })
})
