import { Link, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useWornSkins } from '@/app/useSkins'
import { audio } from '@/audio/engine'
import { CueCard } from '@/components/game/CueCard'
import { StarRating } from '@/components/game/rewards'
import { StageFx } from '@/components/game/StageFx'
import { ChordReadout } from '@/components/music/ChordReadout'
import { Judgement } from '@/components/music/Judgement'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { type LaneNote, NoteLane } from '@/components/music/NoteLane'
import { TimingCheck } from '@/components/setup/TimingCheck'
import { ArticulationPicker } from '@/components/shell/ArticulationPicker'
import { AudioNotice } from '@/components/shell/AudioNotice'
import { DeviceChip } from '@/components/shell/DeviceChip'
import { InstrumentPicker } from '@/components/shell/InstrumentPicker'
import { SoundOctave } from '@/components/shell/SoundOctave'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonClass } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { SegmentedControl } from '@/components/ui/inputs'
import { ProgressBar } from '@/components/ui/Progress'
import { notesFromTake, takeScore } from '@/engine/film'
import { type ExerciseScore, missionStars } from '@/engine/grader/score'
import type { TargetResult } from '@/engine/grader/types'
import type { Take } from '@/engine/take'
import { keyName, parseKey } from '@/engine/theory/key'
import { mod12 } from '@/engine/theory/note'
import { cn } from '@/lib/cn'
import { pressVirtual } from '@/midi/service'
import { keyCount, useDevice } from '@/stores/device'
import { useFilm } from '@/stores/film'
import { useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'
import { type PlayMode, usePlayer } from './usePlayer'

/** With `hints: 'first'`, how many steps of each exercise show their notes before only the name is left. */
const HINTED_STEPS = 3

/** Height of an element, kept up to date as the window resizes. */
function useHeight<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null)
  const [height, setHeight] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setHeight(entry?.contentRect.height ?? 0))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, height]
}

function laneState(result: TargetResult | undefined, index: number, current: number, finished: boolean) {
  if (result && result.missed > 0) return 'missed' as const
  if (index < current || (finished && result && result.hits > 0)) return 'hit' as const
  if (index === current && !finished) return 'active' as const
  return 'upcoming' as const
}

