export function median(values: number[]): number {
  if (values.length === 0) return Number.NaN
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? (sorted[mid] ?? 0) : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
}

/** Median absolute deviation: how much the values typically wander from their median. */
export function medianAbsoluteDeviation(values: number[]): number {
  const m = median(values)
  return median(values.map((v) => Math.abs(v - m)))
}
