import { useNavigate } from '@tanstack/react-router'
import { AnimatePresence } from 'motion/react'
import { useState } from 'react'
import { audio } from '@/audio/engine'
import { CueCinematic } from '@/components/game/CueCinematic'
import { Keyboard } from '@/components/music/Keyboard'
import { LiveKeyboard } from '@/components/music/LiveKeyboard'
import { type LaneNote, NoteLane } from '@/components/music/NoteLane'
import { Mark, Wordmark } from '@/components/shell/Brand'
import { DeviceChip } from '@/components/shell/DeviceChip'
import { Button } from '@/components/ui/Button'
import { hookSession } from '@/content/hook'
import { warmUpSession } from '@/content/session'
import { takeFor } from '@/engine/film'
import { cn } from '@/lib/cn'
import { keyCount, useDevice } from '@/stores/device'
import { useFilm } from '@/stores/film'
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

const STEPS = ['Welcome', 'Your first notes', 'Your film', 'Where to start']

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
          {step === 0 && <Greeting onNext={() => go(1)} onSkip={() => finish('/')} />}
          {step === 1 && (
            <FirstNotes
              onSkip={() => go(2)}
              onPlay={() => {
                const c = settings.calibration
                useSession.getState().start(hookSession(), c ? [c.low, c.high] : [48, 72])
                void navigate({ to: '/play' })
              }}
            />
          )}
          {step === 2 && <YourFilm onNext={() => go(3)} />}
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

function Greeting({ onNext, onSkip }: { onNext: () => void; onSkip: () => void }) {
  const { playerName, update } = useSettings()
  const [name, setName] = useState(playerName ?? '')
  return (
    <>
      <h1 className="m-0 font-display text-[48px]/[54px] font-medium">Welcome. Let’s get you playing.</h1>
      <p className="m-0 text-[17px]/[28px]">
        Keyline is here to make you comfortable at a MIDI keyboard: playing the chords you want, finding the
        melody you can hear in your head, and knowing which notes will give you the sound you are after. There
        is no set-up first. In a moment you will play four notes.
      </p>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          update({ playerName: name.trim() || undefined })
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
        <Nav
          next={
            <>
              <Button type="submit" variant="primary" size="lg">
                Continue
              </Button>
              <Button type="button" variant="ghost" size="lg" onClick={onSkip}>
                Skip set-up
              </Button>
            </>
          }
          note="You can change your name later in Settings. Skipping goes straight to Today."
        />
      </form>
    </>
  )
}

function FirstNotes({ onPlay, onSkip }: { onPlay: () => void; onSkip: () => void }) {
  const calibration = useSettings((s) => s.calibration)
  const device = useDevice()
  const status =
    device.status === 'denied' || device.status === 'unsupported'
      ? 'Keyline can’t reach MIDI on this computer right now, so you will click the keys on screen. You can connect a keyboard later from Settings.'
      : device.connected
        ? `We found your ${device.name ?? 'keyboard'}. Press a few keys and watch them light up on the right.`
        : 'Plug in your MIDI keyboard and it appears here straight away. Without one, you can click the keys on screen.'
  return (
    <>
      <h1 className="m-0 font-display text-[44px]/[50px] font-medium">Your first notes</h1>
      <p className="m-0 text-[17px]/[28px]">
        Four notes will reach the line, one after another. Play each as it arrives and a warm chord sounds
        underneath. The music waits for you, and nothing is marked.
      </p>
      <p className="m-0 text-[17px]/[28px] text-ink-muted">{status}</p>
      <div className="flex flex-wrap items-center gap-4">
        <DeviceChip
          connected={device.connected}
          name={device.name}
          keys={keyCount(calibration?.low, calibration?.high)}
          octave={device.octaveShift}
        />
      </div>
      <Nav
        next={
          <>
            <Button variant="primary" size="lg" icon="play" onClick={onPlay}>
              Play four notes
            </Button>
            <Button variant="ghost" size="lg" onClick={onSkip}>
              Skip
            </Button>
          </>
        }
      />
    </>
  )
}

function YourFilm({ onNext }: { onNext: () => void }) {
  const { level, update, playerName } = useSettings()
  const firstTake = useFilm((s) => takeFor(s.takes, '1', 'opening', 'first'))
  // The title card that opens the film, once, as the first take is shown.
  const [card, setCard] = useState(Boolean(firstTake))
  const hear = () => {
    if (!firstTake) return
    const beat = 60 / firstTake.tempo
    audio.playPassage(
      firstTake.notes.map((n) => ({ midi: n.midi, start: n.start * beat, dur: n.dur * beat })),
    )
  }
  return (
    <>
      <AnimatePresence>
        {card && <CueCinematic title="Your film begins" label="Reel one" onDone={() => setCard(false)} />}
      </AnimatePresence>
      <h1 className="m-0 font-display text-[44px]/[50px] font-medium">
        {firstTake ? 'That is the opening of your film.' : 'Tell us about yourself'}
      </h1>
      {firstTake ? (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[17px]/[28px]">
            {playerName ? `${playerName}, you` : 'You'} just played the first line of the score. Keyline keeps
            it: as you learn, the film grows around it, and the instruments you earn will play it back.
          </p>
          <div>
            <Button variant="secondary" icon="play" onClick={hear}>
              Hear it back
            </Button>
          </div>
        </div>
      ) : (
        <p className="m-0 text-[17px]/[28px]">
          Tell us a little about yourself, so the first lessons are neither too easy nor too hard.
        </p>
      )}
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
          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              update({ level: level ?? 'new' })
              onNext()
            }}
          >
            Continue
          </Button>
        }
        note="Keyboard measuring and the timing check come later, the first time a lesson needs them."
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
