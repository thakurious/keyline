import { useEffect, useRef, useState } from 'react'
import { audio } from '@/audio/engine'
import type { Grade } from '@/components/music/Judgement'
import type { Exercise } from '@/engine/exercise'
import { CreateGrader } from '@/engine/grader/create'
import { type ExerciseScore, scoreExercise } from '@/engine/grader/score'
import { TempoGrader } from '@/engine/grader/tempo'
import type { Feedback, TargetResult } from '@/engine/grader/types'
import { WaitGrader } from '@/engine/grader/wait'
import type { Take, TakeEvent } from '@/engine/take'
import { onMidi } from '@/midi/service'
import { useDevice } from '@/stores/device'
import { TIMING_WINDOW_MS, useSettings } from '@/stores/settings'

export type PlayMode = 'wait' | 'tempo'

export interface Judged {
  grade: Grade
  detail?: string
  /** Changes every time, so the same word twice still re-animates. */
  id: number
}

let judgeId = 0

function judge(feedback: Feedback[]): Judged | undefined {
  for (const f of [...feedback].reverse()) {
    if (f.kind === 'wrong')
      return { grade: 'wrong', detail: 'That key isn’t part of this step', id: ++judgeId }
    if (f.kind === 'missed') return { grade: 'miss', id: ++judgeId }
    if (f.kind === 'velocity')
      return { grade: f.want === 'softer' ? 'hard' : 'soft', detail: `velocity ${f.velocity}`, id: ++judgeId }
    if (f.kind === 'detached')
      return { grade: 'late', detail: 'Hold each note until the next one sounds', id: ++judgeId }
    if (f.kind === 'correct') {
      const detail =
        f.offsetMs === undefined ? undefined : `${f.offsetMs > 0 ? '+' : ''}${Math.round(f.offsetMs)} ms`
      return { grade: f.grade, detail, id: ++judgeId }
    }
  }
  return undefined
}

export interface PlayerState {
  /** Playhead in beats; negative during a count-in. */
  at: number
  current: number
  last?: Judged
  finished: boolean
  wrongNotes: number
  /** Beats left in the count-in (tempo mode), or 0. */
  countIn: number
  results: TargetResult[]
}

interface BackingNote {
  midi: number
  /** Seconds from now. */
  start: number
  dur: number
  velocity: number
  instrument?: string
}

/** Sounds backing notes: on the player's own instrument, or, where a note names one, on that instrument. */
function playBacking(notes: BackingNote[]): void {
  const own = notes.filter((n) => !n.instrument)
  if (own.length) audio.playPassage(own)
  const by = new Map<string, BackingNote[]>()
  for (const n of notes) if (n.instrument) by.set(n.instrument, [...(by.get(n.instrument) ?? []), n])
  if (by.size)
    void audio.playSounds(
      [...by].map(([instrument, list]) => ({
        instrument,
        notes: list.map((n) => ({ midi: n.midi, start: n.start, dur: n.dur, velocity: n.velocity })),
      })),
      { keep: true, at: audio.currentTime + 0.02 },
    )
}

interface Options {
  exercise?: Exercise
  mode: PlayMode
  tempo: number
  /** Bump to restart the same exercise. */
  run: number
  /** Set false to silence the exercise's accompaniment (earlier passes, other parts, a chord bed). */
  accompany?: boolean
  /** Called once the exercise is over, with the grading and everything the player actually played. */
  onFinish: (score: ExerciseScore, results: TargetResult[], take: Take) => void
}

/**
 * Runs one exercise: a frame clock for the lane, the right grader for the mode, MIDI routed into it, and a
 * callback once it is finished.
 */
