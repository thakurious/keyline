import type { Snapshot } from '@shared/progress'
import { tierRank } from '@shared/rules'
import { PARENTS, ROOT } from '@/content/skilltree'
import { CONCEPTS, type Concept, type Family } from './concepts'

export interface TreeNode {
  id: string
  label: string
  family: Family
  parents: string[]
  /** How many keys (or roots) the concept is practised in: its ring has this many segments. */
  keys: number
  /** On the main path of the course, as opposed to a side quest. */
  main: boolean
  minKeys?: number
  /** Steps from the centre along the longest chain of prerequisites. */
  depth: number
}

function keyCount(c: Concept): number {
  if (c.keying === 'none') return 1
  if (c.keying === 'root') return 12
  return (c.modes?.length ?? 1) * 12
}

function build(): TreeNode[] {
  const depth = new Map<string, number>()
  const parents = (id: string) => PARENTS[id] ?? []
  const depthOf = (id: string, seen: Set<string> = new Set()): number => {
    const known = depth.get(id)
    if (known !== undefined) return known
    if (seen.has(id)) throw new Error(`Skill Tree: a cycle through ${id}`)
    seen.add(id)
    const d = parents(id).length ? 1 + Math.max(...parents(id).map((p) => depthOf(p, seen))) : 0
    seen.delete(id)
    depth.set(id, d)
    return d
  }
  return CONCEPTS.map((c) => ({
    id: c.id,
    label: c.label,
    family: c.family,
    parents: parents(c.id),
    keys: keyCount(c),
    main: c.path === 'main',
    minKeys: c.minKeys,
    depth: depthOf(c.id),
  }))
}

export const NODES: TreeNode[] = build()
export const NODE_BY_ID = new Map(NODES.map((n) => [n.id, n]))

export const FAMILY_LABEL: Record<Family, string> = {
  geography: 'The keyboard',
  touch: 'Touch',
  rhythm: 'Rhythm',
  intervals: 'Intervals',
  ear: 'Ear',
  scales: 'Scales',
  chords: 'Chords',
  harmony: 'Harmony',
  progressions: 'Progressions',
  melody: 'Melody and making',
  orchestration: 'Orchestration',
}

// ---------------------------------------------------------------- State

export interface NodeState {
  id: string
  /** Keys (or roots) at each tier or better. */
  counts: { bronze: number; silver: number; gold: number; platinum: number }
  keys: number
  started: boolean
  /** At least half of its keys at silver. */
  solid: boolean
  /** Every key at silver is a crown; every key at gold, a gold crown. */
  crown: 'silver' | 'gold' | null
  /** Lit once begun; fogged when something it grows from has been begun; hidden beyond that. */
  visibility: 'lit' | 'fog' | 'hidden'
  recommended?: boolean
}

function counts(node: TreeNode, skills: Snapshot['skills']): NodeState['counts'] {
  const c = { bronze: 0, silver: 0, gold: 0, platinum: 0 }
  const prefix = `${node.id}@`
  for (const [id, s] of Object.entries(skills)) {
    if (id !== node.id && !id.startsWith(prefix)) continue
    const r = tierRank(s?.tier)
    if (r >= 1) c.bronze++
    if (r >= 2) c.silver++
    if (r >= 3) c.gold++
    if (r >= 4) c.platinum++
  }
  return {
    bronze: Math.min(c.bronze, node.keys),
    silver: Math.min(c.silver, node.keys),
    gold: Math.min(c.gold, node.keys),
    platinum: Math.min(c.platinum, node.keys),
  }
}

/** Every node's state for this progress, with the one worth working on next marked. */
export function treeState(snapshot: Snapshot): Map<string, NodeState> {
  const out = new Map<string, NodeState>()
  for (const node of NODES) {
    const c = counts(node, snapshot.skills)
    out.set(node.id, {
      id: node.id,
      counts: c,
      keys: node.keys,
      started: c.bronze > 0,
      solid: c.silver >= Math.ceil(node.keys / 2),
      crown: c.silver >= node.keys ? (c.gold >= node.keys ? 'gold' : 'silver') : null,
      visibility: 'hidden',
    })
  }
  for (const node of NODES) {
    const s = out.get(node.id) as NodeState
    const begun = (id: string) => out.get(id)?.started
    s.visibility = s.started ? 'lit' : node.id === ROOT || node.parents.some(begun) ? 'fog' : 'hidden'
  }
  // Recommend what the player was in the middle of, else the nearest thing that has appeared.
  const visible = NODES.filter(
    (n) => (out.get(n.id) as NodeState).visibility !== 'hidden' && !(out.get(n.id) as NodeState).solid,
  )
  const progress = (n: TreeNode) => (out.get(n.id) as NodeState).counts.silver / Math.ceil(n.keys / 2)
  const inProgress = visible
    .filter((n) => (out.get(n.id) as NodeState).started)
    .sort((a, b) => progress(b) - progress(a))[0]
  const next = inProgress ?? visible.filter((n) => n.main).sort((a, b) => a.depth - b.depth)[0] ?? visible[0]
  if (next) (out.get(next.id) as NodeState).recommended = true
  return out
}

