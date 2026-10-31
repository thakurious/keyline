import { describe, expect, it } from 'vitest'
import { matchTaps, summariseTiming } from './timing'

const clicks = [1000, 1667, 2333, 3000, 3667, 4333, 5000, 5667]

describe('matchTaps', () => {
  it('measures each press against its own click', () => {
    const taps = clicks.map((c, i) => c + 20 + (i % 2 ? 5 : -5))
    expect(matchTaps(clicks, taps)).toEqual([15, 25, 15, 25, 15, 25, 15, 25])
  })

  it('ignores presses far from any click and clicks with no press', () => {
    const taps = [1010, 1300, 2340, 5010]
    expect(matchTaps(clicks, taps)).toEqual([10, 7, 10])
  })

  it('handles early presses', () => {
    expect(matchTaps([1000], [960])).toEqual([-40])
  })
})

describe('summariseTiming', () => {
  it('needs enough presses to be trustworthy', () => {
    expect(summariseTiming([10, 12, 14])).toBeUndefined()
  })

  it('reports the typical delay and how steady it was', () => {
    expect(summariseTiming([18, 22, 20, 19, 21, 60])).toEqual({ offsetMs: 21, spreadMs: 2, matched: 6 })
  })
})
