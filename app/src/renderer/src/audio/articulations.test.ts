import { describe, expect, it } from 'vitest'
import { ARTICULATIONS, articulationsFor } from './articulations'
import { INSTRUMENTS } from './instruments'

describe('articulations', () => {
  it('only name real instruments, each in one group', () => {
    const ids = new Set(INSTRUMENTS.map((i) => i.id))
    const seen = new Set<string>()
    for (const g of ARTICULATIONS)
      for (const o of g.options) {
        expect(ids.has(o.id), o.id).toBe(true)
        expect(seen.has(o.id), `${o.id} twice`).toBe(false)
        seen.add(o.id)
      }
  })
  it('finds the group from any of its instruments', () => {
    expect(articulationsFor('strings-pizz')?.id).toBe('strings')
    expect(articulationsFor('piano')).toBeUndefined()
  })
})
