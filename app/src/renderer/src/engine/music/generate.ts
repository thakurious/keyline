import type { FilmNote } from '@shared/progress'
import type { HarmonyFamily, SectionPlan } from '@/content/styles/types'
import { type Motif, composeSection as v1Section } from '../compose/melody'
import { fitToInstrument } from '../film'
import { pick, rng } from '../random'
import { issues, repairParallels } from './critic'
import { FIGURES } from './figures'
import { type Brief, plan } from './plan'
import { repair } from './playability'
import type { ChordEvent, Part, Piece, Section } from './score'
import { type Chord, parse, type ScaleName } from './theory'

const BEATS = 4
const clampV = (v: number) => Math.max(30, Math.min(120, Math.round(v)))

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

/** Eight bars of chords: two loops from the style, the second leading into the cadence the section asks for. */
function sectionChords(rand: () => number, brief: Brief, scale: ScaleName, s: SectionPlan): Chord[] {
  const family = FAMILY_OF[scale]
  const pool = brief.pack.progressions[family]
  const first = pick(rand, s.kind === 'development' ? pool.contrast : pool.statement)
  let second = pick(rand, s.kind === 'development' ? pool.contrast : pool.statement)
  for (let tries = 0; second === first && tries < 6; tries++) second = pick(rand, pool.statement)
  const numerals: string[] = [...first, ...second]
  const home = family === 'minor' || family === 'dorian' ? 'i' : 'I'
  // The answer begins at home, so the second phrase restates the tune from a settled place.
  if (s.kind !== 'development') numerals[4] = home
  const ending = pick(rand, brief.pack.cadences[family][s.cadence])
  numerals[6] = ending[0] as string
  numerals[7] = ending[1] as string
  return numerals.map(parse)
}

/** What the melody writer from the first composer understands: triads, with the old field names. */
const asTriad = (c: Chord) => ({
  root: c.root,
  quality: (c.triad === 'min' ? 'min' : c.triad === 'dim' ? 'dim' : 'maj') as 'min' | 'dim' | 'maj',
  numeral: c.numeral,
})

export interface Generated {
  piece: Piece
  /** What the playability pass had to change. */
  repairs: string[]
}

/** Writes one piece: plan, harmony, tune, then the parts that play under it, checked against what each instrument can play. */
export function composePiece(brief: Brief, motif: Motif): Generated {
  const rand = rng(brief.seed * 31 + brief.index * 977 + brief.attempt * 7919 + 13)
  const p = plan(brief)
  const parts = new Map<string, Part>()
  const chords: ChordEvent[] = []
  const sections: Section[] = []
  let lastNote: number | undefined
  let at = 0
  for (const [s, section] of p.sections.entries()) {
    const tonic = (brief.tonic + (section.lift ?? 0)) % 12
    const barChords = sectionChords(rand, brief, p.scale, section)
    const events: ChordEvent[] = barChords.map((chord, bar) => ({
      chord,
      tonic,
      start: bar * BEATS,
      dur: BEATS,
    }))
    for (const e of events) chords.push({ ...e, start: e.start + at })
    sections.push({
      kind: section.kind,
      bar: at / BEATS,
      bars: section.bars,
      tonic,
      scale: p.scale,
      energy: section.energy,
    })

    let tune = v1Section(
      motif,
      barChords.map(asTriad),
      tonic,
      p.scale as never,
      section.kind as never,
      section.cadence,
    )
    // Meet the last note of the section before: a new section starts within a sixth of where the old one ended.
    const first = tune[0]
    if (lastNote !== undefined && first && Math.abs(first.midi - lastNote) > 9) {
      const octave = Math.round((lastNote - first.midi) / 12) * 12
      tune = tune.map((n) => ({ ...n, midi: n.midi + octave }))
    }
    lastNote = tune.at(-1)?.midi

    for (const template of p.parts[s] ?? []) {
      let notes: FilmNote[]
      if (template.figure === 'melody') notes = tune
      else if (template.figure === 'melody-double')
        notes = tune.map((n) => ({
          ...n,
          midi: n.midi + (template.transpose ?? 0),
          velocity: n.velocity * 0.8,
        }))
      else
        notes = (FIGURES[template.figure] as NonNullable<(typeof FIGURES)[string]>)({
          chords: events,
          bars: section.bars,
          beatsPerBar: BEATS,
          energy: section.energy,
          template,
          scene: brief.scene,
          last: s === p.sections.length - 1,
        })
      const isTune = template.role === 'melody'
      let part = parts.get(template.id)
      if (!part) {
        part = {
          id: template.id,
          label: template.label,
          instrument: template.instrument,
          role: template.role,
          notes: [],
        }
        parts.set(template.id, part)
      }
      const end = section.bars * BEATS
      for (const n of notes)
        part.notes.push({
          ...n,
          start: n.start + at,
          dur: Math.min(n.dur, end - n.start),
          velocity: isTune ? clampV(n.velocity * (0.92 + 0.16 * section.energy)) : n.velocity,
        })
    }
    at += section.bars * BEATS
  }

  const piece: Piece = {
    tempo: p.tempo,
    beatsPerBar: BEATS,
    tonic: brief.tonic,
    scale: p.scale,
    bars: at / BEATS,
    sections,
    chords,
    parts: [...parts.values()],
  }
  repairParallels(piece)
  const repairs: string[] = []
  for (const part of piece.parts) {
    const fitted = part.role === 'melody' ? fitToInstrument(part.notes, part.instrument) : part.notes
    // The last safeguard: whatever the writing above did, nothing leaves here that its instrument cannot play.
    const playable = repair(fitted, part.instrument, piece.tempo)
    repairs.push(...playable.changes.map((c) => `${part.id}: ${c}`))
    part.notes = playable.notes
    if (part.id === 'theme') part.playable = true
  }
  return { piece, repairs }
}

/** Writes a piece, and again with the next seed until the critic finds nothing wrong. */
export function composeChecked(brief: Brief, motif: Motif, tries = 24): Generated {
  let g = composePiece(brief, motif)
  for (let attempt = 1; attempt < tries && issues(g.piece).length; attempt++)
    g = composePiece({ ...brief, attempt }, motif)
  return g
}
