import { describe, it } from 'vitest'
import { repairsFor } from '../compose/compose'
import type { Mood } from '../compose/fantasy'

// What the playability pass still has to change in the existing composer's output, printed rather than asserted.
describe('what the existing composer still needs repaired', () => {
  it('counts repairs by lane and kind', { timeout: 120000 }, () => {
    const counts = new Map<string, number>()
    let films = 0
    for (const mood of ['wonder', 'adventure', 'dark'] as Mood[])
      for (let seed = 1; seed <= 40; seed++)
        for (const tonic of [0, 2, 7, 9]) {
          films++
          for (const r of repairsFor({ genre: 'fantasy', mood, tonic, reels: 5, seed })) {
            const key = r.replace(/\d+/g, '#')
            counts.set(key, (counts.get(key) ?? 0) + 1)
          }
        }
    console.log(`films: ${films}`)
    for (const [k, v] of [...counts].sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(5), k)
  })
})
