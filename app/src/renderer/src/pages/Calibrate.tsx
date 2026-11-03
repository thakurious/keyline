import { useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Keyboard } from '@/components/music/Keyboard'
import { useNaming } from '@/components/music/useNaming'
import { Mark, Wordmark } from '@/components/shell/Brand'
import { DeviceChip } from '@/components/shell/DeviceChip'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/inputs'
import { isBlack, type MiddleC, noteName } from '@/lib/music'
import { knownKeyCount } from '@/midi/devices'
import { onMidi, resetOctaveShift } from '@/midi/service'
import { keyCount, useDevice } from '@/stores/device'
import { useSettings } from '@/stores/settings'

type Step = 'low' | 'high' | 'confirm'

const MIDDLE_C_OPTIONS: { value: `${MiddleC}`; label: string }[] = [
  { value: '3', label: 'C3 · Ableton, Logic, Cubase' },
  { value: '4', label: 'C4 · Scientific' },
  { value: '5', label: 'C5 · FL Studio' },
]

// Widen to white keys so the drawing starts and ends cleanly.
const whiteBelow = (n: number) => (isBlack(n) ? n - 1 : n)
const whiteAbove = (n: number) => (isBlack(n) ? n + 1 : n)

/** Measures the keyboard: lowest key, then highest. Everything else in Keyline sizes itself from this. */
export function Calibrate() {
  const router = useRouter()
  const device = useDevice()
  const { middleC, update } = useSettings()
  const naming = useNaming()
  const [step, setStep] = useState<Step>('low')
  const [low, setLow] = useState<number>()
  const [high, setHigh] = useState<number>()
  const [problem, setProblem] = useState<string>()

  useEffect(
    () =>
      onMidi((e) => {
        if (e.type !== 'noteon') return
        if (step === 'low') {
          setLow(e.note)
          setProblem(undefined)
          setStep('high')
        } else if (step === 'high') {
          if (low === undefined) return
          if (e.note - low < 11) {
            setProblem(
              `That key is only ${Math.max(0, e.note - low)} keys above the lowest one. Press the key at the far right end of your keyboard.`,
            )
            return
          }
          setHigh(e.note)
          setProblem(undefined)
          setStep('confirm')
        }
      }),
    [step, low],
  )

  const expected = device.name ? knownKeyCount(device.name) : undefined
  const measured = keyCount(low, high)
  const mismatch = expected !== undefined && measured !== undefined && expected !== measured

  const restart = () => {
    setLow(undefined)
    setHigh(undefined)
    setProblem(undefined)
    setStep('low')
  }

  const save = () => {
    if (low === undefined || high === undefined) return
    update({
      calibration: { deviceName: device.name ?? 'MIDI keyboard', low, high, at: new Date().toISOString() },
    })
    resetOctaveShift()
    router.history.back()
  }

  // Before anything is measured, draw the size we expect (or 25 keys).
  const drawLow = low !== undefined ? whiteBelow(low) : 48
  const drawHigh = high !== undefined ? whiteAbove(high) : drawLow + (expected ? expected - 1 : 24)
  const held = Object.fromEntries(
    device.held.map((n) => [n, { status: 'held' as const, role: 'melody' as const }]),
  )
  const marks = {
    ...held,
    ...(low !== undefined ? { [low]: { status: 'correct' as const, label: noteName(low, middleC) } } : {}),
    ...(high !== undefined ? { [high]: { status: 'correct' as const, label: noteName(high, middleC) } } : {}),
  }

  return (
    <div className="flex h-full flex-col items-center gap-8 overflow-y-auto bg-stage-50 px-10 pt-6 pb-12">
      <div className="app-drag fixed inset-x-0 top-0 h-9" />
      <header className="flex w-full max-w-[1120px] items-center justify-between gap-4 pt-4">
        <div className="flex items-center gap-2.5">
          <Mark />
          <Wordmark />
        </div>
        <DeviceChip connected={device.connected} name={device.name} keys={measured ?? expected} />
      </header>

      <section className="flex w-full max-w-[1120px] flex-col gap-6">
        <div className="flex max-w-[720px] flex-col gap-3">
          <h1 className="m-0 font-display text-[40px]/[46px] font-medium text-balance">
            Let’s get to know your keyboard
          </h1>
          <p className="m-0 text-[17px]/7 text-ink-muted">
            Press the lowest key on your keyboard, then the highest. This tells Keyline how many keys you
            have, so every lesson fits under your hands and nothing asks you to reach for a key that isn’t
            there. If you have pressed the octave buttons, set them back to the middle before you start.
          </p>
        </div>

        <div className="flex flex-col gap-4 rounded-lg border border-line bg-stage-100 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Badge tone={step === 'confirm' ? 'success' : 'sky'}>
                {step === 'low' ? 'Step 1 of 2' : step === 'high' ? 'Step 2 of 2' : 'Measured'}
              </Badge>
              <span className="text-[16px] font-semibold">
                {!device.connected
                  ? 'Plug in your keyboard to begin.'
                  : step === 'low'
                    ? 'Press the lowest key, at the far left.'
                    : step === 'high'
                      ? 'Now press the highest key, at the far right.'
                      : `Your keyboard has ${measured} keys, from ${noteName(low ?? 0, middleC)} to ${noteName(high ?? 0, middleC)}.`}
              </span>
            </div>
            <div className="flex gap-6 font-mono text-data text-ink-muted">
              <span>
                Lowest{' '}
                <span className={low !== undefined ? 'text-success' : 'text-sky'}>
                  {low !== undefined ? noteName(low, middleC) : '…'}
                </span>
              </span>
              <span>
                Highest{' '}
                <span className={high !== undefined ? 'text-success' : 'text-sky'}>
                  {high !== undefined ? noteName(high, middleC) : '…'}
                </span>
              </span>
            </div>
          </div>
          <Keyboard
            low={drawLow}
            high={drawHigh}
            keys={marks}
            middleC={middleC}
            names={naming.names}
            height={150}
            className="overflow-hidden rounded-sm"
          />
          {problem && <p className="m-0 text-body text-warning">{problem}</p>}
          {mismatch && (
            <p className="m-0 text-body text-warning">
              {device.name} usually has {expected} keys, but the range you pressed covers {measured}. If you
              used the octave buttons in between, set them back to the middle and measure again.
            </p>
          )}
          {device.connected && expected && step !== 'confirm' && (
            <p className="m-0 text-body-sm text-ink-muted">
              We recognise your {device.name}, so we expect {expected} keys. Pressing the two ends confirms
              it, and tells us your octave buttons are where they should be.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-5">
          <div className="flex max-w-[560px] flex-col gap-2">
            <span className="text-label font-semibold text-ink-muted uppercase">
              How should we name middle C?
            </span>
            <SegmentedControl
              label="Middle C naming"
              options={MIDDLE_C_OPTIONS}
              value={`${middleC}`}
              onChange={(v) => update({ middleC: Number(v) as MiddleC })}
            />
            <span className="text-body-sm text-ink-muted">
              Pick whatever your DAW uses, so the note names here match the ones in your piano roll.
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => router.history.back()}>
              Cancel
            </Button>
            {step !== 'low' && <Button onClick={restart}>Measure again</Button>}
            <Button variant="primary" size="lg" disabled={step !== 'confirm'} onClick={save}>
              Save
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
