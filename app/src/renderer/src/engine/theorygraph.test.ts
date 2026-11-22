import { describe, expect, it } from 'vitest'
import { PRACTISES } from '@/content/theory/practise'
import { NODE_BY_ID as SKILL } from './skilltree'
import { around, chaptersFor, EDGES, layout, NODE_BY_ID, NODES, practises, radial } from './theorygraph'

describe('the Deep Theory graph', () => {
  it('has a node for every chapter and links only between chapters', () => {
    expect(NODES.length).toBeGreaterThan(150)
    for (const e of EDGES) {
      expect(NODE_BY_ID.has(e.from), e.from).toBe(true)
      expect(NODE_BY_ID.has(e.to), e.to).toBe(true)
    }
    expect(new Set(EDGES.map((e) => `${e.from}>${e.to}`)).size).toBe(EDGES.length)
  })

  it('gives every chapter a description', () => {
    for (const n of NODES) expect(n.summary?.length, n.id).toBeGreaterThan(20)
  })

  it('finds what is within a number of links', () => {
    const near = around('dt.v1-02.03', 1)
    expect(near.get('dt.v1-02.03')).toBe(0)
    expect(near.get('dt.v1-02.02')).toBe(1)
    expect(near.has('dt.v1-02.04')).toBe(true)
    expect(around('dt.v1-02.03', 2).size).toBeGreaterThan(near.size)
  })

  it('places every chapter, the same way every time, without stacking them', () => {
    const a = layout()
    const b = layout()
    const pts = [...a]
    expect(pts).toHaveLength(NODES.length)
    for (const [id, p] of pts) {
      expect(Number.isFinite(p.x) && Number.isFinite(p.y), id).toBe(true)
      expect(b.get(id)).toEqual(p)
    }
    let closest = Number.POSITIVE_INFINITY
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const [, p] = pts[i] as [string, { x: number; y: number }]
        const [, q] = pts[j] as [string, { x: number; y: number }]
        closest = Math.min(closest, Math.hypot(p.x - q.x, p.y - q.y))
      }
    expect(closest).toBeGreaterThan(9)
  })
  it('lays the neighbourhood of a chapter round it, without stacking', () => {
    for (const id of ['dt.v1-02.03', 'dt.v1-03.22']) {
      for (const depth of [1, 2]) {
        const map = radial(id, depth)
        expect(map.size).toBeLessThanOrEqual(around(id, depth).size)
        expect(map.size).toBeGreaterThanOrEqual(around(id, 1).size)
        expect(map.get(id)).toEqual({ x: 0, y: 0 })
        const pts = [...map.values()]
        for (let i = 0; i < pts.length; i++)
          for (let j = i + 1; j < pts.length; j++)
            expect(
              Math.hypot((pts[i]?.x ?? 0) - (pts[j]?.x ?? 0), (pts[i]?.y ?? 0) - (pts[j]?.y ?? 0)),
            ).toBeGreaterThan(24)
      }
    }
  })
  it('puts the Crash Course on the map, joined to the chapters that go deeper', () => {
    const crash = NODES.filter((n) => n.course === 'crash')
    expect(crash).toHaveLength(12)
    for (const c of crash) expect(c.to.length, c.id).toBeGreaterThan(0)
    expect(NODE_BY_ID.get('cc.4')?.to.map((id) => NODE_BY_ID.get(id)?.title)).toContain('The major scale')
  })

  it('names only skills that exist, and finds chapters from a skill', () => {
    for (const [title, skills] of Object.entries(PRACTISES))
      for (const s of skills) expect(SKILL.has(s), `${title}: ${s}`).toBe(true)
    expect(chaptersFor('scale.major').map((c) => c.title)).toContain('The major scale')
    const keyChapter = NODES.find((n) => n.title === 'F-sharp minor')
    expect(practises(keyChapter as (typeof NODES)[number])).toContain('scale.naturalMinor')
  })
})