/** The full-screen play view: falling notes over the player's own keyboard. */
export function PlayView() {
  const navigate = useNavigate()
  const { config, exercises, record, played } = useSession()
  const calibration = useSettings((s) => s.calibration)
  const showFingers = useSettings((s) => s.showFingers)
  const keyLabels = useSettings((s) => s.keyLabels)
  const stageEffect = useWornSkins().find((k) => k.slot === 'stage')?.effect
  const middleC = useSettings((s) => s.middleC)
  const device = useDevice()
  const range: [number, number] = calibration ? [calibration.low, calibration.high] : [48, 72]

  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState<PlayMode>(config?.mode ?? 'wait')
  const [tempoOverride, setTempoOverride] = useState<number>()
  const metronome = useSettings((s) => s.metronomeOn)
  const setMetronome = (on: boolean) => useSettings.getState().update({ metronomeOn: on })
  const [run, setRun] = useState(0)
  const [done, setDone] = useState<ExerciseScore>()

  const exercise = exercises[index]
  const tempo = tempoOverride ?? exercise?.tempo ?? 72
  const item = config?.items[index]

  // Each exercise can ask for its own mode and tempo (rhythm work runs in tempo mode).
  useEffect(() => {
    setMode(item?.mode ?? config?.mode ?? 'wait')
    setTempoOverride(item?.tempo)
  }, [item, config])

  const onFinish = useCallback(
    (score: ExerciseScore, results: TargetResult[], take: Take) => {
      record(index, score, results, mode === 'tempo', take, tempo)
      setDone(score)
    },
    [index, record, mode, tempo],
  )
  // Timing is measured the first time it matters: before the first attempt in tempo mode, never at launch.
  const timingOffset = useSettings((s) => s.inputOffsetMs)
  const [timingSkipped, setTimingSkipped] = useState(false)
  // Without a keyboard the player chooses: wait for one, or use the on-screen keys.
  const [onScreenOk, setOnScreenOk] = useState(false)
  const needsKeyboard = !device.connected && !onScreenOk
  const needsTiming = mode === 'tempo' && timingOffset === undefined && !timingSkipped && device.connected
  const player = usePlayer({
    exercise: needsTiming || needsKeyboard ? undefined : exercise,
    mode,
    tempo,
    run,
    accompany: item?.accompany,
    onFinish,
  })
  // The metronome is muted at once, with no restart; the beats and the count-in numbers carry on.
  useEffect(() => {
    audio.setClickMuted(!metronome)
    return () => audio.setClickMuted(false)
  }, [metronome])
  const [laneRef, laneHeight] = useHeight<HTMLDivElement>()

  // Leaving a session that has begun loses it, so it asks first.
  const [confirmLeave, setConfirmLeave] = useState(false)
  const started = index > 0 || player.current > 0 || player.wrongNotes > 0 || done !== undefined
  const leaveNow = useCallback(() => void navigate({ to: config?.returnTo ?? '/' }), [navigate, config])
  const leave = useCallback(() => (started ? setConfirmLeave(true) : leaveNow()), [started, leaveNow])

  const isLast = index >= exercises.length - 1
  const next = useCallback(() => {
    setDone(undefined)
    if (isLast && (config?.hook || config?.film)) {
      // The welcome's first tune: kept as the opening of the player's film, then back where it started from.
      const state = useSession.getState()
      const take = state.played[index]?.take
      const done = state.played[index]
      if (take && done)
        void useFilm.getState().save({
          reel: config.film?.reel ?? '1',
          slot: config.film?.slot ?? 'opening',
          tempo,
          score: takeScore(done.score.hits, done.score.wrongNotes, done.score.missed),
          notes: notesFromTake(done.exercise, take, false),
          raw: config.hook ? take : undefined,
        })
      if (config.returnTo === '/welcome') useSettings.getState().update({ welcomeStep: 2 })
      void navigate({ to: config.returnTo })
    } else if (isLast) void navigate({ to: '/play/results' })
    else setIndex(index + 1)
  }, [index, isLast, navigate, config, tempo])
  const again = useCallback(() => {
    setDone(undefined)
    setRun((r) => r + 1)
  }, [])

  // Ear exercises play themselves first; nothing is shown until the attempt is over.
  const hear = useCallback(() => {
    if (!exercise) return
    const beat = 60 / tempo
    audio.playPassage([
      ...exercise.targets.flatMap((t) =>
        t.notes.map((n) => ({ midi: n.midi, start: t.start * beat, dur: t.dur * beat * 0.95 })),
      ),
      // The rest of the music plays softly underneath, so you hear where your part sits.
      ...(exercise.ghosts ?? []).map((g) => ({
        midi: g.midi,
        start: g.start * beat,
        dur: g.dur * beat * 0.95,
        velocity: 45,
      })),
    ])
  }, [exercise, tempo])
  // Read through a ref so changing the tempo doesn't replay the phrase; only a new exercise or a restart does.
  const hearRef = useRef(hear)
  hearRef.current = hear
  useEffect(() => {
    if (exercise?.hidden && run >= 0) hearRef.current()
  }, [exercise, run])

  // Enter moves on from the summary card. Escape closes whatever is open first, and only then leaves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && done && !confirmLeave) next()
      if (e.key !== 'Escape') return
      if (confirmLeave) setConfirmLeave(false)
      else if (needsTiming) setTimingSkipped(true)
      else if (needsKeyboard) leaveNow()
      else leave()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [done, next, confirmLeave, needsTiming, needsKeyboard, leave, leaveNow])

  if (!config || !exercise) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-stage-0 p-10 text-center">
        <div className="app-drag fixed inset-x-0 top-0 h-9" />
        <h1 className="m-0 font-display text-display-md font-medium">Nothing to play yet</h1>
        <p className="m-0 max-w-[52ch] text-ink-muted">
          Start a lesson from Today or the Course, and it will open here.
        </p>
        <Link to="/" className={buttonClass('secondary')}>
          Back to Today
        </Link>
      </div>
    )
  }

  const target = exercise.targets[player.current]
  // Practice can hold back the notes so the player works from the name alone.
  const hints = config.hints ?? 'all'
  const showNotes = hints === 'all' || (hints === 'first' && player.current < HINTED_STEPS)
  const reveal = (!exercise.hidden && showNotes) || player.finished
  const shift = device.octaveShift
  const octaveProblem = exercise.strictness.octave === 'exact' && shift !== exercise.octaveHint

  const ghostNotes: LaneNote[] = (exercise.ghosts ?? []).map((g) => ({
    ...g,
    state: 'ghost',
    role: g.role ?? 'melody',
  }))
  const targetNotes: LaneNote[] = exercise.targets.flatMap((t, i) => {
    if (!reveal && i >= player.current) return []
    const state = laneState(player.results[i], i, player.current, player.finished)
    return t.notes.map((n) => ({
      midi: n.midi,
      start: t.start,
      dur: t.dur,
      role: n.role,
      label: n.label,
      state,
    }))
  })
  // Notes are written at the pitch they must sound. A passage that needs the octave buttons is drawn where the
  // player's fingers go, the written pitch less the octaves the buttons add.
  const hintSemis = 12 * exercise.octaveHint
  const laneNotes = [...ghostNotes, ...targetNotes].map((n) => ({ ...n, midi: n.midi - hintSemis }))

  const keys: Partial<Record<number, KeyState>> = {}
  const create = exercise.create
  const createChord = create?.chords.find((c) => player.at >= c.start - 0.25 && player.at < c.start + c.dur)
  if (create && createChord && !player.finished) {
    // The notes of the chord now sounding are outlined: the safest places to land.
    for (let m = range[0]; m <= range[1]; m++) {
      const i = createChord.tones.indexOf(mod12(m))
      if (i >= 0 && create.scale.includes(mod12(m)))
        keys[m] = { status: 'target', role: (['root', 'third', 'fifth', 'seventh'] as const)[i] ?? 'ext' }
    }
  }
  if (target && reveal && !player.finished) {
    for (const n of target.notes) {
      keys[n.midi] = {
        status: 'target',
        role: n.role,
        label: n.label,
        finger: showFingers ? (n.finger as KeyState['finger']) : undefined,
      }
    }
  }
  const previous = exercise.targets[player.current - 1]
  const sameKey = (a: number, b: number) =>
    exercise.strictness.octave === 'exact' ? a === b : mod12(a - b) === 0
  for (const played of device.held) {
    const physical = played - 12 * (shift - exercise.octaveHint)
    const inTarget = create
      ? create.scale.includes(mod12(physical))
      : target?.notes.some((n) => sameKey(n.midi, physical))
    const fromPrevious = previous?.notes.some((n) => sameKey(n.midi, physical))
    keys[physical] = {
      ...keys[physical],
      status: inTarget ? 'correct' : fromPrevious ? 'held' : 'wrong',
      role: keys[physical]?.role ?? 'melody',
    }
  }

  const doneSteps = player.finished ? exercise.targets.length : player.current
  const offsets = player.results.flatMap((r) => r.offsetsMs)
  const avgOffset = offsets.length
    ? Math.round(offsets.reduce((a, b) => a + b, 0) / offsets.length)
    : undefined

  return (
    <div
      className="relative isolate flex h-full flex-col gap-3 px-6 pt-2 pb-4"
      style={{ background: 'var(--stage-bg)' }}
      data-target-notes={target && !player.finished ? target.notes.map((n) => n.midi).join(' ') : ''}
      data-target-start={target && !player.finished ? target.start : ''}
      data-target-velocity={target?.velocity && !player.finished ? target.velocity.join(' ') : ''}
      data-playhead={player.at.toFixed(3)}
      data-mode={mode}
      data-octave-hint={exercise.octaveHint}
      data-create-chord={createChord && !player.finished ? createChord.tones.join(' ') : undefined}
      data-create-scale={create ? create.scale.join(' ') : undefined}
      data-create-tonic={create ? create.tonic : undefined}
      data-create-last={create ? String(player.current === exercise.targets.length - 1) : undefined}
    >
      <StageFx effect={stageEffect} />
      {confirmLeave && (
        <div
          role="dialog"
          aria-label="Leave this session?"
          className="fixed inset-0 z-40 grid place-items-center bg-stage-0/90 p-8"
        >
          <div className="flex max-w-[440px] flex-col gap-4 rounded-md border border-line bg-stage-100 p-6">
            <h2 className="m-0 font-display text-[28px]/[34px] font-medium">Leave this session?</h2>
            <p className="m-0 text-[15px]/[24px] text-ink-muted">
              What you have played in it will not be saved, and it will not count towards your progress.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={() => setConfirmLeave(false)}>
                Keep playing
              </Button>
              <Button variant="ghost" onClick={leaveNow}>
                Leave
              </Button>
            </div>
          </div>
        </div>
      )}
      {needsKeyboard && (
        <div
          role="dialog"
          aria-label="Connect your keyboard"
          className="fixed inset-0 z-30 grid place-items-center overflow-y-auto bg-stage-0/95 p-8"
        >
          <div className="flex max-w-[520px] flex-col gap-4">
            <h2 className="m-0 font-display text-[32px]/[38px] font-medium">Connect your keyboard</h2>
            <p className="m-0 text-[16px]/[26px]">
              Keyline listens to your MIDI keyboard. Plug it in and this screen closes by itself. If you have
              none to hand, you can click the keys on screen instead.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={() => setOnScreenOk(true)}>
                Use the on-screen keys
              </Button>
              <Button variant="ghost" onClick={leaveNow}>
                Leave
              </Button>
            </div>
          </div>
        </div>
      )}
      {needsTiming && (
        <div
          role="dialog"
          aria-label="Check your timing"
          className="fixed inset-0 z-30 grid place-items-center overflow-y-auto bg-stage-0/95 p-8"
        >
          <div className="flex max-w-[560px] flex-col gap-4">
            <h2 className="m-0 font-display text-[32px]/[38px] font-medium">One quick timing check</h2>
            <p className="m-0 text-[16px]/[26px]">
              Tempo mode checks your timing, so Keyline first measures the small delay on your setup. Press
              any key on each click. It takes about twenty seconds and you only do it once.
            </p>
            <TimingCheck />
            <div>
              <Button variant="ghost" onClick={() => setTimingSkipped(true)}>
                Skip for now
              </Button>
            </div>
          </div>
        </div>
      )}
      <header className="app-drag flex shrink-0 flex-wrap items-center gap-4 pt-1 pr-36">
        <Button size="sm" variant="ghost" className="app-no-drag" onClick={leave}>
          <Icon name="chevronLeft" size={14} /> Leave
        </Button>
        <div className="flex min-w-0 flex-[1_1_260px] flex-col">
          {config.subtitle && <span className="font-mono text-[12px] text-ink-muted">{config.subtitle}</span>}
          <span className="truncate font-display text-[22px]/[26px] font-medium">{config.title}</span>
        </div>
        <div className="app-no-drag flex flex-wrap items-center gap-3">
          <ProgressBar
            className="w-[180px]"
            value={index + (done ? 1 : 0)}
            max={exercises.length}
            label="Exercise"
            showValue
            valueText={`${index + 1} / ${exercises.length}`}
            tone="sky"
          />
          {config.allowTempo ? (
            <SegmentedControl<PlayMode>
              label="Play mode"
              options={[
                { value: 'wait', label: 'Wait' },
                { value: 'tempo', label: 'Tempo' },
              ]}
              value={mode}
              onChange={(m) => {
                setMode(m)
                setDone(undefined)
              }}
            />
          ) : (
            mode === 'wait' && <Badge>Wait mode</Badge>
          )}
          {mode === 'tempo' && (
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                label="Slower"
                icon="chevronLeft"
                onClick={() => setTempoOverride(Math.max(40, tempo - 4))}
              />
              <span className="w-16 text-center font-mono text-[13px]">{tempo} BPM</span>
              <Button
                size="sm"
                variant="ghost"
                label="Faster"
                icon="chevronRight"
                onClick={() => setTempoOverride(Math.min(160, tempo + 4))}
              />
            </div>
          )}
          <Button
            size="sm"
            variant={metronome ? 'secondary' : 'ghost'}
            icon="metronome"
            label={
              mode === 'tempo'
                ? metronome
                  ? 'Metronome on'
                  : 'Metronome off'
                : 'The metronome is used in Tempo mode'
            }
            disabled={mode !== 'tempo'}
            onClick={() => setMetronome(!metronome)}
          />
          <InstrumentPicker />
          <ArticulationPicker />
          <SoundOctave />
          <Button size="sm" variant="ghost" icon="volume" label="Hear it" onClick={hear} />
          <Button
            size="sm"
            variant="ghost"
            icon="restart"
            label="Start this exercise again"
            onClick={again}
          />
          <DeviceChip
            connected={device.connected}
            name={device.name}
            keys={keyCount(calibration?.low, calibration?.high)}
            octave={shift}
          />
        </div>
      </header>

      <AudioNotice />
      <div className="flex min-h-0 flex-1 gap-4">
        {config.cue && (
          <aside className="flex w-[340px] shrink-0 flex-col overflow-y-auto">
            <CueCard
              eyebrow="Cue · Boss challenge"
              title={config.title}
              tags={[
                ...(exercise.keyId ? [keyName(parseKey(exercise.keyId))] : []),
                `${config.cue.tempo} BPM`,
                `${config.cue.passes.length - (config.cue.atTempo ? 0 : 1)} passes`,
              ]}
              passes={config.cue.passes.map((p, i) => ({
                ...p,
                status: played[i] ? 'done' : i === index ? 'current' : undefined,
                stars: played[i] ? missionStars([played[i].score]) : undefined,
              }))}
            />
          </aside>
        )}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div className="flex shrink-0 flex-wrap items-center gap-4 rounded-md border border-line bg-stage-100 px-5 py-3.5">
            <Icon name={exercise.hidden ? 'ear' : 'piano'} size={22} className="text-sky" />
            <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-1">
              <p className="m-0 text-[16px]/[25px]">
                {item?.instruction ??
                  (exercise.hidden
                    ? 'Listen to the phrase, then play it back. Press the speaker button to hear it again.'
                    : hints === 'name'
                      ? `${exercise.title}. Play each step from its name alone; the notes appear once you have played them.`
                      : hints === 'first'
                        ? `${exercise.title}. The first ${HINTED_STEPS} steps show their notes. After that, play from the name alone.`
                        : `${exercise.title}. Play each step when it reaches the line.`)}
              </p>
              {exercise.adaptations.map((a) => (
                <span key={a} className="text-body-sm text-warning">
                  {a}
                </span>
              ))}
            </div>
          </div>

          {octaveProblem && (
            <div className="flex shrink-0 items-center gap-3 rounded-md border border-warning/40 bg-warning/10 px-5 py-3 text-[15px]">
              <Icon name="piano" size={18} className="text-warning" />
              {exercise.octaveHint === 0
                ? `Your octave buttons are set ${shift > 0 ? 'up' : 'down'} by ${Math.abs(shift)}. This exercise is about register, so set them back to the middle.`
                : `This passage needs your octave buttons set ${exercise.octaveHint > 0 ? 'up' : 'down'} by ${Math.abs(exercise.octaveHint)}.`}{' '}
              {/* The buttons send nothing, so the shift is seen only when a note falls outside the old range. */}
              {`Then play your ${exercise.octaveHint < shift ? 'lowest' : 'highest'} key once, so Keyline can tell.`}
            </div>
          )}

          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-md border border-line">
            <div ref={laneRef} className="min-h-0 flex-1">
              {laneHeight > 0 && (
                <NoteLane
                  low={range[0]}
                  high={range[1]}
                  notes={laneNotes}
                  at={player.at}
                  height={laneHeight}
                  pxPerBeat={Math.max(48, laneHeight / 6)}
                  beatsPerBar={exercise.beatsPerBar}
                />
              )}
            </div>
            <Keyboard
              low={range[0]}
              high={range[1]}
              keys={
                hintSemis
                  ? Object.fromEntries(Object.entries(keys).map(([m, k]) => [Number(m) - hintSemis, k]))
                  : keys
              }
              middleC={middleC}
              labels="active"
              names={keyLabels === 'all'}
              height={150}
              onKey={device.connected ? undefined : pressVirtual}
            />

            <div className="pointer-events-none absolute inset-x-0 top-0 z-[5] flex flex-wrap items-start justify-between gap-4 bg-[linear-gradient(to_bottom,var(--color-stage-0)_35%,transparent)] px-6 py-5">
              {target?.chord && reveal && showNotes ? (
                <ChordReadout
                  // The overlay lets clicks through to the lane; the readout itself can be hovered for an explanation.
                  className="pointer-events-auto"
                  name={target.chord.symbol}
                  numeral={target.chord.numeral}
                  keyName={exercise.keyId ? keyName(parseKey(exercise.keyId)) : undefined}
                />
              ) : (
                <div className="font-display text-display-md font-medium text-ink">
                  {player.finished
                    ? ''
                    : exercise.hidden
                      ? 'Your turn'
                      : (target?.prompt ?? (showNotes ? '' : exercise.title))}
                </div>
              )}
              {player.last && (
                <Judgement key={player.last.id} grade={player.last.grade} detail={player.last.detail} />
              )}
            </div>

            {player.countIn > 0 && mode === 'tempo' && (
              <div className="pointer-events-none absolute inset-0 z-[5] grid place-items-center">
                <span
                  key={player.countIn}
                  className="kl-pop font-display text-[120px] leading-none font-medium text-brass/80"
                >
                  {player.countIn}
                </span>
              </div>
            )}

            {done && (
              <div className="absolute inset-0 z-10 grid place-items-center bg-stage-0/70 backdrop-blur-[2px]">
                <div className="flex w-[440px] flex-col items-center gap-4 rounded-lg border border-line bg-stage-100 p-7 text-center shadow-raised">
                  <StarRating stars={missionStars([done])} size={28} />
                  <div className="font-display text-display-sm font-medium">
                    {done.clean
                      ? 'Clean. Nicely done.'
                      : done.accuracy >= 0.9
                        ? 'Nearly there.'
                        : 'Let’s take that again.'}
                  </div>
                  <div className="font-mono text-data text-ink-muted">
                    {Math.round(done.accuracy * 100)}% · {done.wrongNotes} wrong
                    {done.missed ? ` · ${done.missed} missed` : ''}
                    {done.legatoBreaks ? ` · ${done.legatoBreaks} detached` : ''}
                  </div>
                  <div className="flex items-center gap-3">
                    <Button onClick={again} icon="restart">
                      Again
                    </Button>
                    <Button variant="primary" onClick={next}>
                      {isLast ? 'See results' : 'Next exercise'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {config.cue && (
            <div className="flex shrink-0 flex-wrap items-center gap-5 text-body-sm text-ink-muted">
              <span className="flex items-center gap-2">
                <span className="inline-block h-3 w-5 rounded-[3px] border border-dashed border-ink-muted" />
                Earlier passes, playing back
              </span>
              <span className="flex items-center gap-2">
                <span className="inline-block h-3 w-5 rounded-[3px] bg-note-melody" />
                Your part
              </span>
              <span className="font-mono text-[12px]">
                {config.cue.atTempo
                  ? `Every pass at ${config.cue.tempo} BPM`
                  : `Wait mode first, then once at ${config.cue.tempo} BPM`}
              </span>
            </div>
          )}
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-4">
            <ol className="m-0 flex list-none flex-wrap gap-1.5 p-0">
              {exercise.targets.map((t, i) => (
                <li
                  // biome-ignore lint/suspicious/noArrayIndexKey: steps are positional
                  key={i}
                  className={cn(
                    'rounded-sm border px-2 py-1 font-mono text-[12px]',
                    i < doneSteps && 'border-brass/40 bg-brass/10 text-brass',
                    i === player.current && !player.finished && 'border-sky bg-stage-200 text-ink',
                    i > player.current && 'border-line text-ink-faint',
                  )}
                >
                  {reveal || i < player.current
                    ? (t.chord?.numeral ?? t.notes.map((n) => n.label).join(' '))
                    : '?'}
                </li>
              ))}
            </ol>
            <div className="flex gap-6 text-body-sm text-ink-muted">
              <span>
                Steps{' '}
                <strong className="font-mono text-[15px] text-ink">
                  {doneSteps} / {exercise.targets.length}
                </strong>
              </span>
              <span>
                Wrong notes <strong className="font-mono text-[15px] text-ink">{player.wrongNotes}</strong>
              </span>
              {avgOffset !== undefined && (
                <span>
                  Average timing{' '}
                  <strong className="font-mono text-[15px] text-ink">
                    {avgOffset > 0 ? '+' : ''}
                    {avgOffset} ms
                  </strong>
                </span>
              )}
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}
