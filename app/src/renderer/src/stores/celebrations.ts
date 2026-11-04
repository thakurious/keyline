import { create } from 'zustand'
import type { IconName } from '@/components/ui/Icon'

export type CelebrationKind =
  | 'xp'
  | 'star'
  | 'tier'
  | 'level'
  | 'achievement'
  | 'codex'
  | 'instrument'
  | 'cosmetic'
  | 'crown'
  | 'streak'
  | 'weekly'
  | 'film-layer'

/** Smaller plays first: XP, stars and tiers, then the level, then the rarer unlocks (docs/04 §7b). */
export const CELEBRATION_ORDER: CelebrationKind[] = [
  'xp',
  'star',
  'tier',
  'level',
  'achievement',
  'codex',
  'instrument',
  'cosmetic',
  'crown',
  'streak',
  'weekly',
  'film-layer',
]

export interface Celebration {
  kind: CelebrationKind
  title: string
  detail?: string
  icon: IconName
  /** Same key, same celebration: pushing it twice shows it once. */
  key?: string
}

interface CelebrationStore {
  queue: Celebration[]
  push: (...events: Celebration[]) => void
  /** Drops the one being shown and moves on. */
  next: () => void
  clear: () => void
}

/** Adds events to a queue, ordered by kind (stable within a kind) and without repeats. */
export function enqueue(queue: Celebration[], events: Celebration[]): Celebration[] {
  const all = [...queue]
  for (const e of events) {
    if (e.key && all.some((q) => q.kind === e.kind && q.key === e.key)) continue
    all.push(e)
  }
  // The first one may already be on screen, so only what is behind it is reordered.
  const [head, ...rest] = all
  rest.sort((a, b) => CELEBRATION_ORDER.indexOf(a.kind) - CELEBRATION_ORDER.indexOf(b.kind))
  return head ? [head, ...rest] : []
}

export const useCelebrations = create<CelebrationStore>((set) => ({
  queue: [],
  push: (...events) => set((s) => ({ queue: enqueue(s.queue, events) })),
  next: () => set((s) => ({ queue: s.queue.slice(1) })),
  clear: () => set({ queue: [] }),
}))
