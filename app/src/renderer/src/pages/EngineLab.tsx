import { useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { audio } from '@/audio/engine'
import { StarRating } from '@/components/game/rewards'
import { ChordReadout } from '@/components/music/ChordReadout'
import { type Grade, Judgement, judgementText } from '@/components/music/Judgement'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/inputs'
import { LiveRegion } from '@/components/ui/LiveRegion'
import { CONCEPTS, conceptById, keysFor } from '@/engine/concepts'
import type { Exercise } from '@/engine/exercise'
import { generate } from '@/engine/generators'
import { missionStars, reviewRating, scoreExercise } from '@/engine/grader/score'
import type { Feedback } from '@/engine/grader/types'
import { WaitGrader } from '@/engine/grader/wait'
import { keyName, parseKey } from '@/engine/theory/key'
import { cn } from '@/lib/cn'
import { onMidi } from '@/midi/service'
import { useDevice } from '@/stores/device'
import { useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

interface Judged {
  grade: Grade
  detail?: string
}

function judge(fb: Feedback[]): Judged | undefined {
  for (const f of [...fb].reverse()) {
    if (f.kind === 'wrong') return { grade: 'wrong', detail: 'That key isn’t in this step' }
    if (f.kind === 'velocity')
      return { grade: f.want === 'softer' ? 'hard' : 'soft', detail: `velocity ${f.velocity}` }
    if (f.kind === 'detached') return { grade: 'late', detail: 'Hold each note until the next one starts' }
    if (f.kind === 'correct') return { grade: f.grade }
  }
  return undefined
}

/** Developer page: generate any concept in any key and play it through the real wait-mode grader. */
export function EngineLab() {
  const navigate = useNavigate()
  const calibration = useSettings((s) => s.calibration)
  const middleC = useSettings((s) => s.middleC)
  const held = useDevice((s) => s.held)
  const octaveShift = useDevice((s) => s.octaveShift)
  const range = useMemo<[number, number]>(
    () => (calibration ? [calibration.low, calibration.high] : [48, 72]),
    [calibration],
  )

  const [conceptId, setConceptId] = useState('diatonic.triads')
  const concept = conceptById(conceptId) ?? CONCEPTS[0]
  const keys = concept && concept.keying !== 'none' ? keysFor(concept) : []
  const [key, setKey] = useState('C')
  const activeKey = keys.includes(key) ? key : (keys[0] ?? 'C')
  const [seed, setSeed] = useState(1)

  const exercise: Exercise | undefined = useMemo(
    () => (concept ? generate(concept.spec(activeKey), { range, seed }) : undefined),
    [concept, activeKey, seed, range],
  )

  const grader = useRef<WaitGrader | undefined>(undefined)
  const [current, setCurrent] = useState(0)
  const [last, setLast] = useState<Judged>()
  const [finished, setFinished] = useState(false)

  // A fresh grader whenever the exercise changes. The octave buttons are read at that moment, so pressing them
  // mid-exercise doesn't restart it.
  useEffect(() => {
    const offset = 12 * useDevice.getState().octaveShift
    grader.current = exercise ? new WaitGrader(exercise, { octaveOffset: offset }) : undefined
    setCurrent(0)
    setLast(undefined)
    setFinished(false)
  }, [exercise])

  useEffect(
    () =>
      onMidi((e) => {
        const g = grader.current
        if (!g || e.type === 'sustain' || e.type === 'modwheel') return
        const played = { note: e.note, velocity: e.velocity, time: e.time }
        const fb = e.type === 'noteon' ? g.noteOn(played) : g.noteOff(played)
        const j = judge(fb)
        if (j) setLast(j)
        setCurrent(g.current)
        if (g.finished) setFinished(true)
      }),
    [],
  )

  if (!exercise || !concept) return null
  const target = exercise.targets[current]
  const showNotes = !exercise.hidden || finished

  const keyStates: Partial<Record<number, KeyState>> = {}
  if (target && showNotes) {
    for (const n of target.notes)
      keyStates[n.midi] = {
        status: 'target',
        role: n.role,
        label: n.label,
        finger: n.finger as KeyState['finger'],
      }
  }
  for (const n of held) {
    const physical = n - 12 * octaveShift
    const inTarget = target?.notes.some((t) =>
      exercise.strictness.octave === 'exact' ? t.midi === physical : (t.midi - physical) % 12 === 0,
    )
    keyStates[physical] = { ...keyStates[physical], status: inTarget ? 'correct' : 'wrong' }
  }

  const score = finished && grader.current ? scoreExercise(exercise, grader.current.results) : undefined
  const beat = 60 / exercise.tempo
  const hear = () =>
    audio.playPassage(
      exercise.targets.flatMap((t) =>
        t.notes.map((n) => ({ midi: n.midi, start: t.start * beat, dur: t.dur * beat * 0.95 })),
      ),
    )

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        title="Exercise lab"
        intro="Pick any concept and key, then play the generated exercise on your keyboard. This runs the real generators and the wait-mode grader that lessons will use."
      />

      <div className="grid grid-fit-sm items-end gap-4">
        <Select
          label="Concept"
          options={CONCEPTS.map((c) => ({
            value: c.id,
            label: `${c.label}${c.path === 'side' ? ' · side quest' : ''}`,
          }))}
          value={conceptId}
          onChange={setConceptId}
        />
        <Select
          label="Key"
          options={
            keys.length
              ? keys.map((k) => ({ value: k, label: keyName(parseKey(k)) }))
              : [{ value: 'C', label: 'Any key' }]
          }
          value={activeKey}
          onChange={setKey}
        />
        <div className="flex items-center gap-2">
          <Button icon="restart" onClick={() => setSeed(seed + 1)}>
            New exercise
          </Button>
          <Button icon="volume" onClick={hear}>
            Hear it
          </Button>
          <Button
            variant="primary"
            icon="play"
            onClick={() => {
              if (!concept) return
              useSession.getState().start(
                {
                  title: concept.label,
                  subtitle: `Exercise lab · ${keys.length ? keyName(parseKey(activeKey)) : 'any key'}`,
                  mode: 'wait',
                  allowTempo: true,
                  returnTo: '/dev/engine',
                  kind: 'practice',
                  items: [0, 1, 2].map(() => ({ spec: concept.spec(activeKey) })),
                },
                range,
              )
              void navigate({ to: '/play' })
            }}
          >
            Open in play view
          </Button>
        </div>
      </div>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-stage-100 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="text-body-sm font-semibold text-ink-muted">{exercise.title}</div>
            {target?.chord && showNotes ? (
              <ChordReadout name={target.chord.symbol} numeral={target.chord.numeral} />
            ) : (
              <div className="font-display text-display-md font-medium">
                {finished
                  ? 'Done'
                  : exercise.hidden
                    ? 'Listen, then play it back'
                    : (target?.prompt ?? 'Play the highlighted keys')}
              </div>
            )}
            {exercise.adaptations.map((a) => (
              <p key={a} className="m-0 text-body-sm text-warning">
                {a}
              </p>
            ))}
          </div>
          {last && <Judgement grade={last.grade} detail={last.detail} />}
          <LiveRegion message={last ? judgementText(last.grade, last.detail) : undefined} />
        </div>

        <ol className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {exercise.targets.map((t, i) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: steps are positional
              key={i}
              className={cn(
                'rounded-sm border px-2 py-1 font-mono text-caption',
                i < current && 'border-brass/40 bg-brass/10 text-brass',
                i === current && !finished && 'border-sky bg-stage-200 text-ink',
                i > current && 'border-line text-ink-faint',
              )}
            >
              {showNotes || i < current
                ? (t.chord?.numeral ?? t.chord?.symbol ?? t.notes.map((n) => n.label).join(' '))
                : '?'}
            </li>
          ))}
        </ol>

        <Keyboard
          low={range[0]}
          high={range[1]}
          keys={keyStates}
          middleC={middleC}
          labels="active"
          height={150}
          className="overflow-hidden rounded-sm"
        />

        {score && (
          <div className="flex flex-wrap items-center gap-6 border-t border-line-soft pt-4">
            <StarRating stars={missionStars([score])} size={22} />
            <span className="font-mono text-data">
              {Math.round(score.accuracy * 100)}% · {score.wrongNotes} wrong · {score.legatoBreaks} detached ·{' '}
              {score.velocityMisses} velocity misses
            </span>
            <Badge tone="sky">Review rating: {reviewRating(score)}</Badge>
            <Button size="sm" variant="primary" onClick={() => setSeed(seed + 1)}>
              Next exercise
            </Button>
          </div>
        )}
      </section>

      <p className="m-0 text-body-sm text-ink-muted">
        Skills trained: <span className="font-mono">{exercise.skills.join(', ')}</span>
      </p>
    </div>
  )
}
