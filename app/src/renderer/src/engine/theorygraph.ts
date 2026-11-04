import { CRASH, DEEP } from '@/content/theory'
import { GOES_DEEPER, KEY_CHAPTER, KEY_PRACTISES, PRACTISES } from '@/content/theory/practise'
import type { ChapterHead } from '@/content/theory/types'

export interface GraphNode extends ChapterHead {
  /** Chapters this one builds on. */
  from: string[]
  /** Chapters that build on this one. */
  to: string[]
  /** Links in either direction: the size of the node. */
  degree: number
}

export interface GraphEdge {
  /** The chapter that comes first. */
  from: string
  to: string
}

/** The Crash Course is drawn as a part of its own, at the middle of the map, with the ten parts of Deep Theory round it. */
export const CRASH_PART = 'CC'
export const PART_ORDER = [CRASH_PART, ...DEEP.map((p) => p.n)]
export const PART_TITLE = new Map([[CRASH_PART, 'Crash Course'], ...DEEP.map((p) => [p.n, p.title] as const)])

const CRASH_HEADS: ChapterHead[] = CRASH.map(({ blocks: _b, questions, ...rest }) => ({
  ...rest,
  part: CRASH_PART,
  questionCount: questions.length,
}))
const HEADS = [...CRASH_HEADS, ...DEEP.flatMap((p) => p.chapters)]
const DEEP_BY_TITLE = new Map(
  HEADS.filter((c) => c.course === 'deep' && !KEY_CHAPTER.test(c.title)).map((c) => [c.title, c.id]),
)
const IDS = new Set(HEADS.map((c) => c.id))

/** Every link between Deep Theory chapters once, pointing from the chapter you read first. */
export const EDGES: GraphEdge[] = (() => {
  const seen = new Set<string>()
  const out: GraphEdge[] = []
  const add = (from: string, to: string) => {
    const key = `${from}>${to}`
    if (from === to || !IDS.has(from) || !IDS.has(to) || seen.has(key)) return
    seen.add(key)
    out.push({ from, to })
  }
  for (const c of HEADS) {
    for (const b of c.buildsOn) add(b, c.id)
    for (const l of c.later) add(c.id, l)
  }
  for (const [crash, titles] of Object.entries(GOES_DEEPER))
    for (const t of titles) add(crash, DEEP_BY_TITLE.get(t) ?? '')
  return out
})()

export const NODES: GraphNode[] = (() => {
  const from = new Map<string, string[]>()
  const to = new Map<string, string[]>()
  for (const e of EDGES) {
    from.set(e.to, [...(from.get(e.to) ?? []), e.from])
    to.set(e.from, [...(to.get(e.from) ?? []), e.to])
  }
  return HEADS.map((c) => {
    const f = from.get(c.id) ?? []
    const t = to.get(c.id) ?? []
    return { ...c, from: f, to: t, degree: f.length + t.length }
  })
})()

export const NODE_BY_ID = new Map(NODES.map((n) => [n.id, n]))

/** The skills that practise a chapter: hand-listed, and for the chapters of a key, the scale and chords of that key. */
export function practises(node: GraphNode): string[] {
  if (node.course !== 'deep') return []
  const key = KEY_CHAPTER.exec(node.title)
  if (key) return KEY_PRACTISES[/minor/i.test(node.title) ? 'minor' : 'major']
  return PRACTISES[node.title] ?? []
}

/** The chapters that a skill is practised by, the other way round. */
export function chaptersFor(skill: string): GraphNode[] {
  return NODES.filter((n) => !KEY_CHAPTER.test(n.title) && practises(n).includes(skill))
}

/** The chapters within `depth` links of `id`, in either direction, with how far each is. */
export function around(id: string, depth: number): Map<string, number> {
  const out = new Map<string, number>([[id, 0]])
  let frontier = [id]
  for (let d = 1; d <= depth; d++) {
    const next: string[] = []
    for (const n of frontier) {
      const node = NODE_BY_ID.get(n)
      for (const m of [...(node?.from ?? []), ...(node?.to ?? [])]) {
        if (out.has(m)) continue
        out.set(m, d)
        next.push(m)
      }
    }
    frontier = next
  }
  return out
}

