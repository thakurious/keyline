import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Keyboard } from '@/components/music/Keyboard'
import { LiveKeyboard } from '@/components/music/LiveKeyboard'
import { type LaneNote, NoteLane } from '@/components/music/NoteLane'
import { TimingCheck } from '@/components/setup/TimingCheck'
import { Mark, Wordmark } from '@/components/shell/Brand'
import { DeviceChip } from '@/components/shell/DeviceChip'
import { Button, buttonClass } from '@/components/ui/Button'
import { Select } from '@/components/ui/inputs'
import { warmUpSession } from '@/content/session'
import { cn } from '@/lib/cn'
import { noteName } from '@/lib/music'
import { selectInput } from '@/midi/service'
import { keyCount, useDevice } from '@/stores/device'
import { useSession } from '@/stores/session'
import { type Settings, useSettings } from '@/stores/settings'

type Level = NonNullable<Settings['level']>

const LEVELS: { value: Level; title: string; detail: string }[] = [
  {
    value: 'new',
    title: 'I’m new to music theory',
    detail: 'We’ll start the Crash Course alongside your first playing lessons.',
  },
  {
    value: 'theory',
    title: 'I know some theory, but I can’t really play',
    detail: 'We’ll offer you the placement test, so you can skip the chapters you already know.',
  },
  {
    value: 'some',
    title: 'I can already play a little',
    detail: 'We’ll check your playing with a short warm-up and start you further along.',
  },
]

const STEPS = ['About you', 'Your keyboard', 'Your timing', 'Where to start']

// The decorative lane beside the welcome: a slow D minor phrase, the kind of thing the course leads to.
const n = (midi: number, start: number, dur: number, role: LaneNote['role']): LaneNote => ({
  midi,
  start,
  dur,
  role,
})
const LANE: LaneNote[] = [
  n(50, 0, 4, 'root'),
  n(57, 0, 4, 'fifth'),
  n(65, 0, 2, 'third'),
  n(69, 0, 1, 'melody'),
  n(67, 1, 1, 'melody'),
  n(65, 2, 1, 'melody'),
  n(64, 3, 1, 'melody'),
  n(48, 4, 4, 'root'),
  n(55, 4, 4, 'fifth'),
  n(62, 4, 2, 'third'),
  n(64, 5, 1, 'melody'),
  n(65, 6, 2, 'melody'),
  n(53, 8, 2, 'root'),
  n(60, 8, 2, 'fifth'),
  n(69, 8, 2, 'melody'),
]

/**
 * The first run (docs/03 Prologue): who you are, your keyboard, your timing, and where to start. Each step can be
 * done later, so nothing here ever traps the player.
 */
