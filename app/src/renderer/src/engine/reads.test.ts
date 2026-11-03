import { describe, expect, it } from 'vitest'
import type { Mission } from '@/content/types'
import type { MissionStatus } from './campaign'
import { optionalReads } from './reads'

const st = (
  id: string,
  state: MissionStatus['state'],
  reads?: number,
  needsChapter?: number,
): MissionStatus =>
  ({ mission: { id, title: id, reads } as Mission, state, stars: 0, needsChapter }) as MissionStatus

describe('optionalReads', () => {
  it('offers unread chapters of the missions ahead, once each, never the gated one', () => {
    const status = [
      st('1.1', 'complete', 1),
      st('1.2', 'current', 2),
      st('1.3', 'available', 2),
      st('1.4', 'locked', 3, 3),
      st('1.5', 'locked', 4),
    ]
    expect(optionalReads(status, [], 5).map((r) => r.chapter)).toEqual([2, 4])
    expect(optionalReads(status, [2], 5).map((r) => r.chapter)).toEqual([4])
  })
  it('stops at the limit', () => {
    const status = [st('a', 'current', 1), st('b', 'available', 2), st('c', 'available', 3)]
    expect(optionalReads(status, [], 2)).toHaveLength(2)
  })
})
