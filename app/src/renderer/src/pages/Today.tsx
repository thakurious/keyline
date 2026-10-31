import { Link, useNavigate } from '@tanstack/react-router'
import { useCampaign } from '@/app/useProgressView'
import { LevelBar, MasteryBadge, Streak, type StreakDay, type Tier } from '@/components/game/rewards'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { SetupNotice } from '@/components/setup/SetupNotice'
import { ChapterRow } from '@/components/theory/reading'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonClass } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { actOf } from '@/content'
import { generate } from '@/engine/generators'
import { keyName, parseKey } from '@/engine/theory/key'
import { cn } from '@/lib/cn'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

// Sample data for the panels that progress tracking fills in build step 6.
const SAMPLE = {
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
  { title: 'Learn', detail: 'Your next mission', state: 'now' },
  {
    title: 'Apply',
    detail: 'Play the lesson’s progression into a string pad, the way you would in a session.',
    state: 'next',
  },
] as const

export function Today() {
  const { goal, streak, level, weakSpots } = SAMPLE
  const navigate = useNavigate()
  const calibration = useSettings((s) => s.calibration)
  const markChapterKnown = useProgress((s) => s.markChapterKnown)
  const { status } = useCampaign()
  const next = status.find((s) => s.state === 'current') ?? status.find((s) => s.needsChapter)
  const mission = next?.mission
  const act = mission && actOf(mission)
  const range: [number, number] = calibration ? [calibration.low, calibration.high] : [48, 72]

  // A glimpse of the first thing the mission asks for, drawn on the player's own keyboard.
  const firstItem = mission?.items[0]
  const preview = firstItem ? generate(firstItem.spec, { range, seed: 1 }).targets[0] : undefined
  const previewKeys: Partial<Record<number, KeyState>> = {}
  if (preview && !firstItem?.spec.kind.match(/echo|findNotes/)) {
    for (const n of preview.notes) previewKeys[n.midi] = { role: n.role ?? 'melody', label: n.label }
  }
  const keys = mission ? [mission.home, ...(mission.apply ?? [])].filter((k): k is string => Boolean(k)) : []
  const open = () => mission && navigate({ to: '/mission/$missionId', params: { missionId: mission.id } })
  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        eyebrow={new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(
          new Date(),
        )}
        title="Good evening"
        intro="Your next mission is below. Take it slowly and aim for clean playing rather than speed; the stars follow accuracy."
        aside={<Badge tone="warning">Streak, rank and challenges are sample data</Badge>}
      />

      <SetupNotice />

      <section className="grid grid-cols-[repeat(auto-fit,minmax(340px,1fr))] items-start gap-6">
        <div className="col-span-2 flex min-w-0 flex-col gap-5 rounded-lg border border-[color-mix(in_oklab,var(--color-brass)_30%,var(--color-line))] bg-[radial-gradient(120%_140%_at_100%_0%,color-mix(in_oklab,var(--color-brass)_12%,var(--color-stage-100))_0%,var(--color-stage-100)_55%)] p-7">
          {mission ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="sky">Up next</Badge>
                <span className="text-body-sm text-ink-muted">
                  {mission.id} · {act?.id === 0 ? 'Prologue' : `Act ${act?.id}`} · {act?.title}
                </span>
              </div>
              <h2 className="m-0 font-display text-[34px]/10 font-medium">{mission.title}</h2>
              <p className="m-0 max-w-[64ch] text-[16px]/[26px]">{mission.intro[0]}</p>
              {Object.keys(previewKeys).length > 0 && (
                <Keyboard
                  low={range[0]}
                  high={range[1]}
                  keys={previewKeys}
                  labels="active"
                  height={112}
                  className="overflow-hidden rounded-sm"
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <Badge icon="clock">{mission.minutes} min</Badge>
                  {keys.map((k) => (
                    <Badge key={k}>{keyName(parseKey(k))}</Badge>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {next?.needsChapter && (
                    <Button variant="ghost" onClick={() => markChapterKnown(next.needsChapter as number)}>
                      I already know chapter {next.needsChapter}
                    </Button>
                  )}
                  <Link to="/course" className={cn(buttonClass('ghost'), 'no-underline')}>
                    See the course
                  </Link>
                  <button type="button" onClick={() => void open()} className={buttonClass('primary', 'lg')}>
                    {mission.kind === 'setup' ? 'Set up' : 'Open mission'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Badge tone="success">All caught up</Badge>
              <h2 className="m-0 font-display text-[34px]/10 font-medium">
                Every written mission is complete
              </h2>
              <p className="m-0 max-w-[64ch] text-[16px]/[26px]">
                The next Acts arrive with later content. Until then, the key map is the best place to spend
                your time: pick a dim key and drill its core set.
              </p>
            </>
          )}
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
