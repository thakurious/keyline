import type { SkillProgress, Tier } from './progress'
import { tierRank } from './rules'

/** The 24 keys: 12 major and 12 minor, as the app names them. */
export const KEY_IDS = [
  'C',
  'G',
  'F',
  'Am',
  'Em',
  'Dm',
  'D',
  'Bb',
  'A',
  'Bm',
  'Gm',
  'Cm',
  'E',
  'Eb',
  'Ab',
  'F#m',
  'Fm',
  'C#m',
  'B',
  'Db',
  'F#',
  'G#m',
  'Bbm',
  'Ebm',
] as const

/** The core set of a key: what the key map measures and what "Ring One" asks for (docs/03 §3). */
export function coreSkills(key: string): { concept: string; label: string }[] {
  return key.endsWith('m')
    ? [
        { concept: 'scale.naturalMinor', label: 'The natural minor scale' },
        { concept: 'diatonic.triads', label: 'The chords of the key' },
        { concept: 'progression.i-♭VI-♭III-♭VII', label: 'The epic minor loop' },
      ]
    : [
        { concept: 'scale.major', label: 'The major scale' },
        { concept: 'diatonic.triads', label: 'The chords of the key' },
        { concept: 'progression.I-V-vi-IV', label: 'I–V–vi–IV' },
      ]
}

/**
 * What a key is on the Key Map (docs/04 §6): fogged until something is played in it, seen with a first Bronze skill,
 * and claimed, fortified and crowned as its core set reaches Silver, Gold and Platinum.
 */
export type Territory = 'fogged' | 'seen' | 'claimed' | 'fortified' | 'crowned'

export const TERRITORIES: Territory[] = ['fogged', 'seen', 'claimed', 'fortified', 'crowned']

const CORE_TIER: Partial<Record<Territory, Tier>> = {
  claimed: 'silver',
  fortified: 'gold',
  crowned: 'platinum',
}

export function keyTerritory(key: string, skills: Record<string, SkillProgress | undefined>): Territory {
  const core = coreSkills(key).map((c) => tierRank(skills[`${c.concept}@${key}`]?.tier))
  const lowest = Math.min(...core)
  for (const state of ['crowned', 'fortified', 'claimed'] as const) {
    if (lowest >= tierRank(CORE_TIER[state])) return state
  }
  const suffix = `@${key}`
  const seen = Object.entries(skills).some(([id, s]) => id.endsWith(suffix) && tierRank(s?.tier) >= 1)
  return seen ? 'seen' : 'fogged'
}

/** How many keys are at this state or beyond. */
export function territoryCount(
  skills: Record<string, SkillProgress | undefined>,
  atLeast: Territory = 'claimed',
): number {
  const min = TERRITORIES.indexOf(atLeast)
  return KEY_IDS.filter((k) => TERRITORIES.indexOf(keyTerritory(k, skills)) >= min).length
}

/**
 * The key to suggest next: the one already seen that is closest to claimed, else the first open key still in the fog.
 * `isOpen` says whether the key's ring of the course is open.
 */
export function nextKeyToClaim(
  skills: Record<string, SkillProgress | undefined>,
  isOpen: (key: string) => boolean = () => true,
): string | undefined {
  const open = KEY_IDS.filter((k) => isOpen(k))
  const progress = (k: string) =>
    coreSkills(k).reduce((n, c) => n + tierRank(skills[`${c.concept}@${k}`]?.tier), 0)
  const seen = open
    .filter((k) => keyTerritory(k, skills) === 'seen')
    .sort((a, b) => progress(b) - progress(a))
  return seen[0] ?? open.find((k) => keyTerritory(k, skills) === 'fogged')
}
