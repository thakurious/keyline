import type { HarmonyFamily, SectionPlan, StylePack } from '@/content/styles/types'
import { pick } from '../random'
import type { ChordEvent } from './score'
import { bassPc, type Chord, parse, type ScaleName } from './theory'

const FAMILY_OF: Record<ScaleName, HarmonyFamily> = {
  major: 'major',
  lydian: 'lydian',
  dorian: 'dorian',
  aeolian: 'minor',
  mixolydian: 'major',
  phrygian: 'minor',
  locrian: 'minor',
  harmonicMinor: 'minor',
  melodicMinor: 'minor',
}

export const familyOf = (scale: ScaleName): HarmonyFamily => FAMILY_OF[scale]

const BEATS = 4

/** The numerals of an eight-bar section: two loops from the style, the second leading into the cadence the section asks for. */
function numerals(rand: () => number, pack: StylePack, family: HarmonyFamily, s: SectionPlan): string[] {
  const pool = pack.progressions[family]
  const first = pick(rand, s.kind === 'development' ? pool.contrast : pool.statement)
  let second = pick(rand, s.kind === 'development' ? pool.contrast : pool.statement)
  for (let tries = 0; second === first && tries < 6; tries++) second = pick(rand, pool.statement)
  // A four-bar section is one loop with the cadence in its last two bars.
  if (s.bars === 4) {
    const short: string[] = [...first]
    const close = pick(rand, pack.cadences[family][s.cadence])
    short[2] = close[0] as string
    short[3] = close[1] as string
    return short
  }
  const out: string[] = [...first, ...second]
  const home = family === 'minor' || family === 'dorian' ? 'i' : 'I'
  // The answer begins at home, so the second phrase restates the tune from a settled place.
  if (s.kind !== 'development') out[4] = home
  const ending = pick(rand, pack.cadences[family][s.cadence])
  out[6] = ending[0] as string
  out[7] = ending[1] as string
  return out
}

/** Gives a plain chord its richer version now and then. The chord that closes a section stays plain, so it rests. */
function colour(
  rand: () => number,
  pack: StylePack,
  family: HarmonyFamily,
  ns: string[],
  energy: number,
  close: boolean,
): string[] {
  return ns.map((n, i) => {
    if (close && i === ns.length - 1) return n
    for (const [variant, chance] of pack.colour[family][n] ?? [])
      if (rand() < chance * (0.6 + 0.8 * energy)) return variant
    return n
  })
}

/** A chord whose bass note steps from the one before is smoother than one that leaps: put the third in the bass when that helps. */
function smoothBass(rand: () => number, chords: Chord[]): Chord[] {
  const out = [...chords]
  for (let i = 1; i < out.length - 1; i++) {
    const [prev, c] = [out[i - 1] as Chord, out[i] as Chord]
    if (c.triad === 'dim' || c.triad === 'aug' || c.inversion || prev.inversion) continue
    const leap = (a: number, b: number) => Math.min((a - b + 12) % 12, (b - a + 12) % 12)
    const plain = leap(bassPc(prev), c.root)
    const third = (c.root + (c.triad === 'min' ? 3 : c.triad === 'maj' ? 4 : c.triad === 'sus4' ? 5 : 2)) % 12
    if ((plain === 0 || plain > 5) && leap(bassPc(prev), third) < plain && rand() < 0.5)
      out[i] = { ...c, inversion: 3 }
  }
  return out
}

/**
 * The harmony of one section, as chords with lengths. Mostly a chord a bar, with colour chords (sevenths, added notes), the
 * odd inversion for a smoother bass, and, before a cadence that comes home on the dominant, a suspension that resolves.
 */
export function sectionHarmony(
  rand: () => number,
  pack: StylePack,
  scale: ScaleName,
  s: SectionPlan,
  tonic: number,
): ChordEvent[] {
  const family = familyOf(scale)
  const plain = numerals(rand, pack, family, s)
  const chosen = colour(rand, pack, family, plain, s.energy, s.cadence === 'close')
  const chords = smoothBass(rand, chosen.map(parse))
  const events: ChordEvent[] = []
  for (const [bar, chord] of chords.entries()) {
    const at = bar * BEATS
    const dominant = chord.root === 7 || (chord.root === 10 && family !== 'major')
    if (bar === s.bars - 2 && dominant && chord.triad === 'maj' && rand() < 0.5) {
      const sus = parse(`${chord.root === 7 ? 'V' : 'bVII'}sus4`)
      events.push({ chord: sus, tonic, start: at, dur: 2 }, { chord, tonic, start: at + 2, dur: 2 })
    } else events.push({ chord, tonic, start: at, dur: BEATS })
  }
  return events
}
