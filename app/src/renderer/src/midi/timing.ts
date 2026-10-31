import { median, medianAbsoluteDeviation } from '@/lib/stats'

/**
 * Pairs each click with the key press closest to it (within `windowMs`) and returns how early (−)
 * or late (+) each press was. Clicks with no press nearby are skipped; a press is used only once.
 */
export function matchTaps(clicks: number[], taps: number[], windowMs = 250): number[] {
  const remaining = [...taps]
  const offsets: number[] = []
  for (const click of clicks) {
    let bestIndex = -1
    let bestDistance = Number.POSITIVE_INFINITY
    remaining.forEach((tap, i) => {
      const d = Math.abs(tap - click)
      if (d < bestDistance) {
        bestDistance = d
        bestIndex = i
      }
    })
    if (bestIndex >= 0 && bestDistance <= windowMs) {
      offsets.push((remaining[bestIndex] ?? click) - click)
      remaining.splice(bestIndex, 1)
    }
  }
  return offsets
}

export interface TimingResult {
  /** Typical delay from the click to the key, in ms. Positive means after the click. */
  offsetMs: number
  /** How much the presses wandered around that delay, in ms. */
  spreadMs: number
  matched: number
}

export const MIN_TAPS = 6

export function summariseTiming(offsets: number[]): TimingResult | undefined {
  if (offsets.length < MIN_TAPS) return undefined
  return {
    offsetMs: Math.round(median(offsets)),
    spreadMs: Math.round(medianAbsoluteDeviation(offsets)),
    matched: offsets.length,
  }
}