// ---------------------------------------------------------------- Crowns

/** A family with at least this many main-path concepts can be crowned as a whole. */
const BRANCH_MIN = 3

export interface BranchState {
  family: Family
  main: string[]
  solid: number
  /** Crowned when every main-path concept in it is solid. */
  crowned: boolean
  /** Whether this family can be crowned at all. */
  crownable: boolean
}

export function branchStates(states: Map<string, NodeState>): BranchState[] {
  const families = [...new Set(NODES.map((n) => n.family))]
  return families.map((family) => {
    const main = NODES.filter((n) => n.family === family && n.main).map((n) => n.id)
    const solid = main.filter((id) => states.get(id)?.solid).length
    const crownable = main.length >= BRANCH_MIN
    return { family, main, solid, crownable, crowned: crownable && solid === main.length }
  })
}

export function crownTotals(snapshot: Snapshot): { nodes: number; branches: number } {
  const states = treeState(snapshot)
  return {
    nodes: [...states.values()].filter((s) => s.crown).length,
    branches: branchStates(states).filter((b) => b.crowned).length,
  }
}

// ---------------------------------------------------------------- Layout

export interface Placed {
  x: number
  y: number
  /** Radians from the centre. */
  angle: number
  r: number
}

const FAMILY_ORDER: Family[] = [
  'touch',
  'rhythm',
  'intervals',
  'ear',
  'scales',
  'chords',
  'harmony',
  'progressions',
  'melody',
  'orchestration',
]

export const RING = 76
export const FIRST_RING = 84
const MIN_GAP = 30

/**
 * A radial layout: the root at the centre, each family in a sector of the circle sized by how much it holds, and distance
 * from the centre following depth, so the rings read as "how far along". A few passes of nudging along the ring keep
 * neighbours from touching.
 */
export function layout(nodes: TreeNode[] = NODES): {
  place: Map<string, Placed>
  sectors: { family: Family; from: number; to: number }[]
  radius: number
} {
  const place = new Map<string, Placed>()
  const root = nodes.find((n) => n.id === ROOT)
  if (root) place.set(root.id, { x: 0, y: 0, angle: 0, r: 0 })
  const families = FAMILY_ORDER.filter((f) => nodes.some((n) => n.family === f))
  const weight = (f: Family) => Math.max(nodes.filter((n) => n.family === f).length, 7) ** 0.85
  const total = families.reduce((s, f) => s + weight(f), 0)
  const sectors: { family: Family; from: number; to: number }[] = []
  let at = -Math.PI / 2
  for (const f of families) {
    const width = (2 * Math.PI * weight(f)) / total
    sectors.push({ family: f, from: at, to: at + width })
    at += width
  }
  const polar = (angle: number, r: number): Placed => ({
    x: Math.cos(angle) * r,
    y: Math.sin(angle) * r,
    angle,
    r,
  })
  let radius = 0
  for (const { family, from, to } of sectors) {
    const inFamily = nodes.filter((n) => n.family === family)
    const rings = new Map<number, TreeNode[]>()
    for (const n of inFamily) rings.set(n.depth, [...(rings.get(n.depth) ?? []), n])
    const pad = (to - from) * 0.07
    for (const [depth, list] of rings) {
      const r = FIRST_RING + (depth - 1) * RING
      // A crowded ring is staggered onto two or three sub-rows so its nodes keep apart.
      const capacity = Math.max(1, Math.floor(((to - from - 2 * pad) * r) / MIN_GAP))
      const rows = Math.min(3, Math.ceil(list.length / capacity))
      list.forEach((n, i) => {
        const t = list.length === 1 ? 0.5 : i / (list.length - 1)
        const offset = ((i % rows) - (rows - 1) / 2) * 18
        place.set(n.id, polar(from + pad + t * (to - from - 2 * pad), r + offset))
      })
      radius = Math.max(radius, r + 18)
    }
  }
  // Nudge neighbours on the same ring apart along the ring, then keep each inside its sector.
  for (let pass = 0; pass < 80; pass++) {
    for (const { family, from, to } of sectors) {
      const ids = nodes.filter((n) => n.family === family).map((n) => n.id)
      for (let i = 0; i < ids.length; i++)
        for (let j = i + 1; j < ids.length; j++) {
          const a = place.get(ids[i] as string) as Placed
          const b = place.get(ids[j] as string) as Placed
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d >= MIN_GAP || d === 0) continue
          const push = ((MIN_GAP - d) / 2 / Math.max(a.r, b.r, 1)) * (a.angle <= b.angle ? 1 : -1)
          const pa = polar(Math.min(to, Math.max(from, a.angle - push)), a.r)
          const pb = polar(Math.min(to, Math.max(from, b.angle + push)), b.r)
          place.set(ids[i] as string, pa)
          place.set(ids[j] as string, pb)
        }
    }
  }
  return { place, sectors, radius: radius + 40 }
}
