import { useEffect, useRef, useState } from 'react'
import { audio } from '@/audio/engine'
import { cn } from '@/lib/cn'
import { onMidi } from '@/midi/service'
import { MIN_TAPS, matchTaps, summariseTiming, type TimingResult } from '@/midi/timing'
import { useDevice } from '@/stores/device'
import { useSettings } from '@/stores/settings'
import { Button } from '../ui/Button'

const BPM = 90
const COUNT_IN = 4
const MEASURED = 12
const BEAT = 60 / BPM

type Phase = 'idle' | 'running' | 'done' | 'failed'

function describe(result: TimingResult): string {
  const { offsetMs, spreadMs } = result
  const when =
    Math.abs(offsetMs) < 10
      ? 'almost exactly on the click'
      : offsetMs > 0
        ? `about ${offsetMs} ms after the click`
        : `about ${-offsetMs} ms before the click`
  const steadiness =
    spreadMs <= 15
      ? 'and very evenly, which is excellent.'
      : spreadMs <= 35
        ? 'and fairly evenly.'
        : 'but the presses wandered a fair amount. That is normal at first, and it is exactly what the rhythm lessons work on.'
  const why =
    offsetMs < -10
      ? 'Most people rush slightly ahead of a click when they first play along with one, so this is nothing to worry about.'
      : 'Part of that delay is your hands and part is the time sound takes to travel through your computer.'
  return `On average you played ${when}, ${steadiness} ${why} Keyline will allow for it when it checks your timing.`
}

/**
 * Plays a count-in and twelve clicks; the player presses any key on each click. The typical delay
 * becomes the timing offset used when grading.
 */
export function TimingCheck() {
  const connected = useDevice((s) => s.connected)
  const saved = useSettings((s) => s.inputOffsetMs)
  const update = useSettings((s) => s.update)
  const [phase, setPhase] = useState<Phase>('idle')
  const [beat, setBeat] = useState(-1)
  const [result, setResult] = useState<TimingResult>()
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const start = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setResult(undefined)
    setPhase('running')

    const startAt = audio.currentTime + 0.6
    const latency = audio.outputLatencyMs()
    const heardAt: number[] = []
    for (let i = 0; i < COUNT_IN + MEASURED; i++) {
      const t = startAt + i * BEAT
      audio.click(t, i % 4 === 0)
      if (i >= COUNT_IN) heardAt.push(audio.toPerformanceTime(t) + latency)
      const delay = (t - audio.currentTime) * 1000
      timers.current.push(window.setTimeout(() => setBeat(i), delay))
    }

    const taps: number[] = []
    const stop = onMidi((e) => {
      if (e.type === 'noteon') taps.push(e.time)
    })
    const endDelay = (startAt + (COUNT_IN + MEASURED) * BEAT - audio.currentTime) * 1000 + 300
    timers.current.push(
      window.setTimeout(() => {
        stop()
        setBeat(-1)
        const summary = summariseTiming(matchTaps(heardAt, taps))
        setResult(summary)
        setPhase(summary ? 'done' : 'failed')
      }, endDelay),
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-sm bg-stage-0 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-body text-ink">
          {phase === 'idle' &&
            (saved !== undefined
              ? `Your timing offset is ${saved} ms. Run the check again if you change audio device or keyboard.`
              : 'Play along with twelve clicks so Keyline can learn the delay on your setup.')}
          {phase === 'running' &&
            (beat < COUNT_IN ? 'Listen to the count-in…' : 'Press any key on each click.')}
          {phase === 'done' && result && describe(result)}
          {phase === 'failed' &&
            `We only caught a few presses on the beat. Press a key on each click once the count-in is over. We need at least ${MIN_TAPS} to measure your timing.`}
        </span>
        <div className="flex items-center gap-2">
          {phase === 'done' && result && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                update({ inputOffsetMs: result.offsetMs })
                setPhase('idle')
              }}
            >
              Use this offset
            </Button>
          )}
          <Button size="sm" icon="metronome" disabled={!connected || phase === 'running'} onClick={start}>
            {phase === 'idle' ? 'Check my timing' : 'Try again'}
          </Button>
        </div>
      </div>
      {phase === 'running' && (
        <div className="flex gap-1.5" aria-hidden>
          {Array.from({ length: COUNT_IN + MEASURED }, (_, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row of beats
              key={i}
              className={cn(
                'h-2 flex-1 rounded-full',
                i === beat ? 'bg-brass shadow-glow-brass' : i < beat ? 'bg-stage-300' : 'bg-stage-200',
                i < COUNT_IN && i !== beat && 'opacity-50',
              )}
            />
          ))}
        </div>
      )}
      {!connected && (
        <span className="text-body-sm text-ink-muted">Connect your keyboard to run the check.</span>
      )}
    </div>
  )
}
