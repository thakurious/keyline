import { describe, expect, it } from 'vitest'
import { CONCEPTS, keysFor, skillId } from './concepts'
import { fitsRange } from './exercise'
import { generate } from './generators'

const KEYS25: [number, number] = [48, 72]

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
        const ex = generate(concept.spec(key ?? 'C'), { range: KEYS25, seed: 11 })
        expect(ex.targets.length, `${concept.id}@${key}`).toBeGreaterThan(0)
        expect(fitsRange(ex.targets, KEYS25), `${concept.id}@${key} fits 25 keys`).toBe(true)
        expect(
          ex.skills.some((s) => s === skillId(concept, key) || s.startsWith(`${concept.id}.`)),
          `${concept.id}@${key} produced ${ex.skills.join(', ')}`,
        ).toBe(true)
      }
    })
  }
})
