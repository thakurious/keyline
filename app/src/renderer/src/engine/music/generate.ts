import type { FilmNote } from '@shared/progress'
import { fitToInstrument } from '../film'
import { rng } from '../random'
import { issues, repairParallels } from './critic'
import { effortOf } from './effort'
import { FIGURES } from './figures'
import { sectionHarmony } from './harmony'
import { writeTune } from './melody'
import type { Motif } from './motif'
import { type Brief, plan } from './plan'
import { repair } from './playability'
import type { ChordEvent, Part, Piece, Section } from './score'
import { snap } from './time'

const BEATS = 4
const clampV = (v: number) => Math.max(30, Math.min(120, Math.round(v)))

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
  let lastStep: number | undefined
  let at = 0
  for (const [s, section] of p.sections.entries()) {
    const tonic = (brief.tonic + (section.lift ?? 0)) % 12
    const events = sectionHarmony(rand, brief.pack, p.scale, section, tonic)
    for (const e of events) chords.push({ ...e, start: e.start + at })
    sections.push({
      kind: section.kind,
      bar: at / BEATS,
      bars: section.bars,
      tonic,
      scale: p.scale,
      energy: section.energy,
    })

    const written = writeTune({
      motif,
      chords: events,
      tonic,
      scale: p.scale,
      kind: section.kind,
      cadence: section.cadence,
      rand,
      profile: brief.pack.melody,
      bars: section.bars,
      from: lastStep,
    })
    const tune = written.notes
    lastStep = written.last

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
          level: template.level,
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
  // A swung style pushes every off-beat eighth late. The note keeps its end, so it is shorter and never runs into the next.
  const swing = brief.pack.swing
  if (swing)
    for (const part of piece.parts)
      part.notes = part.notes.map((n) =>
        Math.abs(n.start - Math.floor(n.start) - 0.5) < 1e-6
          ? { ...n, start: snap(n.start + swing), dur: Math.max(0.1, n.dur - swing) }
          : n,
      )
  repairParallels(piece)
  const repairs: string[] = []
  for (const part of piece.parts) {
    const fitted = part.role === 'melody' ? fitToInstrument(part.notes, part.instrument) : part.notes
    // The last safeguard: whatever the writing above did, nothing leaves here that its instrument cannot play.
    const playable = repair(fitted, part.instrument, piece.tempo)
    repairs.push(...playable.changes.map((c) => `${part.id}: ${c}`))
    part.notes = playable.notes
    // Every part but a copy of the tune can be played by the player, one part at a time.
    part.playable = part.id !== 'double' && playable.notes.length > 0
    part.effort = effortOf(playable.notes, piece.tempo).level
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