/** A small seeded generator, so the map is the same every time it is drawn. */
function seeded(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

export interface Placed {
  x: number
  y: number
}

/**
 * Where each chapter sits. A simple force layout run to rest: every chapter pushes the others away, every link pulls its
 * two ends together, and each part is drawn towards its own side of the map so the ten parts read as neighbourhoods.
 * Seeded, so it is identical on every run.
 */
export function layout(): Map<string, Placed> {
  const rand = seeded(7)
  const n = NODES.length
  const index = new Map(NODES.map((c, i) => [c.id, i]))
  const px = new Float64Array(n)
  const py = new Float64Array(n)
  const home = NODES.map((c) => {
    if (c.part === CRASH_PART) return { x: 0, y: 0 }
    const a = ((PART_ORDER.indexOf(c.part ?? '') - 1) / (PART_ORDER.length - 1)) * Math.PI * 2 - Math.PI / 2
    return { x: Math.cos(a) * 340, y: Math.sin(a) * 340 }
  })
  for (let i = 0; i < n; i++) {
    px[i] = (home[i]?.x ?? 0) + (rand() - 0.5) * 120
    py[i] = (home[i]?.y ?? 0) + (rand() - 0.5) * 120
  }
  const parts = NODES.map((c) => c.part)
  const links = EDGES.map((e) => [index.get(e.from) as number, index.get(e.to) as number] as const)
  const size = NODES.map((c) => 5 + Math.min(7, Math.sqrt(c.degree)))
  const iterations = 320
  for (let step = 0; step < iterations; step++) {
    const cool = 1 - step / iterations
    const fx = new Float64Array(n)
    const fy = new Float64Array(n)
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let dx = (px[i] as number) - (px[j] as number)
        let dy = (py[i] as number) - (py[j] as number)
        let d2 = dx * dx + dy * dy
        if (d2 < 0.01) {
          dx = rand() - 0.5
          dy = rand() - 0.5
          d2 = 0.25
        }
        const d = Math.sqrt(d2)
        const push = (900 + ((size[i] as number) + (size[j] as number)) * 40) / d2
        fx[i] = (fx[i] as number) + (dx / d) * push
        fy[i] = (fy[i] as number) + (dy / d) * push
        fx[j] = (fx[j] as number) - (dx / d) * push
        fy[j] = (fy[j] as number) - (dy / d) * push
      }
    }
    for (const [a, b] of links) {
      const dx = (px[b] as number) - (px[a] as number)
      const dy = (py[b] as number) - (py[a] as number)
      const d = Math.sqrt(dx * dx + dy * dy) || 1
      const pull = (d - 46) * (parts[a] === parts[b] ? 0.045 : 0.02)
      fx[a] = (fx[a] as number) + (dx / d) * pull
      fy[a] = (fy[a] as number) + (dy / d) * pull
      fx[b] = (fx[b] as number) - (dx / d) * pull
      fy[b] = (fy[b] as number) - (dy / d) * pull
    }
    for (let i = 0; i < n; i++) {
      fx[i] = (fx[i] as number) + ((home[i]?.x ?? 0) - (px[i] as number)) * 0.03 - (px[i] as number) * 0.002
      fy[i] = (fy[i] as number) + ((home[i]?.y ?? 0) - (py[i] as number)) * 0.03 - (py[i] as number) * 0.002
      const cap = 14 * cool + 0.5
      px[i] = (px[i] as number) + Math.max(-cap, Math.min(cap, fx[i] as number))
      py[i] = (py[i] as number) + Math.max(-cap, Math.min(cap, fy[i] as number))
    }
  }
  return new Map(NODES.map((c, i) => [c.id, { x: px[i] as number, y: py[i] as number }]))
}

/**
 * The chapters near one, laid out round it: the chapter in the middle, its direct links on a ring, and the chapters two
 * steps out on a wider ring, each close to the chapters it connects through. Spaced so no two sit on top of each other.
 */
const OUTER_MAX = 36

export function radial(id: string, depth: number): Map<string, Placed> {
  const dist = around(id, depth)
  const out = new Map<string, Placed>([[id, { x: 0, y: 0 }]])
  const pol = (r: number, a: number): Placed => ({ x: Math.cos(a) * r, y: Math.sin(a) * r })
  const rank = (n: GraphNode) =>
    PART_ORDER.indexOf(n.part ?? '') * 1000 + n.label.length * 10 + n.label.charCodeAt(n.label.length - 1)
  const at = (d: number) => [...dist].filter(([, v]) => v === d).map(([k]) => NODE_BY_ID.get(k) as GraphNode)
  const ring1 = at(1).sort((a, b) => rank(a) - rank(b))
  const r1 = Math.max(120, (ring1.length * 56) / (Math.PI * 2))
  const angle = new Map<string, number>()
  ring1.forEach((n, i) => {
    const a = (i / ring1.length) * Math.PI * 2 - Math.PI / 2
    angle.set(n.id, a)
    out.set(n.id, pol(r1, a))
  })
  if (depth < 2) return out
  // The outer ring keeps the chapters most tied to the near ones, so a well-connected chapter does not draw a hundred.
  const ties = (n: GraphNode) => [...n.from, ...n.to].filter((m) => angle.has(m)).length
  const ring2 = at(2)
    .sort((a, b) => ties(b) - ties(a))
    .slice(0, OUTER_MAX)
  // Each far chapter sits towards the near chapters it connects through.
  const want = (n: GraphNode) => {
    const links = [...n.from, ...n.to].filter((m) => angle.has(m)).map((m) => angle.get(m) as number)
    const x = links.reduce((sum, a) => sum + Math.cos(a), 0)
    const y = links.reduce((sum, a) => sum + Math.sin(a), 0)
    return Math.atan2(y, x)
  }
  const ordered = ring2.map((n) => ({ n, a: want(n) })).sort((p, q) => p.a - q.a)
  const r2 = Math.max(r1 + 120, (ordered.length * 56) / (Math.PI * 2))
  const first = ordered[0]?.a ?? 0
  for (const [i, { n }] of ordered.entries())
    out.set(n.id, pol(r2, first + (i / ordered.length) * Math.PI * 2))
  return out
}

/** The colour of a part: ten hues spread round the wheel at one lightness, so each is legible on the dark stage. */
export function partColour(part: string | undefined): string {
  const i = Math.max(0, PART_ORDER.indexOf(part ?? ''))
  return i === 0 ? 'oklch(0.82 0.1 85)' : `oklch(0.76 0.13 ${((i - 1) * 36 + 20) % 360})`
}
