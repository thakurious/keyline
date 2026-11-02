import { describe, expect, it } from 'vitest'
import { CONCEPTS, keysFor, skillId } from './concepts'
import { fitsRange } from './exercise'
import { generate } from './generators'

const KEYS25: [number, number] = [48, 72]
// The keyboard a concept needs: 61 keys for the Piano Sketch branch, 88 for Orchestral Reduction.
const rangeFor = (minKeys = 25): [number, number] =>
  minKeys >= 88 ? [21, 108] : minKeys >= 61 ? [36, 96] : KEYS25

describe('concept catalogue', () => {
  it('has unique ids', () => {
    const ids = CONCEPTS.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  for (const concept of CONCEPTS) {
    it(`${concept.id} generates playable exercises that train its own skill`, () => {
      const keys = concept.keying === 'none' ? [undefined] : keysFor(concept)
      expect(keys.length).toBeGreaterThan(0)
      for (const key of keys) {
        const range = rangeFor(concept.minKeys)
        const ex = generate(concept.spec(key ?? 'C'), { range, seed: 11 })
        expect(ex.targets.length, `${concept.id}@${key}`).toBeGreaterThan(0)
        expect(fitsRange(ex.targets, range), `${concept.id}@${key} fits ${concept.minKeys ?? 25} keys`).toBe(
          true,
        )
        expect(
          ex.skills.some((s) => s === skillId(concept, key) || s.startsWith(`${concept.id}.`)),
          `${concept.id}@${key} produced ${ex.skills.join(', ')}`,
        ).toBe(true)
      }
    })
  }
})
