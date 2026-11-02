import type { Snapshot, Tier } from '@shared/progress'
import { levelFor } from '@shared/rules'
import { COURSE } from '@/content'

/** How an instrument is earned. An instrument with no rule is free from the start. */
export type Unlock =
  | { kind: 'mission'; mission: string }
  | { kind: 'level'; level: number }
  | { kind: 'skills'; prefix: string; label: string; tier: Tier; count: number }

const M = (mission: string): Unlock => ({ kind: 'mission', mission })
const L = (level: number): Unlock => ({ kind: 'level', level })

/**
 * The orchestra fills as the course goes on: each Act brings the sounds it is about, the Cues bring the big ones, and a
 * few come from keeping at it (level) or from a skill (clean ear and rhythm work).
 */
export const UNLOCKS: Record<string, Unlock> = {
  // Act I, the Sketchbook: a simple piano, recorders, tuned percussion, then the first strings with the Title Card.
  'upright-piano': M('1.3'),
  'recorder-soprano': M('1.6'),
  xylophone: M('1.6'),
  'recorder-alto': M('1.7'),
  marimba: M('1.9'),
  ocarina: M('1.9'),
  violins: M('1.C'),
  'string-orchestra': M('1.C'),
  // Act II, the Chord Chart: keyboards, then the rest of the strings.
  'upright-yamaha': M('2.2'),
  'organ-soft': M('2.4'),
  'harpsichord-italian': M('2.6'),
  kawai: M('2.8'),
  'harpsichord-flemish': M('2.9'),
  'pipe-organ': M('2.10'),
  violas: M('2.C'),
  cellos: M('2.C'),
  basses: M('2.C'),
  steinway: M('2.C'),
  // Act III, the Theme: melody instruments.
  'dan-tranh': M('3.4'),
  kalimba: M('3.4'),
  oboe: M('3.5'),
  'oboe-stac': M('3.5'),
  'tenor-sax': M('3.6'),
  'folk-harp': M('3.8'),
  celesta: M('3.C'),
  'concert-harp': M('3.C'),
  // Act IV, Colour: bells, mutes, shimmer.
  vibraphone: M('4.1'),
  'vibraphone-hard': M('4.1'),
  'harp-vsco': M('4.4'),
  'hand-chimes': M('4.4'),
  'horn-muted': M('4.6'),
  'trumpet-muted': M('4.6'),
  'flute-vsco': M('4.8'),
  'tenor-sax-straight': M('4.8'),
  'tubular-glockenspiel': M('4.9'),
  'wine-glasses': M('4.9'),
  'harpsichord-french': M('4.C'),
  // Act V, the Score: the rest of the orchestra.
  piccolo: M('5.1'),
  bassoon: M('5.1'),
  'strings-pizz': M('5.3'),
  'strings-spic': M('5.3'),
  'clarinet-vsco': M('5.4'),
  'flute-stac': M('5.8'),
  'clarinet-stac': M('5.8'),
  tuba: M('5.5'),
  timpani: M('5.6'),
  'strings-trem': M('5.6'),
  trombone: M('5.7'),
  'horn-vsco': M('5.7'),
  'trumpet-vsco': M('5.7'),
  'trumpet-harmon': M('5.7'),
  'tubular-bells': M('5.C'),
  glockenspiel: M('5.C'),
  choir: M('5.C'),
  // Style paths, one sound each.
  organ: M('E.1'),
  balafon: M('E.C'),
  'recorder-tenor': M('W.2'),
  psaltery: M('W.C'),
  'recorder-bass': M('T.2'),
  'vibraphone-bowed': M('T.3'),
  'tenor-sax-stac': M('T.C'),
  'solo-violin': M('D.1'),
  'renaissance-organ': M('D.C'),
  // Earned by keeping at it, or by a skill.
  harmonica: L(3),
  'marimba-vcsl': { kind: 'skills', prefix: 'rhythm', label: 'rhythm', tier: 'silver', count: 2 },
  strumstick: L(5),
  'upright-knight': L(6),
  'upright-piano-2': L(7),
}

export interface UnlockStatus {
  unlocked: boolean
  /** What to do, in a sentence, e.g. "Play 2.C, The Long Road Home." */
  how: string
  /** Where the player is, for a skill or level unlock. */
  progress?: [number, number]
}

const TIER_ORDER: Tier[] = ['bronze', 'silver', 'gold', 'platinum']

function missionTitle(id: string): string | undefined {
  for (const act of COURSE) {
    const m = act.missions.find((x) => x.id === id)
    if (m) return m.title
  }
  return undefined
}

export function unlockStatus(id: string, snapshot: Snapshot): UnlockStatus {
  const rule = UNLOCKS[id]
  if (!rule) return { unlocked: true, how: 'Free from the start.' }
  switch (rule.kind) {
    case 'mission': {
      const title = missionTitle(rule.mission)
      const unlocked = (snapshot.missions[rule.mission]?.stars ?? 0) > 0
      return { unlocked, how: `Pass ${rule.mission}${title ? `, ${title}` : ''}.` }
    }
    case 'level': {
      const level = levelFor(snapshot.xp).level
      return {
        unlocked: level >= rule.level,
        how: `Reach level ${rule.level}.`,
        progress: [Math.min(level, rule.level), rule.level],
      }
    }
    case 'skills': {
      const need = TIER_ORDER.indexOf(rule.tier)
      const count = Object.entries(snapshot.skills).filter(
        ([skill, p]) =>
          skill.startsWith(rule.prefix) && p.tier !== null && TIER_ORDER.indexOf(p.tier) >= need,
      ).length
      return {
        unlocked: count >= rule.count,
        how: `Reach ${rule.tier} in ${rule.count} ${rule.label} skills.`,
        progress: [Math.min(count, rule.count), rule.count],
      }
    }
  }
}

export function isUnlocked(id: string, snapshot: Snapshot): boolean {
  return unlockStatus(id, snapshot).unlocked
}
