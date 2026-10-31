import type { CreateBrief, Exercise } from '../exercise'
import { spellIn } from '../generators/passage'
import { parseKey } from '../theory/key'
import { mod12 } from '../theory/note'
import { emptyResult, type Feedback, type Grader, type Played, type TargetResult } from './types'

/** A note the player made up, in beats from the start of the backing. */
export interface CreatedNote {
  midi: number
  start: number
  dur?: number
  inKey: boolean
}

/** What a Create exercise found, for the score and the teacher's comments. */
export interface CreateReport {
  /** Notes inside the key or scale. */
  inKey: number
  /** Names of the notes played outside it, each once. */
  outOfKey: string[]
  /** Bars, counted from 1, with nothing played in them. */
  emptyBars: number[]
  /** Chord changes where the first note played was checked: how many landed on a chord note, and where not. */
  landings: { ok: number; total: number; off: string[] }
  /** Question and answer: the question stayed open (didn't end on home), the answer came home. */
  questionOpen?: boolean
  answerHome?: boolean
  /** A theme ended on its home note. */
  endedHome?: boolean
}

/** Notes this close before a chord change still count as landing on it (players often anticipate slightly). */
const EARLY = 0.25

/**
 * Checks a made-up line against its brief (docs/03 §8): every note in the key, a chord note at each change of chord
 * (when something is played there), no empty bars, and for question and answer, an open question and an answer that
 * comes home. Returns, per bar, how many of these the line missed.
 */
export function assessCreation(
  brief: CreateBrief,
  notes: CreatedNote[],
  beatsPerBar: number,
  keyId?: string,
): { report: CreateReport; missesPerBar: number[] } {
  const key = keyId ? parseKey(keyId) : undefined
  const missesPerBar = Array.from({ length: brief.bars }, () => 0)
  const barOf = (beat: number) => Math.min(brief.bars - 1, Math.max(0, Math.floor(beat / beatsPerBar + 1e-6)))
  const sorted = [...notes].sort((a, b) => a.start - b.start)
  const good = sorted.filter((n) => n.inKey)

  const emptyBars: number[] = []
  for (let b = 0; b < brief.bars; b++) {
    if (!sorted.some((n) => barOf(n.start) === b)) {
      emptyBars.push(b + 1)
      missesPerBar[b] = (missesPerBar[b] ?? 0) + 1
    }
  }

  const landings = { ok: 0, total: 0, off: [] as string[] }
  for (const chord of brief.chords) {
    const first = good.find((n) => n.start >= chord.start - EARLY && n.start < chord.start + 1)
    if (!first) continue
    landings.total++
    if (chord.tones.includes(mod12(first.midi))) landings.ok++
    else {
      landings.off.push(chord.symbol)
      const b = barOf(chord.start)
      missesPerBar[b] = (missesPerBar[b] ?? 0) + 1
    }
  }

  const report: CreateReport = {
    inKey: good.length,
    outOfKey: [...new Set(sorted.filter((n) => !n.inKey).map((n) => spellIn(n.midi, key)))],
    emptyBars,
    landings,
  }
  const last = (from: number, to: number) =>
    good.filter((n) => n.start >= from * beatsPerBar - EARLY && n.start < to * beatsPerBar - EARLY).at(-1)
  if (brief.brief === 'questionAnswer') {
    const half = Math.ceil(brief.bars / 2)
    const q = last(0, half)
    const a = last(half, brief.bars)
    report.questionOpen = q !== undefined && mod12(q.midi) !== brief.tonic
    report.answerHome = a !== undefined && mod12(a.midi) === brief.tonic
    if (!report.questionOpen) missesPerBar[half - 1] = (missesPerBar[half - 1] ?? 0) + 1
    if (!report.answerHome) missesPerBar[brief.bars - 1] = (missesPerBar[brief.bars - 1] ?? 0) + 1
  }
  if (brief.brief === 'theme') {
    const end = last(0, brief.bars)
    report.endedHome = end !== undefined && mod12(end.midi) === brief.tonic
    if (!report.endedHome) missesPerBar[brief.bars - 1] = (missesPerBar[brief.bars - 1] ?? 0) + 1
  }
  return { report, missesPerBar }
}

/**
 * Create mode: the backing plays on the clock and the player makes up a line over it. Nothing is wrong except notes
 * outside the key; the rest of the brief is checked when the backing ends.
 */
export class CreateGrader implements Grader {
  readonly results: TargetResult[]
  readonly notes: CreatedNote[] = []
  report?: CreateReport
  current = 0
  finished = false
  private readonly beatMs: number
  private readonly end: number
  private readonly brief: CreateBrief

  constructor(
    readonly exercise: Exercise,
    private readonly options: { startTime: number; inputOffsetMs?: number },
  ) {
    if (!exercise.create) throw new Error('Not a Create exercise')
    this.brief = exercise.create
    this.beatMs = 60000 / exercise.tempo
    this.end = this.brief.bars * exercise.beatsPerBar
    this.results = Array.from({ length: this.brief.bars }, () => emptyResult())
  }

  private beatAt(time: number): number {
    return (time - (this.options.inputOffsetMs ?? 0) - this.options.startTime) / this.beatMs
  }

  private barOf(beat: number): number {
    return Math.min(this.brief.bars - 1, Math.max(0, Math.floor(beat / this.exercise.beatsPerBar)))
  }

  noteOn(played: Played): Feedback[] {
    if (this.finished) return []
    const beat = this.beatAt(played.time)
    if (beat < -EARLY || beat >= this.end) return []
    const inKey = this.brief.scale.includes(mod12(played.note))
    this.notes.push({ midi: played.note, start: Math.max(0, beat), inKey })
    const result = this.results[this.barOf(beat)] as TargetResult
    if (!inKey) {
      result.wrongNotes++
      result.firstTry = false
      return [{ kind: 'wrong', target: this.barOf(beat), note: played.note }]
    }
    result.hits++
    return [{ kind: 'correct', target: this.barOf(beat), note: played.note, grade: 'good' }]
  }

  noteOff(played: Played): Feedback[] {
    const open = [...this.notes].reverse().find((n) => n.midi === played.note && n.dur === undefined)
    if (open) open.dur = Math.max(0.1, this.beatAt(played.time) - open.start)
    return []
  }

  /** Moves the bar along with the clock, and checks the line once the backing has finished. */
  tick(now: number): Feedback[] {
    const beat = this.beatAt(now)
    this.current = this.barOf(beat)
    if (this.finished || beat < this.end + 0.25) return []
    this.finished = true
    for (const n of this.notes) n.dur ??= Math.max(0.1, this.end - n.start)
    const { report, missesPerBar } = assessCreation(
      this.brief,
      this.notes,
      this.exercise.beatsPerBar,
      this.exercise.keyId,
    )
    this.report = report
    missesPerBar.forEach((m, b) => {
      const r = this.results[b]
      if (r && m) {
        r.missed += m
        r.firstTry = false
      }
    })
    return [{ kind: 'finished' }]
  }
}
