import { ACHIEVEMENTS } from '@shared/achievements'
import type { Snapshot } from '@shared/progress'
import { levelFor, RANKS, rankFor } from '@shared/rules'
import { territoryCount } from '@shared/territory'
import { missionById } from '@/content'
import { crownCounts } from './crowns'

/** Where a look is worn: one at a time in each slot. */
export type SkinSlot = 'lane' | 'keys' | 'stage' | 'accent' | 'effects' | 'title'

export const SLOTS: { id: SkinSlot; label: string; blurb: string }[] = [
  { id: 'lane', label: 'Lane', blurb: 'How the falling notes look.' },
  { id: 'keys', label: 'Keys', blurb: 'The keyboard under the lane.' },
  { id: 'stage', label: 'Stage', blurb: 'The scene behind the lane.' },
  { id: 'accent', label: 'Accent', blurb: 'The colour that runs through the app.' },
  { id: 'effects', label: 'Effects', blurb: 'What a good hit looks like.' },
  { id: 'title', label: 'Title', blurb: 'The line under your name.' },
]

/** How a look is earned. Ownership is worked out from progress, so nothing extra is stored and a restored backup just works. */
export type SkinUnlock =
  | { kind: 'default' }
  | { kind: 'level'; level: number }
  | { kind: 'rank'; rank: string }
  | { kind: 'achievement'; id: string }
  | { kind: 'mission'; mission: string }
  | { kind: 'keys'; count: number }
  | { kind: 'crowns'; nodes?: number; branches?: number }

export interface Skin {
  id: string
  slot: SkinSlot
  name: string
  /** One line, in the voice of docs/06. */
  blurb: string
  /** CSS custom properties it sets on the root while worn. */
  tokens: Record<string, string>
  /** For a stage: the particles drawn behind the lane. For effects: the value of `data-fx`. */
  effect?: string
  /** For a title: the words shown under the player's name. */
  title?: string
  unlock: SkinUnlock
}

export interface SkinStatus {
  owned: boolean
  /** What to do, in a sentence. */
  how: string
  /** How far along, for a look that is close. */
  progress?: [number, number]
}

const DEFAULT_ACHIEVEMENT_CONTEXT = { goalMinutes: 30, today: '2026-01-01' }

export function skinStatus(skin: Skin, snapshot: Snapshot): SkinStatus {
  const u = skin.unlock
  switch (u.kind) {
    case 'default':
      return { owned: true, how: 'Yours from the start.' }
    case 'level': {
      const level = levelFor(snapshot.xp).level
      return {
        owned: level >= u.level,
        how: `Reach level ${u.level}.`,
        progress: [Math.min(level, u.level), u.level],
      }
    }
    case 'rank': {
      const need = RANKS.find((r) => r.name === u.rank)?.xp ?? 0
      return {
        owned: rankFor(snapshot.xp).rank === u.rank || snapshot.xp >= need,
        how: `Reach the rank of ${u.rank}.`,
        progress: [Math.min(snapshot.xp, need), Math.max(need, 1)],
      }
    }
    case 'achievement': {
      const a = ACHIEVEMENTS.find((x) => x.id === u.id)
      const earned = Boolean(snapshot.achievements[u.id])
      const progress = a && !earned ? a.progress({ snapshot, ...DEFAULT_ACHIEVEMENT_CONTEXT }) : undefined
      return {
        owned: earned,
        how: `Earn the achievement “${a?.title ?? u.id}”.`,
        progress: progress && progress[0] > 0 ? [Math.min(progress[0], progress[1]), progress[1]] : undefined,
      }
    }
    case 'mission': {
      const title = missionById(u.mission)?.title
      const stars = snapshot.missions[u.mission]?.stars ?? 0
      return { owned: stars > 0, how: `Pass ${u.mission}${title ? `, ${title}` : ''}.` }
    }
    case 'keys': {
      const n = territoryCount(snapshot.skills)
      return {
        owned: n >= u.count,
        how: `Claim ${u.count} keys on the Key Map.`,
        progress: [Math.min(n, u.count), u.count],
      }
    }
    case 'crowns': {
      const c = crownCounts(snapshot)
      const nodes = u.nodes ?? 0
      const branches = u.branches ?? 0
      const owned = c.nodes >= nodes && c.branches >= branches
      const how =
        branches > 0
          ? `Earn ${branches === 1 ? 'a branch crown' : `${branches} branch crowns`} on the Skill Tree.`
          : `Earn ${nodes === 1 ? 'a crown' : `${nodes} crowns`} on the Skill Tree.`
      const [have, want] = branches > 0 ? [c.branches, branches] : [c.nodes, nodes]
      return { owned, how, progress: [Math.min(have, want), want] }
    }
  }
}

export const isOwned = (skin: Skin, snapshot: Snapshot) => skinStatus(skin, snapshot).owned

/** The skin worn in a slot: the one chosen if it is still owned, otherwise the slot's default. */
export function wornSkin(
  slot: SkinSlot,
  equipped: Partial<Record<SkinSlot, string>>,
  skins: Skin[],
  snapshot: Snapshot,
): Skin {
  const inSlot = skins.filter((s) => s.slot === slot)
  const chosen = inSlot.find((s) => s.id === equipped[slot])
  if (chosen && isOwned(chosen, snapshot)) return chosen
  return inSlot.find((s) => s.unlock.kind === 'default') as Skin
}

/** Looks the player has earned that they have not been shown yet; `seen` is what they were last shown. */
export function newSkins(skins: Skin[], snapshot: Snapshot, seen: string[] | undefined): Skin[] {
  if (!seen) return []
  return skins.filter((s) => !seen.includes(s.id) && isOwned(s, snapshot))
}

/**
 * The custom properties to set on the root for the worn skins, and the `data-fx` value. A colour-blind-safe set of note
 * colours takes the place of whatever the lane skin chose for them, because telling the notes apart matters more than a look.
 */
export function rootStyle(
  worn: Skin[],
  options: { colourBlindNotes: boolean; reducedMotion?: boolean },
): { vars: Record<string, string>; fx: string | undefined } {
  const vars: Record<string, string> = {}
  for (const s of worn) Object.assign(vars, s.tokens)
  // The accent also colours root notes and the hit line, unless a lane skin chose its own.
  const brass = vars['--color-brass']
  if (brass) {
    vars['--color-note-root'] ??= brass
    vars['--lane-hit-line'] ??= brass
  }
  if (options.colourBlindNotes) Object.assign(vars, COLOUR_BLIND_NOTES)
  return { vars, fx: worn.find((s) => s.slot === 'effects')?.effect }
}

/** The Okabe–Ito palette, chosen to stay distinct for the common kinds of colour blindness. */
export const COLOUR_BLIND_NOTES: Record<string, string> = {
  '--color-note-root': '#e69f00',
  '--color-note-third': '#cc79a7',
  '--color-note-fifth': '#56b4e9',
  '--color-note-seventh': '#f0e442',
  '--color-note-ext': '#009e73',
  '--color-note-melody': '#56b4e9',
}
