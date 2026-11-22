import { Link, useNavigate } from '@tanstack/react-router'
import { type ReactNode, useState } from 'react'
import { audio, useAudio } from '@/audio/engine'
import { INSTRUMENTS } from '@/audio/instruments'
import { playUiSound } from '@/audio/ui-sounds'
import { isUnlocked } from '@/audio/unlocks'
import { LiveKeyboard } from '@/components/music/LiveKeyboard'
import { About } from '@/components/settings/About'
import { NavPreview } from '@/components/settings/NavPreview'
import { TimingCheck } from '@/components/setup/TimingCheck'
import { DeviceChip } from '@/components/shell/DeviceChip'
import { NAV_STYLES } from '@/components/shell/nav'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonClass } from '@/components/ui/Button'
import { ChoiceCard } from '@/components/ui/choices'
import { SegmentedControl, Select, Slider, Switch, TextField } from '@/components/ui/inputs'
import { cn } from '@/lib/cn'
import { scrollBehaviour } from '@/lib/motion'
import { type MiddleC, noteName } from '@/lib/music'
import { isLoopbackPort } from '@/midi/devices'
import { resetOctaveShift, selectInput } from '@/midi/service'
import { keyCount, useDevice } from '@/stores/device'
import { usePractice } from '@/stores/practice'
import { useProgress } from '@/stores/progress'
import { type KeyLabels, type MotionSetting, type TimingWindow, useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

function Section({
  id,
  title,
  aside,
  children,
}: {
  id: string
  title: string
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <section
      id={id}
      className="flex scroll-mt-4 flex-col gap-5 rounded-md border border-line bg-stage-100 p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 text-heading-lg font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function Row({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm bg-stage-0 px-4 py-3.5 text-body">
      {children}
    </div>
  )
}

const SECTIONS = [
  ['midi', 'Keyboard and MIDI'],
  ['sound', 'Sound'],
  ['navigation', 'Navigation'],
  ['time', 'Daily time'],
  ['grading', 'Lessons and grading'],
  ['data', 'Profile and data'],
  ['about', 'About'],
] as const

export function Settings() {
  const navigate = useNavigate()
  const s = useSettings()
  const device = useDevice()
  const audioState = useAudio()
  const progress = useProgress()
  const [confirm, setConfirm] = useState<'settings' | 'progress'>()
  const [dataMessage, setDataMessage] = useState<string>()

  const cal = s.calibration
  const keys = keyCount(cal?.low, cal?.high)
  const statusText = {
    starting: 'Looking for MIDI devices…',
    ready: device.connected
      ? undefined
      : 'No keyboard found. Plug it in and it will appear here straight away.',
    unsupported: 'This build of Keyline cannot use MIDI.',
    denied: 'Keyline was not allowed to use MIDI. Restart the app to try again.',
  }[device.status]

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader title="Settings" />
      <div className="flex flex-wrap items-start gap-8">
        <nav aria-label="Settings sections" className="sticky top-2 flex w-50 flex-col gap-0.5">
          {SECTIONS.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault()
                document.getElementById(id)?.scrollIntoView({ behavior: scrollBehaviour() })
              }}
              className="rounded-sm px-3 py-2 text-body font-medium text-ink-muted no-underline hover:bg-stage-100 hover:text-ink"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="flex min-w-0 max-w-reading grow-999 basis-130 flex-col gap-5">
          <Section
            id="midi"
            title="Keyboard and MIDI"
            aside={
              <DeviceChip
                connected={device.connected}
                name={device.name}
                keys={keys}
                octave={device.octaveShift}
              />
            }
          >
            {statusText && <p className="m-0 text-body text-ink-muted">{statusText}</p>}
            <div className="grid grid-fit-sm gap-5">
              <Select
                label="MIDI input"
                options={
                  device.inputs.filter((p) => !isLoopbackPort(p.name) || p.id === device.activeInputId).length
                    ? device.inputs
                        .filter((p) => !isLoopbackPort(p.name) || p.id === device.activeInputId)
                        .map((p) => ({ value: p.id, label: p.name }))
                    : [{ value: '', label: 'No keyboard found' }]
                }
                value={device.activeInputId ?? ''}
                onChange={(id) => id && selectInput(id)}
              />
              <Select
                label="MIDI output (optional)"
                options={[
                  { value: '', label: 'Off' },
                  ...device.outputs.map((p) => ({ value: p.name, label: p.name })),
                ]}
                value={s.thruOutputName ?? ''}
                onChange={(name) => s.update({ thruOutputName: name || undefined })}
              />
            </div>
            <p className="m-0 -mt-2 text-body-sm text-ink-muted">
              The output sends everything you play on to another program, for example a virtual MIDI port into
              your DAW so you can practise with your own sounds.
            </p>

            <Row>
              <span>
                {cal
                  ? `${keys} keys, ${noteName(cal.low, s.middleC)} to ${noteName(cal.high, s.middleC)}, measured on your ${cal.deviceName} on ${new Date(cal.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.`
                  : 'Your keyboard hasn’t been measured yet. It takes ten seconds.'}
              </span>
              <Link
                to="/setup/calibrate"
                className={cn(buttonClass(cal ? 'secondary' : 'primary', 'sm'), 'no-underline')}
              >
                {cal ? 'Measure again' : 'Measure my keyboard'}
              </Link>
            </Row>

            {cal && device.octaveShift !== 0 && (
              <Row>
                <span>
                  Your octave buttons are set {device.octaveShift > 0 ? 'up' : 'down'} by{' '}
                  {Math.abs(device.octaveShift)} {Math.abs(device.octaveShift) === 1 ? 'octave' : 'octaves'}.
                  Lessons will tell you when a passage needs that.
                </span>
                <Button size="sm" variant="ghost" onClick={resetOctaveShift}>
                  I’ve reset them
                </Button>
              </Row>
            )}

            <div className="flex flex-col gap-2">
              <span className="text-body-sm font-semibold text-ink-muted">Try it</span>
              <LiveKeyboard height={120} className="overflow-hidden rounded-sm" />
              <span className="text-body-sm text-ink-muted">
                Play anything. The keys you press light up here, and you should hear them straight away.
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-body-sm font-semibold text-ink-muted">Timing</span>
              <TimingCheck />
            </div>

            <SegmentedControl
              label="Middle C naming"
              options={[
                { value: '3', label: 'C3', detail: 'Ableton, Logic, Cubase' },
                { value: '4', label: 'C4', detail: 'Scientific' },
                { value: '5', label: 'C5', detail: 'FL Studio' },
              ]}
              value={`${s.middleC}`}
              onChange={(v) => s.update({ middleC: Number(v) as MiddleC })}
            />
          </Section>

          <Section
            id="sound"
            title="Sound"
            aside={
              audioState.loading ? (
                <Badge tone="sky">Loading instrument…</Badge>
              ) : audioState.error ? (
                <Badge tone="danger">Sound problem</Badge>
              ) : null
            }
          >
            <div className="grid grid-fit-sm items-end gap-5">
              <Select
                label="Instrument"
                options={INSTRUMENTS.filter((i) => isUnlocked(i.id, progress.snapshot)).map((i) => ({
                  value: i.id,
                  label: `${i.label} · ${i.family}`,
                }))}
                value={s.instrument}
                onChange={(instrument) => s.update({ instrument })}
              />
              <Button icon="volume" onClick={() => audio.playChord([60, 64, 67, 72])}>
                Hear a C major chord
              </Button>
            </div>
            {INSTRUMENTS.some((i) => !isUnlocked(i.id, progress.snapshot)) && (
              <p className="m-0 text-body-sm text-ink-muted">
                {INSTRUMENTS.filter((i) => !isUnlocked(i.id, progress.snapshot)).length} more instruments are
                still to earn.{' '}
                <Link to="/orchestra" className="text-sky-300 underline">
                  See how in the Orchestra
                </Link>
                .
              </p>
            )}
            {audioState.error && <p className="m-0 text-body text-danger">{audioState.error}</p>}
            <div className="grid grid-fit-sm items-end gap-5">
              <SegmentedControl<MotionSetting>
                label="Motion"
                hint="Reduced keeps the falling notes but drops glows and pulses. Minimal shows every change at once."
                options={[
                  { value: 'full', label: 'Full' },
                  { value: 'reduced', label: 'Reduced' },
                  { value: 'minimal', label: 'Minimal' },
                ]}
                value={s.motion}
                onChange={(motion) => s.update({ motion })}
              />
              <Switch
                label="Small sounds for rewards"
                checked={s.uiSounds}
                onChange={(uiSounds) => {
                  s.update({ uiSounds })
                  if (uiSounds) playUiSound('unlock')
                }}
              />
            </div>
            <div className="grid grid-fit-sm gap-5">
              <Slider
                label="Instrument volume"
                value={Math.round(s.volume * 100)}
                onChange={(v) => s.update({ volume: v / 100 })}
                format={(v) => `${v}%`}
              />
              <Slider
                label="Metronome volume"
                value={Math.round(s.metronomeVolume * 100)}
                onChange={(v) => s.update({ metronomeVolume: v / 100 })}
                format={(v) => `${v}%`}
              />
            </div>
            <p className="m-0 text-body-sm text-ink-muted">
              Lessons may switch instrument to suit what you are playing, for example celli for a bass pass.
              Your choice here is used everywhere else.
              {audioState.outputLatencyMs !== undefined &&
                ` Your sound card adds about ${Math.round(audioState.outputLatencyMs)} ms of delay.`}
            </p>
          </Section>

          <Section id="navigation" title="Navigation">
            <p className="m-0 text-body text-ink-muted">
              How you move between screens. You can change it whenever you like, and Ctrl K (⌘K on a Mac)
              jumps to any screen in all three.
            </p>
            <fieldset className="m-0 grid grid-cols-3 gap-3 border-0 p-0">
              <legend className="sr-only">Navigation</legend>
              {NAV_STYLES.map((n) => (
                <ChoiceCard
                  key={n.id}
                  name="navigation"
                  selected={s.navStyle === n.id}
                  onChange={() => s.update({ navStyle: n.id })}
                  title={n.name}
                  description={n.description}
                >
                  <NavPreview style={n.id} />
                </ChoiceCard>
              ))}
            </fieldset>
          </Section>

          <Section id="time" title="Daily time">
            <Slider
              label="New material each day"
              min={20}
              max={60}
              step={5}
              value={s.dailyBudgetMin}
              onChange={(dailyBudgetMin) => s.update({ dailyBudgetMin })}
              format={(v) => `${v} min`}
              ticks={['20', '30', '40', '50', '60']}
            />
            <p className="m-0 text-body-lg">
              This is how much of each day goes on new lessons and chapters. We suggest 30 minutes. New ideas
              need time between sessions to settle, and more than an hour of new material in one day tends to
              slip away by the next morning. When you reach your limit, Practice and Review stay open for as
              long as you like, and that is the best way to spend extra time.
            </p>
          </Section>

          <Section id="grading" title="Lessons and grading">
            <SegmentedControl<TimingWindow>
              label="Timing window in tempo mode"
              options={[
                { value: 'relaxed', label: 'Relaxed', detail: '±120\u00a0ms' },
                { value: 'standard', label: 'Standard', detail: '±80\u00a0ms' },
                { value: 'tight', label: 'Tight', detail: '±40\u00a0ms' },
              ]}
              value={s.timingWindow}
              onChange={(timingWindow) => s.update({ timingWindow })}
              hint="How early or late a note can be and still count as on time. Wrong notes are always wrong, whatever you choose here."
            />
            <SegmentedControl<KeyLabels>
              label="Note names on the keys"
              options={[
                { value: 'none', label: 'None' },
                { value: 'c', label: 'C only' },
                { value: 'all', label: 'All notes' },
              ]}
              value={s.keyLabels}
              onChange={(keyLabels) => s.update({ keyLabels })}
            />
            <div className="flex flex-col gap-3">
              <Switch
                label="Left-hand mode: finger and name scales for the left hand"
                checked={s.leftHand}
                onChange={(leftHand) => {
                  s.update({ leftHand })
                  usePractice.getState().update({ hand: leftHand ? 'left' : 'right' })
                }}
              />
              <Switch
                label="Show finger numbers"
                checked={s.showFingers}
                onChange={(showFingers) => s.update({ showFingers })}
              />
              <Switch
                label="Grade how hard I play (velocity) in lessons about dynamics"
                checked={s.gradeVelocity}
                onChange={(gradeVelocity) => s.update({ gradeVelocity })}
              />
              <Switch
                label="Colour-blind-friendly note colours"
                checked={s.colourBlindNotes}
                onChange={(colourBlindNotes) => s.update({ colourBlindNotes })}
              />
            </div>
          </Section>

          <Section id="data" title="Profile and data">
            <div className="flex flex-wrap items-end gap-3">
              <TextField
                label="Your name"
                className="w-65"
                value={s.playerName ?? ''}
                placeholder="What should we call you?"
                onChange={(e) => s.update({ playerName: e.target.value || undefined })}
              />
              <Button
                variant="ghost"
                onClick={() => {
                  s.update({ onboarded: false, welcomeStep: 0 })
                  void navigate({ to: '/welcome' })
                }}
              >
                Run the welcome again
              </Button>
            </div>
            <p className="m-0 text-body text-ink-muted">
              Everything stays on this computer. Keyline works entirely offline and never sends your progress
              anywhere. A backup is a single file you can keep anywhere, or use to move your progress to
              another computer.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                icon="download"
                onClick={async () => {
                  const r = await progress.backup()
                  setDataMessage(r.saved ? `Saved to ${r.path}.` : undefined)
                }}
              >
                Back up my progress
              </Button>
              <Button
                icon="upload"
                onClick={async () => {
                  const r = await progress.restore()
                  setDataMessage(r.restored ? 'Your progress has been restored.' : r.error)
                }}
              >
                Restore from a backup
              </Button>
            </div>
            {dataMessage && <p className="m-0 text-body-sm text-ink-muted">{dataMessage}</p>}
            <div className="flex flex-wrap items-center gap-3 border-t border-line-soft pt-4">
              {confirm === 'progress' ? (
                <>
                  <span className="text-body">
                    Delete every mission, skill, streak and achievement? Back up first if you might want them
                    back.
                  </span>
                  <Button
                    variant="danger"
                    onClick={async () => {
                      await progress.reset()
                      setConfirm(undefined)
                      setDataMessage('Your progress has been reset.')
                    }}
                  >
                    Yes, reset progress
                  </Button>
                  <Button variant="ghost" onClick={() => setConfirm(undefined)}>
                    Cancel
                  </Button>
                </>
              ) : confirm === 'settings' ? (
                <>
                  <span className="text-body">
                    Reset every setting, including your keyboard measurement? Your progress and what you
                    bought for the Studio are not affected.
                  </span>
                  <Button
                    variant="danger"
                    onClick={() => {
                      s.reset()
                      setConfirm(undefined)
                    }}
                  >
                    Yes, reset settings
                  </Button>
                  <Button variant="ghost" onClick={() => setConfirm(undefined)}>
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="danger" onClick={() => setConfirm('settings')}>
                    Reset settings
                  </Button>
                  <Button variant="danger" onClick={() => setConfirm('progress')}>
                    Reset progress
                  </Button>
                </>
              )}
            </div>
          </Section>

          <Section id="about" title="About Keyline">
            <About />
          </Section>
        </div>
      </div>
    </div>
  )
}
