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
 * The orchestra fills in the order a composer builds one: the strings first, as the core, then the woodwinds, the brass
 * and last the percussion, each section in score order (violins, violas, cellos, basses; flute, oboe, clarinet,
 * bassoon; horn, trumpet, trombone, tuba), and the choir with the final Cue. Keyboards, harps and instruments from
 * other traditions are sprinkled between, a few come from keeping at it (level) and one from a skill.
 */
export const UNLOCKS: Record<string, Unlock> = {
  // Keyboards, the instruments you sketch with.
  'upright-piano': M('1.3'),
  'upright-yamaha': M('1.7'),
  'organ-soft': M('2.1'),
  kawai: M('2.4'),
  'harpsichord-italian': M('2.6'),
  steinway: M('2.8'),
  'harpsichord-flemish': M('2.9'),
  'pipe-organ': M('2.10'),
  'harpsichord-french': M('3.3'),
  organ: M('E.1'),
  'renaissance-organ': M('D.C'),
  // Strings, Acts I and II: the sections one at a time, then all together, then the ways of playing.
  violins: M('1.C'),
  violas: M('2.2'),
  cellos: M('2.5'),
  basses: M('2.8'),
  'string-orchestra': M('2.C'),
  'strings-pizz': M('2.10'),
  'strings-trem': M('3.6'),
  'strings-spic': M('3.8'),
  'solo-violin': M('D.1'),
  // Woodwinds, Act III, in score order; the saxophone comes with the colour of Act IV.
  'flute-vsco': M('3.1'),
  'flute-stac': M('3.2'),
  oboe: M('3.4'),
  'oboe-stac': M('3.5'),
  'clarinet-vsco': M('3.6'),
  'clarinet-stac': M('3.7'),
  bassoon: M('3.8'),
  piccolo: M('3.C'),
  celesta: M('3.C'),
  'tenor-sax': M('4.2'),
  'tenor-sax-straight': M('4.8'),
  'tenor-sax-stac': M('T.C'),
  // Harps and the sounds that come with colour, Act IV.
  'folk-harp': M('4.3'),
  'harp-vsco': M('4.4'),
  'concert-harp': M('4.4'),
  // Brass, Act IV, in score order: horn, trumpet, trombone, tuba, then the mutes.
  'horn-vsco': M('4.1'),
  'trumpet-vsco': M('4.3'),
  trombone: M('4.5'),
  'horn-muted': M('4.6'),
  'trumpet-muted': M('4.6'),
  tuba: M('4.7'),
  'trumpet-harmon': M('4.8'),
  // Percussion, Act V: timpani first, then the tuned percussion, and the bells for the Main Titles.
  timpani: M('5.1'),
  glockenspiel: M('5.3'),
  xylophone: M('5.4'),
  marimba: M('5.5'),
  vibraphone: M('5.6'),
  'vibraphone-hard': M('5.7'),
  'hand-chimes': M('5.8'),
  'tubular-bells': M('5.9'),
  'tubular-glockenspiel': M('5.C'),
  choir: M('5.C'),
  // Instruments from other traditions, with the part of the course they suit.
  'recorder-soprano': M('1.6'),
  'recorder-alto': M('1.7'),
  ocarina: M('1.9'),
  'dan-tranh': M('3.4'),
  kalimba: M('3.4'),
  balafon: M('E.C'),
  'recorder-tenor': M('W.2'),
  psaltery: M('W.C'),
  'wine-glasses': M('W.C'),
  'recorder-bass': M('T.2'),
  'vibraphone-bowed': M('T.3'),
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

const S = (prefix: string, label: string, tier: Tier, count = 1): Unlock => ({
  kind: 'skills',
  prefix,
  label,
  tier,
  count,
})

/**
 * A second way in (docs/04 §4.3): the ways of playing are also earned by the skill that matches them, so a player who
 * has the touch can have the sound before the course reaches it. The first rule above still stands; either opens it.
 */
export const ALTERNATES: Record<string, Unlock> = {
  basses: S('triad', 'triad', 'gold', 3),
  'strings-pizz': S('rhythm', 'rhythm', 'silver'),
  'strings-spic': S('rhythm', 'rhythm', 'gold'),
  'flute-stac': S('rhythm', 'rhythm', 'gold'),
  'oboe-stac': S('rhythm', 'rhythm', 'gold'),
  'clarinet-stac': S('rhythm', 'rhythm', 'gold'),
  'tenor-sax-stac': S('rhythm', 'rhythm', 'gold'),
  'strings-trem': S('touch.legato', 'joined-up playing', 'silver'),
  'horn-muted': S('touch.velocity', 'dynamics', 'silver'),
  'trumpet-muted': S('touch.velocity', 'dynamics', 'silver'),
  'trumpet-harmon': S('touch.velocity', 'dynamics', 'gold'),
  'vibraphone-bowed': S('touch.legato', 'joined-up playing', 'gold'),
}

export function unlockStatus(id: string, snapshot: Snapshot): UnlockStatus {
  const main = ruleStatus(UNLOCKS[id], snapshot)
  const alternate = ALTERNATES[id]
  if (main.unlocked || !alternate) return main
  const other = ruleStatus(alternate, snapshot)
  return other.unlocked
    ? other
    : {
        ...main,
        how: `${main.how.replace(/\.$/, '')}, or ${other.how.charAt(0).toLowerCase()}${other.how.slice(1)}`,
      }
}

function ruleStatus(rule: Unlock | undefined, snapshot: Snapshot): UnlockStatus {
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

/** Unlocked instruments the player has not been shown yet; `seen` is what they were last shown. */
export function newInstruments(snapshot: Snapshot, seen: string[] | undefined, ids: string[]): string[] {
  if (!seen) return []
  return ids.filter((id) => !seen.includes(id) && isUnlocked(id, snapshot))
}