export function Welcome() {
  const navigate = useNavigate()
  const settings = useSettings()
  const step = Math.min(3, Math.max(0, settings.welcomeStep ?? 0))
  const go = (s: number) => settings.update({ welcomeStep: s })

  const finish = (to: string) => {
    settings.update({ onboarded: true, welcomeStep: undefined })
    void navigate({ to })
  }

  return (
    <div className="flex h-full flex-wrap bg-stage-50">
      <div className="app-drag fixed inset-x-0 top-0 h-9" />
      <section className="flex min-w-0 flex-[1_1_560px] flex-col gap-6 overflow-y-auto px-14 pt-16 pb-12">
        <div className="flex items-center gap-3">
          <Mark size={34} />
          <Wordmark />
        </div>
        <ol aria-label="Steps" className="m-0 flex list-none flex-wrap gap-2 p-0">
          {STEPS.map((label, i) => (
            <li
              key={label}
              aria-current={i === step ? 'step' : undefined}
              className={cn(
                'flex items-center gap-2 rounded-full border px-3 py-1 text-body-sm',
                i === step
                  ? 'border-brass/60 text-ink'
                  : i < step
                    ? 'border-line text-ink-muted'
                    : 'border-line text-ink-faint',
              )}
            >
              <span className="font-mono text-[12px]">{i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
        <div className="flex max-w-[640px] flex-col gap-5" data-welcome-step={step}>
          {step === 0 && <AboutYou onNext={() => go(1)} />}
          {step === 1 && <YourKeyboard onBack={() => go(0)} onNext={() => go(2)} />}
          {step === 2 && <YourTiming onBack={() => go(1)} onNext={() => go(3)} />}
          {step === 3 && (
            <WhereToStart
              level={settings.level ?? 'new'}
              onBack={() => go(2)}
              onFinish={finish}
              onWarmUp={() => {
                const c = settings.calibration
                settings.update({ onboarded: true, welcomeStep: undefined })
                useSession.getState().start(warmUpSession(), c ? [c.low, c.high] : [48, 72])
                void navigate({ to: '/play' })
              }}
            />
          )}
        </div>
      </section>
      <section
        aria-hidden="true"
        className="relative flex min-w-0 flex-[1_1_480px] flex-col justify-end overflow-hidden border-l border-line bg-stage-0"
      >
        {step === 1 ? (
          <div className="flex flex-1 flex-col justify-end gap-3 p-8">
            <p className="m-0 text-center font-display text-[19px] text-ink-muted italic">
              Press a few keys. They light up here.
            </p>
            <LiveKeyboard height={150} labels="c" />
          </div>
        ) : (
          <>
            <NoteLane low={48} high={72} notes={LANE} at={0.2} height={520} pxPerBeat={52} showBars={false} />
            <Keyboard
              low={48}
              high={72}
              keys={{
                50: { role: 'root', status: 'held' },
                57: { role: 'fifth', status: 'held' },
                65: { role: 'third', status: 'held' },
                69: { role: 'melody', status: 'held' },
              }}
              labels="none"
              height={130}
            />
          </>
        )}
      </section>
    </div>
  )
}

function Nav({ onBack, next, note }: { onBack?: () => void; next: React.ReactNode; note?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-4 pt-2">
      {onBack && (
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
      )}
      {next}
      {note && <span className="text-body-sm text-ink-muted">{note}</span>}
    </div>
  )
}

function AboutYou({ onNext }: { onNext: () => void }) {
  const { playerName, level, update } = useSettings()
  const [name, setName] = useState(playerName ?? '')
  return (
    <>
      <h1 className="m-0 font-display text-[48px]/[54px] font-medium">Welcome. Let’s get you playing.</h1>
      <p className="m-0 text-[17px]/[28px]">
        Keyline is here to make you comfortable at a MIDI keyboard: playing the chords you want, finding the
        melody you can hear in your head, and knowing which notes will give you the sound you are after. We
        won’t try to turn you into a concert pianist. Everything here is aimed at the moment you sit down in
        your DAW and want to play an idea in.
      </p>
      <p className="m-0 text-[17px]/[28px] text-ink-muted">
        Before we start, tell us a little about yourself, so the first lessons are neither too easy nor too
        hard.
      </p>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          update({ playerName: name.trim() || undefined, level: level ?? 'new' })
          onNext()
        }}
      >
        <div className="flex flex-col gap-2">
          <label className="text-label font-semibold text-ink-muted uppercase" htmlFor="player-name">
            What should we call you?
          </label>
          <input
            id="player-name"
            type="text"
            value={name}
            autoComplete="given-name"
            onChange={(e) => setName(e.target.value)}
            className="h-11 max-w-[360px] rounded-sm border border-line-control bg-stage-200 px-3 text-[16px] text-ink outline-none focus-visible:border-sky"
          />
        </div>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 text-label font-semibold text-ink-muted uppercase">
            Which sounds most like you?
          </legend>
          {LEVELS.map((l) => (
            <label
              key={l.value}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-md border px-4 py-3',
                (level ?? 'new') === l.value ? 'border-brass/60 bg-brass/8' : 'border-line bg-stage-100',
              )}
            >
              <input
                type="radio"
                name="level"
                value={l.value}
                checked={(level ?? 'new') === l.value}
                onChange={() => update({ level: l.value })}
                className="mt-1 accent-brass"
              />
              <span className="flex flex-col gap-0.5">
                <strong className="font-semibold">{l.title}</strong>
                <span className="text-body-sm text-ink-muted">{l.detail}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <Nav
          next={
            <Button type="submit" variant="primary" size="lg">
              Continue
            </Button>
          }
          note="Next, we’ll connect your keyboard. You can change your name later in Settings."
        />
      </form>
    </>
  )
}

function YourKeyboard({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const device = useDevice()
  const { calibration, middleC } = useSettings()
  const keys = keyCount(calibration?.low, calibration?.high)

  let status: string
  if (device.status === 'denied' || device.status === 'unsupported')
    status =
      'Keyline can’t reach MIDI on this computer right now. You can carry on without a keyboard and connect one later; Settings will help if it still doesn’t appear after a restart.'
  else if (!device.connected)
    status =
      'Plug in your MIDI keyboard now. Keyline finds it straight away, so there’s no need to restart. If it’s already plugged in, try a different USB port or cable.'
  else if (!calibration)
    status = `We found your ${device.name ?? 'keyboard'}. Now let’s measure it: you press the lowest key and then the highest, and from then on every exercise fits under your hands.`
  else
    status = `Your ${calibration.deviceName} has ${keys} keys, from ${noteName(calibration.low, middleC)} to ${noteName(calibration.high, middleC)}. Every exercise will fit inside that range. Press a few keys and you’ll see them light up on the right.`

  return (
    <>
      <h1 className="m-0 font-display text-[44px]/[50px] font-medium">Connect your keyboard</h1>
      <p className="m-0 text-[17px]/[28px]">{status}</p>
      <div className="flex flex-wrap items-center gap-4">
        <DeviceChip connected={device.connected} name={device.name} keys={keys} octave={device.octaveShift} />
        {device.inputs.length > 1 && (
          <Select
            label="Keyboard"
            value={device.activeInputId ?? ''}
            onChange={(id) => selectInput(id)}
            options={device.inputs.map((p) => ({ value: p.id, label: p.name }))}
          />
        )}
      </div>
      <p className="m-0 text-body-sm text-ink-muted">
        Keyline teaches on 25 keys, so a small keyboard like the MPK mini is all you need. A bigger one opens
        extra two-handed lessons later on.
      </p>
      <Nav
        onBack={onBack}
        next={
          <>
            {device.connected && (
              <Link
                to="/setup/calibrate"
                className={cn(buttonClass(calibration ? 'secondary' : 'primary', 'lg'), 'no-underline')}
              >
                {calibration ? 'Measure again' : 'Measure my keyboard'}
              </Link>
            )}
            <Button variant={calibration ? 'primary' : 'ghost'} size="lg" onClick={onNext}>
              {calibration ? 'Continue' : 'Do this later'}
            </Button>
          </>
        }
      />
    </>
  )
}

function YourTiming({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const measured = useSettings((s) => s.inputOffsetMs) !== undefined
  return (
    <>
      <h1 className="m-0 font-display text-[44px]/[50px] font-medium">Check your timing</h1>
      <p className="m-0 text-[17px]/[28px]">
        Every computer takes a moment to turn a key press into sound, and every player has their own sense of
        where the beat is. Play along with the clicks, pressing any key on each one, and Keyline will measure
        the small delay on your setup. Later, when lessons check your timing, they will allow for it, so you
        are judged on your playing and not on your sound card.
      </p>
      <TimingCheck />
      <Nav
        onBack={onBack}
        next={
          <Button variant={measured ? 'primary' : 'ghost'} size="lg" onClick={onNext}>
            {measured ? 'Continue' : 'Skip for now'}
          </Button>
        }
        note={measured ? undefined : 'You can do this any time from Settings.'}
      />
    </>
  )
}

function WhereToStart({
  level,
  onBack,
  onFinish,
  onWarmUp,
}: {
  level: Level
  onBack: () => void
  onFinish: (to: string) => void
  onWarmUp: () => void
}) {
  const name = useSettings((s) => s.playerName)
  const intro = name ? `You’re all set, ${name}.` : 'You’re all set.'
  if (level === 'new')
    return (
      <>
        <h1 className="m-0 font-display text-[44px]/[50px] font-medium">{intro}</h1>
        <p className="m-0 text-[17px]/[28px]">
          Your first stop is the Crash Course, chapter 1: the keyboard map. It takes about five minutes and
          teaches you how to find any note, which is exactly what the first playing lesson asks of you. From
          then on the course tells you when a chapter is worth reading before a lesson, so theory and playing
          grow together.
        </p>
        <Nav
          onBack={onBack}
          next={
            <>
              <Button variant="primary" size="lg" onClick={() => onFinish('/theory/cc.1')}>
                Read chapter 1
              </Button>
              <Button variant="ghost" size="lg" onClick={() => onFinish('/')}>
                Go to Today
              </Button>
            </>
          }
        />
      </>
    )
  if (level === 'theory')
    return (
      <>
        <h1 className="m-0 font-display text-[44px]/[50px] font-medium">{intro}</h1>
        <p className="m-0 text-[17px]/[28px]">
          Since you know some theory already, take the placement test. It asks two quick questions about each
          Crash Course chapter, and any chapter you answer both questions for is marked as known, so the
          lessons that need it open straight away. If you aren’t sure of an answer, say so: guessing only
          sends you past things you would enjoy learning properly.
        </p>
        <Nav
          onBack={onBack}
          next={
            <>
              <Button variant="primary" size="lg" onClick={() => onFinish('/theory/placement')}>
                Take the placement test
              </Button>
              <Button variant="ghost" size="lg" onClick={() => onFinish('/')}>
                Skip it for now
              </Button>
            </>
          }
        />
      </>
    )
  return (
    <>
      <h1 className="m-0 font-display text-[44px]/[50px] font-medium">{intro}</h1>
      <p className="m-0 text-[17px]/[28px]">
        Since you can already play a little, let’s find out how much. The warm-up plays the final check from
        each lesson in Act I, one after another: notes, touch, scales and short melodies. Every lesson whose
        check you play to the two-star standard is marked complete, so the course starts you after it. It
        takes about ten minutes, and the lane waits for you, so take each one at your own pace.
      </p>
      <p className="m-0 text-[17px]/[28px] text-ink-muted">
        Afterwards, the placement test does the same for the theory chapters. You’ll find it under Theory.
      </p>
      <Nav
        onBack={onBack}
        next={
          <>
            <Button variant="primary" size="lg" icon="play" onClick={onWarmUp}>
              Start the warm-up
            </Button>
            <Button variant="ghost" size="lg" onClick={() => onFinish('/')}>
              Skip it, start from the beginning
            </Button>
          </>
        }
      />
    </>
  )
}
