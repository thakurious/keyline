/**
 * Unlock rules (docs/03 §9.4): small predicates over the player's progress. Every lock can say, in words,
 * what is still needed.
 */

export type Tier = 'bronze' | 'silver' | 'gold' | 'platinum'
const TIER_ORDER: Tier[] = ['bronze', 'silver', 'gold', 'platinum']

export type Rule =
  | { all: Rule[] }
  | { any: Rule[] }
  | { mission: string; stars?: 1 | 2 | 3 }
  /** A concept at a tier in N keys. `skill` is a concept id (prefix of skill ids). */
  | { skill: string; tier: Tier; keys?: number }
  | { chapter: number }
  | { ring: number }
  | { minKeys: number }
  | { setup: 'calibrated' | 'timing' }

/** What rules can ask about the player. */
export interface ProgressView {
  missionStars: (id: string) => number
  /** Tier of one exact skill id, if any. */
  skillTier: (skillId: string) => Tier | undefined
  /** The fastest tempo (BPM) at which one exact skill id has been played clean and on the beat. */
  skillTempo?: (skillId: string) => number | undefined
  /** All skill ids the player has any evidence for. */
  skillIds: () => string[]
  chapterKnown: (n: number) => boolean
  ringOpen: (n: number) => boolean
  keyCount: number | undefined
  calibrated: boolean
  timingChecked: boolean
  missionTitle?: (id: string) => string | undefined
  /** A concept's name in words, for "Needs the major scale at bronze in 3 keys". */
  conceptLabel?: (concept: string) => string | undefined
}

export function tierAtLeast(tier: Tier | undefined, wanted: Tier): boolean {
  return tier !== undefined && TIER_ORDER.indexOf(tier) >= TIER_ORDER.indexOf(wanted)
}

function skillKeys(view: ProgressView, concept: string, tier: Tier): number {
  return view
    .skillIds()
    .filter((id) => (id === concept || id.startsWith(`${concept}@`)) && tierAtLeast(view.skillTier(id), tier))
    .length
}

export function evaluate(rule: Rule, view: ProgressView): boolean {
  if ('all' in rule) return rule.all.every((r) => evaluate(r, view))
  if ('any' in rule) return rule.any.some((r) => evaluate(r, view))
  if ('mission' in rule) return view.missionStars(rule.mission) >= (rule.stars ?? 1)
  if ('skill' in rule) return skillKeys(view, rule.skill, rule.tier) >= (rule.keys ?? 1)
  if ('chapter' in rule) return view.chapterKnown(rule.chapter)
  if ('ring' in rule) return view.ringOpen(rule.ring)
  if ('minKeys' in rule) return view.keyCount === undefined || view.keyCount >= rule.minKeys
  return rule.setup === 'calibrated' ? view.calibrated : view.timingChecked
}

/** The first unmet requirement, in plain words; undefined when the rule is met. */
export function whatIsMissing(rule: Rule, view: ProgressView): string | undefined {
  if (evaluate(rule, view)) return undefined
  if ('all' in rule) {
    const unmet = rule.all.filter((r) => !evaluate(r, view))
    const missions = unmet.filter((r): r is { mission: string; stars?: 1 | 2 | 3 } => 'mission' in r)
    // Several missions still to do (a Cue wants the rest of its Act): say how many, not just the next one.
    if (missions.length > 1 && missions.length === unmet.length) {
      const next = missions[0] as { mission: string }
      const title = view.missionTitle?.(next.mission)
      return `Needs the other ${missions.length} missions in this section first. Next: ${next.mission}${title ? `, ${title}` : ''}`
    }
    for (const r of rule.all) {
      const missing = whatIsMissing(r, view)
      if (missing) return missing
    }
    return undefined
  }
  if ('any' in rule) return whatIsMissing(rule.any[0] as Rule, view)
  if ('mission' in rule) {
    const title = view.missionTitle?.(rule.mission)
    const stars = rule.stars && rule.stars > 1 ? ` with ${rule.stars} stars` : ''
    return `Unlocks after ${rule.mission}${title ? ` (${title})` : ''}${stars}`
  }
  if ('skill' in rule) {
    const keys = rule.keys ?? 1
    const name = (view.conceptLabel?.(rule.skill) ?? rule.skill).replace(/^The /, 'the ')
    return `Needs ${name} at ${rule.tier} in ${keys} ${keys === 1 ? 'key' : 'keys'}`
  }
  if ('chapter' in rule) return `Read Crash Course chapter ${rule.chapter} first`
  if ('ring' in rule) return 'These keys open after the next Cue'
  if ('minKeys' in rule) return `Needs ${rule.minKeys}+ keys`
  return rule.setup === 'calibrated' ? 'Measure your keyboard first' : 'Check your timing first'
}