export function usePlayer({ exercise, mode, tempo, run, accompany, onFinish }: Options): PlayerState {
  const grader = useRef<WaitGrader | TempoGrader | CreateGrader | undefined>(undefined)
  const finishedRef = useRef(false)
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish

  const [at, setAt] = useState(0)
  const [current, setCurrent] = useState(0)
  const [last, setLast] = useState<Judged>()
  const [finished, setFinished] = useState(false)
  const [wrongNotes, setWrongNotes] = useState(0)
  const [countIn, setCountIn] = useState(0)
  const [results, setResults] = useState<TargetResult[]>([])

  // biome-ignore lint/correctness/useExhaustiveDependencies: `run` is a restart counter; changing it re-runs the exercise
  useEffect(() => {
    if (!exercise) return
    // In tempo mode the timing is always graded, whatever the exercise: it is what gold and the tempo trials ask for.
    const ex: Exercise = {
      ...exercise,
      tempo,
      strictness: mode === 'tempo' ? { ...exercise.strictness, timing: true } : exercise.strictness,
    }
    const beatMs = 60000 / tempo
    const settings = useSettings.getState()
    const windowMs = TIMING_WINDOW_MS[settings.timingWindow]
    const octaveOffset = 12 * (useDevice.getState().octaveShift - ex.octaveHint)
    const endBeat = Math.max(...ex.targets.map((t) => t.start + t.dur))
    const cancels: (() => void)[] = []
    let raf = 0
    // The take: every key and pedal event of this attempt, kept for export as a MIDI file.
    const events: TakeEvent[] = []
    let zero: number | undefined
    // Whatever comes with an accompaniment (a Cue's earlier passes, a chord bed, a Create backing) is heard.
    const backing = accompany === false ? [] : (ex.accompaniment ?? [])
    const beatSec = beatMs / 1000
    // In wait mode the backing follows the player: striking a step plays the backing up to the next step.
    const accompanyStep = (k: number) => {
      const from = ex.targets[k]?.start ?? 0
      const to = ex.targets[k + 1]?.start ?? Number.POSITIVE_INFINITY
      const notes = backing.filter((b) => b.start >= from - 1e-6 && b.start < to - 1e-6)
      if (notes.length)
        playBacking(
          notes.map((b) => ({
            midi: b.midi,
            start: (b.start - from) * beatSec,
            dur: b.dur * beatSec * 0.95,
            velocity: b.velocity ?? 58,
            instrument: b.instrument,
          })),
        )
    }

    // Parts written for other instruments (a generated film's backing) are loaded before the first note.
    audio.preload([...new Set(backing.map((b) => b.instrument).filter((i): i is string => Boolean(i)))])
    finishedRef.current = false
    setCurrent(0)
    setLast(undefined)
    setFinished(false)
    setWrongNotes(0)
    setResults([])

    const finish = (g: WaitGrader | TempoGrader | CreateGrader) => {
      if (finishedRef.current) return
      finishedRef.current = true
      setFinished(true)
      setResults([...g.results])
      const score = scoreExercise(ex, g.results, windowMs)
      if (g instanceof CreateGrader) score.create = g.report
      onFinishRef.current(score, g.results, {
        events: [...events],
        zero,
        end: performance.now(),
      })
    }

    if (mode === 'wait') {
      const g = new WaitGrader(ex, { octaveOffset })
      grader.current = g
      // Start two beats above the line, then fall at a little over the tempo and stop at each step. If the player
      // gets ahead (plays a step before it reaches the line), catch up quickly so the lane never lags behind them.
      let pos = (ex.targets[0]?.start ?? 0) - 2
      let prev = performance.now()
      setCountIn(0)
      const loop = (now: number) => {
        const dt = now - prev
        prev = now
        const goal = g.finished ? endBeat : (ex.targets[g.current]?.start ?? endBeat)
        const cruise = (dt / beatMs) * 1.5
        const catchUp = ((goal - pos) * dt) / 120
        if (pos < goal) pos = Math.min(goal, pos + Math.max(cruise, catchUp))
        setAt(pos)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    } else {
      const countBeats = ex.beatsPerBar
      const ctxStart = audio.currentTime + 0.4
      const totalBeats = countBeats + Math.ceil(endBeat)
      for (let i = 0; i < totalBeats; i++) {
        cancels.push(audio.click(ctxStart + i * beatSec, i % ex.beatsPerBar === 0))
      }
      // The backing is scheduled on the same clock as the clicks.
      if (backing.length) {
        const lead = ctxStart + countBeats * beatSec - (audio.currentTime + 0.05)
        playBacking(
          backing.map((b) => ({
            midi: b.midi,
            start: lead + b.start * beatSec,
            dur: b.dur * beatSec * 0.95,
            velocity: b.velocity ?? 58,
            instrument: b.instrument,
          })),
        )
      }
      // Beat 0 is when the first note should be heard; the grader adds the player's own measured delay.
      const startTime = audio.toPerformanceTime(ctxStart + countBeats * beatSec) + audio.outputLatencyMs()
      // In the take, beat 1 is where the player's own measured delay puts it, so what they played lines up.
      zero = startTime + (settings.inputOffsetMs ?? 0)
      const g = ex.create
        ? new CreateGrader(ex, { startTime, inputOffsetMs: settings.inputOffsetMs ?? 0 })
        : new TempoGrader(ex, {
            startTime,
            windowMs,
            inputOffsetMs: settings.inputOffsetMs ?? 0,
            octaveOffset,
          })
      grader.current = g
      const loop = (now: number) => {
        const pos = (now - startTime) / beatMs
        setAt(pos)
        setCountIn(pos < 0 ? Math.ceil(-pos) : 0)
        const fb = g.tick(now)
        // A Create exercise follows the bar on the clock, so the chord above the lane is always the one sounding.
        if (g instanceof CreateGrader) setCurrent(g.current)
        if (fb.length) {
          const j = judge(fb)
          if (j) setLast(j)
          setCurrent(g.current)
        }
        if (g.finished && pos > endBeat) finish(g)
        else raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    }

    let lastShift = useDevice.getState().octaveShift
    // Keyboard input goes straight to this exercise's grader.
    const stop = onMidi((e) => {
      const g = grader.current
      if (!g || finishedRef.current || e.type === 'modwheel') return
      events.push(e.type === 'sustain' ? { type: 'sustain', on: e.on, time: e.time } : { ...e })
      if (e.type === 'sustain') return
      const played = { note: e.note, velocity: e.velocity, time: e.time }
      // The shift was just inferred from this very note, so read it now rather than when the exercise began.
      const shift = useDevice.getState().octaveShift
      if (!(g instanceof CreateGrader)) g.octaveOffset = 12 * (shift - ex.octaveHint)
      // A key played only to show Keyline the new octave (it moved the shift, and isn't in this step) isn't graded.
      const shiftChanged = shift !== lastShift
      lastShift = shift
      if (e.type === 'noteon' && shiftChanged && g instanceof WaitGrader && !g.inCurrentStep(e.note)) return
      const before = g.current
      const fb = e.type === 'noteon' ? g.noteOn(played) : g.noteOff(played)
      if (backing.length && g instanceof WaitGrader) for (let k = before; k < g.current; k++) accompanyStep(k)
      const j = judge(fb)
      if (j) setLast(j)
      if (fb.some((f) => f.kind === 'wrong')) setWrongNotes((n) => n + 1)
      setCurrent(g.current)
      setResults([...g.results])
      if (g instanceof WaitGrader && g.finished) finish(g)
    })

    return () => {
      cancelAnimationFrame(raf)
      stop()
      for (const c of cancels) c()
      // Backing notes already scheduled would otherwise carry on into the next exercise.
      if (backing.length) {
        audio.allNotesOff()
        audio.stopSounds()
      }
    }
  }, [exercise, mode, tempo, run, accompany])

  return { at, current, last, finished, wrongNotes, countIn, results }
}
