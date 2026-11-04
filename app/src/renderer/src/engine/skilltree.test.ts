import { EMPTY_SNAPSHOT, type SkillProgress, type Snapshot, type Tier } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { PARENTS, ROOT } from '@/content/skilltree'
import { CONCEPTS } from './concepts'
import { branchStates, crownTotals, layout, NODE_BY_ID, NODES, treeState } from './skilltree'

const skill = (tier: Tier | null) => ({ tier }) as SkillProgress
const withSkills = (skills: Record<string, Tier>): Snapshot => ({
  ...structuredClone(EMPTY_SNAPSHOT),
  skills: Object.fromEntries(Object.entries(skills).map(([k, t]) => [k, skill(t)])),
})

describe('the Skill Tree data', () => {
  it('has every concept, each once, and only real concepts', () => {
    expect(NODES).toHaveLength(CONCEPTS.length)
    expect(Object.keys(PARENTS).sort()).toEqual(CONCEPTS.map((c) => c.id).sort())
  })
  it('has real parents, no cycles, and everything growing from the root', () => {
    for (const n of NODES) {
      for (const p of n.parents) expect(NODE_BY_ID.has(p), `${n.id} <- ${p}`).toBe(true)
      expect(n.depth, n.id).toBe(n.id === ROOT ? 0 : n.depth)
      if (n.id !== ROOT) expect(n.parents.length, n.id).toBeGreaterThan(0)
    }
    const reached = new Set([ROOT])
    for (let i = 0; i < 20; i++)
      for (const n of NODES) if (n.parents.some((p) => reached.has(p))) reached.add(n.id)
    expect(reached.size).toBe(NODES.length)
    expect(NODE_BY_ID.get(ROOT)?.depth).toBe(0)
    expect(Math.max(...NODES.map((n) => n.depth))).toBeLessThanOrEqual(9)
  })
  it('counts the keys of each concept', () => {
    expect(NODE_BY_ID.get('scale.major')?.keys).toBe(12)
    expect(NODE_BY_ID.get('diatonic.triads')?.keys).toBe(24)
    expect(NODE_BY_ID.get('touch.legato')?.keys).toBe(1)
  })
})

describe('node state', () => {
  it('shows only the root to a new player, fogged', () => {
    const states = treeState(EMPTY_SNAPSHOT)
    expect(states.get(ROOT)?.visibility).toBe('fog')
    expect([...states.values()].filter((s) => s.visibility !== 'hidden')).toHaveLength(1)
    expect(states.get(ROOT)?.recommended).toBe(true)
  })

  it('lights what has been begun and fogs what grows from it', () => {
    const states = treeState(withSkills({ 'geo.findNotes': 'bronze' }))
    expect(states.get(ROOT)?.visibility).toBe('lit')
    expect(states.get('scale.major')?.visibility).toBe('fog')
    expect(states.get('chord.dom13')?.visibility).toBe('hidden')
  })

  it('reads tiers across keys: solid at half the keys on silver, a crown at all of them', () => {
    const six: Record<string, Tier> = {}
    for (const k of ['C', 'G', 'D', 'A', 'E', 'B']) six[`scale.major@${k}`] = 'silver'
    const half = treeState(withSkills(six)).get('scale.major')
    expect(half?.counts.silver).toBe(6)
    expect(half?.solid).toBe(true)
    expect(half?.crown).toBeNull()
    const all: Record<string, Tier> = {}
    for (const k of ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'])
      all[`scale.major@${k}`] = 'gold'
    const full = treeState(withSkills(all)).get('scale.major')
    expect(full?.crown).toBe('gold')
  })

  it('recommends what is in progress before something new', () => {
    const states = treeState(withSkills({ 'geo.findNotes': 'silver', 'scale.major@C': 'bronze' }))
    expect(states.get('scale.major')?.recommended).toBe(true)
  })
})

describe('crowns', () => {
  it('crowns a family when every main concept in it is solid, and counts both kinds', () => {
    const skills: Record<string, Tier> = {}
    for (const n of NODES.filter((x) => x.family === 'touch' && x.main)) skills[n.id] = 'silver'
    const snap = withSkills(skills)
    const touch = branchStates(treeState(snap)).find((b) => b.family === 'touch')
    expect(touch?.crownable).toBe(true)
    expect(touch?.crowned).toBe(true)
    expect(crownTotals(snap)).toEqual({ nodes: 3, branches: 1 })
    expect(branchStates(treeState(EMPTY_SNAPSHOT)).find((b) => b.family === 'geography')?.crownable).toBe(
      false,
    )
  })
})

describe('layout', () => {
  it('places every node, spaced apart and inside the diagram', () => {
    const { place, radius } = layout()
    expect(place.size).toBe(NODES.length)
    const pts = [...place.values()]
    let tooClose = 0
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++)
        if (Math.hypot((pts[i]?.x ?? 0) - (pts[j]?.x ?? 0), (pts[i]?.y ?? 0) - (pts[j]?.y ?? 0)) < 22)
          tooClose++
    expect(tooClose).toBe(0)
    for (const p of pts) expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(radius)
  })
})
