/** A small seeded random generator (mulberry32), so a given seed always produces the same exercise. */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function pick<T>(random: () => number, items: readonly T[]): T {
  const item = items[Math.floor(random() * items.length)]
  if (item === undefined) throw new Error('pick: empty list')
  return item
}

export function shuffle<T>(random: () => number, items: readonly T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j] as T, out[i] as T]
  }
  return out
}

/**
 * `count` picks with no item repeated twice in a row: drills feel random without the same chord coming
 * up back to back.
 */
export function pickSeries<T>(random: () => number, items: readonly T[], count: number): T[] {
  const out: T[] = []
  for (let i = 0; i < count; i++) {
    let next = pick(random, items)
    for (let tries = 0; items.length > 1 && next === out.at(-1) && tries < 8; tries++)
      next = pick(random, items)
    out.push(next)
  }
  return out
}
