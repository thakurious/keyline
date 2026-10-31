import { Link, useNavigate } from '@tanstack/react-router'
import { LevelBar, MasteryBadge, Streak, type StreakDay, type Tier } from '@/components/game/rewards'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { SetupNotice } from '@/components/setup/SetupNotice'
import { ChapterRow } from '@/components/theory/reading'
import { Badge } from '@/components/ui/Badge'
import { buttonClass } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { PREVIEW_LESSON } from '@/content/preview'
import { cn } from '@/lib/cn'
import { useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

// Sample data until lessons and progress tracking are built (build steps 5 and 6).
const SAMPLE = {
  nextLesson: {
    track: 'Track 3 · Diatonic Harmony · Unit 1 · Lesson 3.3',
    title: 'First inversion: smoother moves',
    intro:
      'So far you have played every chord with its root at the bottom. That works, but it makes your hand jump from place to place. In this lesson you will learn to turn a chord over so its third sits at the bottom, and you will hear how much more smoothly one chord leads into the next. This is how a string section moves between chords, and once it is in your hand you will do it without thinking.',
    keys: {
      54: { role: 'third', label: '3', finger: 1 },
      57: { role: 'fifth', label: '5', finger: 2 },
      62: { role: 'root', label: 'R', finger: 5 },
    } satisfies Record<number, KeyState>,
  },
  goal: { used: 18, budget: 30 },
  streak: {
    days: 23,
    best: 41,
    week: ['done', 'done', 'frozen', 'done', 'done', 'today', null] as StreakDay[],
  },
  level: { level: 14, rank: 'Arranger', nextRank: 'Orchestrator', xp: 2340, next: 3000 },
  weakSpots: [
    { name: 'vii° in B♭ major', notes: 'A C E♭', tier: 'bronze' },
    { name: 'iii in E major', notes: 'G♯ B D♯', tier: 'bronze' },
    { name: 'Second inversion, any key', notes: '', tier: 'none' },
  ] satisfies { name: string; notes: string; tier: Tier }[],
}

const SESSION_STEPS = [
  { title: 'Warm-up review', detail: '12 chords from earlier lessons. Done, all clean.', state: 'done' },
  { title: 'Learn', detail: 'First inversion: smoother moves', state: 'now' },
  {
    title: 'Apply',
    detail: 'Play the lesson’s progression into a string pad, the way you would in a session.',
    state: 'next',
  },
] as const

export function Today() {
  const { nextLesson, goal, streak, level, weakSpots } = SAMPLE
  const navigate = useNavigate()
  const calibration = useSettings((s) => s.calibration)
  const startLesson = () => {
    useSession.getState().start(PREVIEW_LESSON, calibration ? [calibration.low, calibration.high] : [48, 72])
    void navigate({ to: '/play' })
  }
  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        eyebrow={new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(
          new Date(),
        )}
        title="Good evening"
        intro="Yesterday you got first-inversion chords clean in G major. Today we take the same idea into D major, where the F♯ changes the shape of your hand a little. Your warm-up is already done, so you can go straight into the lesson."
        aside={<Badge tone="warning">Sample data</Badge>}
      />

      <SetupNotice />

      <section className="grid grid-cols-[repeat(auto-fit,minmax(340px,1fr))] items-start gap-6">
        <div className="col-span-2 flex min-w-0 flex-col gap-5 rounded-lg border border-[color-mix(in_oklab,var(--color-brass)_30%,var(--color-line))] bg-[radial-gradient(120%_140%_at_100%_0%,color-mix(in_oklab,var(--color-brass)_12%,var(--color-stage-100))_0%,var(--color-stage-100)_55%)] p-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="sky">Up next</Badge>
            <span className="text-body-sm text-ink-muted">{nextLesson.track}</span>
          </div>
          <h2 className="m-0 font-display text-[34px]/10 font-medium">{nextLesson.title}</h2>
          <p className="m-0 max-w-[64ch] text-[16px]/[26px]">{nextLesson.intro}</p>
          <Keyboard
            keys={nextLesson.keys}
            labels="active"
            height={112}
            className="overflow-hidden rounded-sm"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Badge icon="clock">14 min</Badge>
              <Badge>Wait mode</Badge>
              <Badge>D major</Badge>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/theory" className={cn(buttonClass('ghost'), 'no-underline')}>
                Read about inversions first
              </Link>
              <button type="button" onClick={startLesson} className={buttonClass('primary', 'lg')}>
                Start lesson
              </button>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-5 rounded-md border border-line bg-stage-100 p-6">
          <div className="flex items-center gap-5">
            <ProgressRing value={goal.used} max={goal.budget} valueText={`${goal.used}m`} label="Today" />
            <div className="flex flex-col gap-1">
              <div className="text-heading font-semibold">Today’s session</div>
              <div className="text-body-sm text-ink-muted">
                {goal.used} of your {goal.budget} minutes. About {goal.budget - goal.used} minutes of new
                material is left for today.
              </div>
            </div>
          </div>
          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {SESSION_STEPS.map((s, i) => (
              <li key={s.title} className="flex items-start gap-3">
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-full font-mono text-[12px] font-semibold',
                    s.state === 'done' && 'bg-brass text-on-brass',
                    s.state === 'now' && 'bg-sky text-on-brass',
                    s.state === 'next' &&
                      'bg-stage-0 text-ink-muted shadow-[inset_0_0_0_1.5px_var(--color-line-control)]',
                  )}
                >
                  {i + 1}
                </span>
                <div>
                  <div className="font-semibold">{s.title}</div>
                  <div className="text-body-sm text-ink-muted">{s.detail}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="m-0 border-t border-line-soft pt-3 text-body-sm text-ink-muted">
            When your new-material time runs out, Practice stays open. Repeating what you learned today is the
            best use of any extra time.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-6">
        <Panel eyebrow="Streak">
          <Streak {...streak} />
        </Panel>
        <Panel eyebrow="Rank">
          <LevelBar {...level} />
        </Panel>
        <Panel eyebrow="Read before Unit 2">
          <ChapterRow
            number="11"
            title="How chords pull towards home"
            summary="Why some chords feel restful and others make you want to move on."
            minutes={9}
            unlocks="Unit 2"
          />
        </Panel>
      </section>

      <section className="grid grid-cols-[repeat(auto-fit,minmax(340px,1fr))] gap-6">
        <Panel eyebrow="Weekly challenge" title="The IV chord in every key">
          <p className="m-0 text-ink-muted">
            This week, play the IV chord in all twelve major keys in wait mode, without a wrong note. Take
            your time over it. A clean F♯ major teaches your hands far more than a fast C major.
          </p>
          <ProgressBar value={7} max={12} label="Keys cleared" showValue valueText="7 / 12" />
        </Panel>
        <Panel eyebrow="Worth another look" title="Your weak spots">
          <p className="m-0 text-ink-muted">
            These came up in your reviews more than once. None of them are hard. They just need a few slow,
            careful repetitions.
          </p>
          <div className="flex flex-col gap-2.5">
            {weakSpots.map((w) => (
              <div key={w.name} className="flex items-center gap-3">
                <span className="flex-1">
                  {w.name} <span className="font-mono text-[12px] text-ink-faint">{w.notes}</span>
                </span>
                <MasteryBadge tier={w.tier} />
                <Link to="/practice" className={cn(buttonClass('secondary', 'sm'), 'no-underline')}>
                  Practise
                </Link>
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </div>
  )
}
