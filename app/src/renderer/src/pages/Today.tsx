import { ACHIEVEMENTS } from '@shared/achievements'
import type { DailyTask } from '@shared/progress'
import { computeStreak, levelFor, rankFor } from '@shared/rules'
import { keyTerritory, nextKeyToClaim, territoryCount } from '@shared/territory'
import { Link, useNavigate } from '@tanstack/react-router'
import { useCampaign, useWeekly } from '@/app/useProgressView'
import { INSTRUMENTS } from '@/audio/instruments'
import { newInstruments } from '@/audio/unlocks'
import { NextUpCard } from '@/components/game/NextUp'
import { AchievementCard, LevelBar, MasteryBadge, Streak } from '@/components/game/rewards'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { useNaming } from '@/components/music/useNaming'
import { SetupNotice } from '@/components/setup/SetupNotice'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonClass } from '@/components/ui/Button'
import { Icon, type IconName } from '@/components/ui/Icon'
import { Panel } from '@/components/ui/Panel'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { actLabel, actOf } from '@/content'
import { skillSession } from '@/content/session'
import { chapterHead } from '@/content/theory'
import { conceptById, skillId } from '@/engine/concepts'
import { generate } from '@/engine/generators'
import { optionalReads } from '@/engine/reads'
import { dueSkills, skillLabel } from '@/engine/review'
import { keyName, parseKey, ringOf } from '@/engine/theory/key'
import { WEEKLY_XP } from '@/engine/weekly'
import { cn } from '@/lib/cn'
import { localDate } from '@/lib/dates'
import { useProgress } from '@/stores/progress'
import { type SessionConfig, useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

function greeting(): string {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export function Today() {
  const naming = useNaming()
  const navigate = useNavigate()
  const calibration = useSettings((s) => s.calibration)
  const budget = useSettings((s) => s.dailyBudgetMin)
  const playerName = useSettings((s) => s.playerName)
  const seenInstruments = useSettings((s) => s.seenInstruments)
  const snapshot = useProgress((s) => s.snapshot)
  const markChapterKnown = useProgress((s) => s.markChapterKnown)
  const { status, view } = useCampaign()
  const weekly = useWeekly()
  const today = localDate()
  const newSounds = INSTRUMENTS.filter((i) => newInstruments(snapshot, seenInstruments, [i.id]).length)
  const range: [number, number] = calibration ? [calibration.low, calibration.high] : [48, 72]

  const play = (config: SessionConfig) => {
    useSession.getState().start(config, range)
    void navigate({ to: '/play' })
  }

  // Up next: the current mission, or one waiting only on a chapter.
  const next = status.find((s) => s.state === 'current') ?? status.find((s) => s.needsChapter)
  const mission = next?.mission
  const act = mission && actOf(mission)
  const firstItem = mission?.items[0]
  const preview = firstItem ? generate(firstItem.spec, { range, seed: 1 }).targets[0] : undefined
  const previewKeys: Partial<Record<number, KeyState>> = {}
  if (preview && !firstItem?.spec.kind.match(/echo|findNotes/)) {
    for (const n of preview.notes) previewKeys[n.midi] = { role: n.role ?? 'melody', label: n.label }
  }
  const missionKeys = mission
    ? [mission.home, ...(mission.apply ?? [])].filter((k): k is string => Boolean(k))
    : []

  // A key to claim on the Key Map: one already started, else the next in the fog.
  const claimKey = nextKeyToClaim(snapshot.skills, (k) => view.ringOpen(ringOf(k)))
  const claimedKeys = territoryCount(snapshot.skills)

  // Short reads the next missions build on, offered without any gate.
  const reads = optionalReads(status, snapshot.chapters)

  // The day so far.
  const day = snapshot.days[today]
  const minutes = Math.round(day?.minutes ?? 0)
  const newMinutes = Math.round(day?.newMinutes ?? 0)
  const budgetLeft = Math.max(0, budget - newMinutes)
  const due = dueSkills(snapshot)
  const tasks = snapshot.dailyTasks?.date === today ? snapshot.dailyTasks.tasks : []
  const tasksDone = tasks.filter((t) => t.done).length
  const streak = computeStreak(snapshot.days, budget, today)
  const lvl = levelFor(snapshot.xp)
  const rank = rankFor(snapshot.xp)

  const weak = Object.entries(snapshot.skills)
    .filter(([, s]) => s.attempts >= 2 && s.clean / s.attempts < 0.9)
    .sort(([, a], [, b]) => a.clean / a.attempts - b.clean / b.attempts)
    .slice(0, 3)

  const recent = Object.entries(snapshot.achievements)
    .sort(([, a], [, b]) => b.localeCompare(a))
    .slice(0, 2)
    .map(([id, at]) => ({ def: ACHIEVEMENTS.find((a) => a.id === id), at }))
  const closest = ACHIEVEMENTS.filter((a) => !snapshot.achievements[a.id])
    .map((a) => ({ def: a, p: a.progress({ snapshot, goalMinutes: budget, today }) }))
    .sort((x, y) => y.p[0] / y.p[1] - x.p[0] / x.p[1])[0]

  const startTask = (t: DailyTask) =>
    play(
      skillSession({
        title: t.title,
        subtitle: 'Daily task',
        skills: t.skills,
        kind: t.kind === 'review' ? 'review' : 'task',
        each: t.kind === 'review' ? 1 : 2,
        taskId: t.id,
        returnTo: '/',
      }),
    )

  const intro =
    due.length > 0
      ? `You have ${due.length} ${due.length === 1 ? 'skill' : 'skills'} ready for review. Start with those while your hands warm up, then carry on with your next mission.`
      : 'Your next mission is below. Take it slowly and aim for clean playing rather than speed; the stars follow accuracy.'

  const plan = [
    {
      title: 'Review',
      detail: due.length
        ? `${due.length} ${due.length === 1 ? 'skill is' : 'skills are'} due.`
        : 'Nothing is due today.',
      done: due.length === 0,
    },
    {
      title: 'Learn',
      detail: mission ? `${mission.id} ${mission.title}` : 'All missions done.',
      done: !mission,
    },
    {
      title: 'Daily tasks',
      detail: tasks.length ? `${tasksDone} of ${tasks.length} done.` : 'Setting them out…',
      done: tasks.length > 0 && tasksDone === tasks.length,
    },
  ]

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        eyebrow={new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(
          new Date(),
        )}
        title={playerName ? `${greeting()}, ${playerName}` : greeting()}
        intro={intro}
      />

      <SetupNotice />
      <NextUpCard />

      {newSounds.length > 0 && (
        <Link
          to="/orchestra"
          className="flex items-center gap-3 rounded-md border border-brass/35 bg-brass/10 px-5 py-3 text-body text-ink no-underline"
        >
          <Icon name="sparkle" size={18} className="text-brass" />
          <span>
            <strong className="font-semibold">
              {newSounds.length === 1 ? 'A new instrument' : `${newSounds.length} new instruments`}
            </strong>{' '}
            joined your orchestra:{' '}
            {newSounds
              .slice(0, 3)
              .map((i) => i.label)
              .join(', ')}
            {newSounds.length > 3 ? ' and more' : ''}.
          </span>
        </Link>
      )}

      <section className="kl-rise grid grid-cols-[repeat(auto-fit,minmax(340px,1fr))] items-start gap-6">
        <div className="col-span-2 flex min-w-0 flex-col gap-5 rounded-lg border border-[color-mix(in_oklab,var(--color-brass)_30%,var(--color-line))] bg-[radial-gradient(120%_140%_at_100%_0%,color-mix(in_oklab,var(--color-brass)_12%,var(--color-stage-100))_0%,var(--color-stage-100)_55%)] p-7">
          {mission ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="sky">Up next</Badge>
                <span className="text-body-sm text-ink-muted">
                  {mission.id} · {actLabel(act)} · {act?.title}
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
                  {...naming}
                  height={112}
                  className="overflow-hidden rounded-sm"
                />
              )}
              {budgetLeft === 0 && mission.kind !== 'setup' && (
                <p className="m-0 rounded-sm border border-warning/40 bg-warning/10 px-4 py-3 text-[15px]">
                  You’ve reached today’s {budget} minutes of new material. New ideas need time to settle, so
                  this mission will keep until tomorrow. Practice and review are open for as long as you like.
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <Badge icon="clock">{mission.minutes} min</Badge>
                  {missionKeys.map((k) => (
                    <Badge key={k}>{keyName(parseKey(k))}</Badge>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {next?.needsChapter && (
                    <Button
                      variant="ghost"
                      onClick={() => void markChapterKnown(next.needsChapter as number)}
                    >
                      I already know chapter {next.needsChapter}
                    </Button>
                  )}
                  {next?.needsChapter && (
                    <Link
                      to="/theory/$chapterId"
                      params={{ chapterId: `cc.${next.needsChapter}` }}
                      className={cn(buttonClass('primary', 'lg'), 'no-underline')}
                    >
                      Read chapter {next.needsChapter}
                    </Link>
                  )}
                  <Link to="/course" className={cn(buttonClass('ghost'), 'no-underline')}>
                    See the course
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      void navigate({ to: '/mission/$missionId', params: { missionId: mission.id } })
                    }
                    className={buttonClass(next?.needsChapter ? 'secondary' : 'primary', 'lg')}
                  >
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
            <ProgressRing value={minutes} max={budget} valueText={`${minutes}m`} label="Today" />
            <div className="flex flex-col gap-1">
              <div className="text-heading font-semibold">Today’s session</div>
              <div className="text-body-sm text-ink-muted">
                {minutes} of your {budget} minutes.{' '}
                {budgetLeft > 0
                  ? `About ${budgetLeft} minutes of new material left today.`
                  : 'New material is done for today; practice is still open.'}
              </div>
            </div>
          </div>
          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {plan.map((s, i) => (
              <li key={s.title} className="flex items-start gap-3">
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-full font-mono text-[12px] font-semibold',
                    s.done
                      ? 'bg-brass text-on-brass'
                      : 'bg-stage-0 text-ink-muted shadow-[inset_0_0_0_1.5px_var(--color-line-control)]',
                  )}
                >
                  {s.done ? <Icon name="check" size={14} /> : i + 1}
                </span>
                <div>
                  <div className="font-semibold">{s.title}</div>
                  <div className="text-body-sm text-ink-muted">{s.detail}</div>
                </div>
              </li>
            ))}
          </ol>
          {due.length > 0 && (
            <Link to="/review" className={cn(buttonClass('secondary'), 'no-underline')}>
              Start review
            </Link>
          )}
        </div>
      </section>

      {claimKey && (
        <section className="kl-rise">
          <Panel eyebrow="Key Map">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-semibold">Claim {keyName(parseKey(claimKey))}</span>
              <span className="text-body-sm text-ink-muted">
                {keyTerritory(claimKey, snapshot.skills) === 'seen'
                  ? 'You have started it. '
                  : 'It is still in the fog. '}
                {claimedKeys} of 24 keys claimed.
              </span>
              <Link
                to="/course"
                search={{ tab: 'keys' }}
                className={cn(buttonClass('secondary', 'sm'), 'no-underline')}
              >
                Open the map
              </Link>
            </div>
          </Panel>
        </section>
      )}

      {reads.length > 0 && (
        <section className="kl-rise">
          <Panel eyebrow="Short reads">
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {reads.map((r) => {
                const head = chapterHead(`cc.${r.chapter}`)
                return (
                  <li key={r.chapter} className="flex flex-wrap items-center gap-3">
                    <Link
                      to="/theory/$chapterId"
                      params={{ chapterId: `cc.${r.chapter}` }}
                      className="font-semibold text-ink no-underline hover:underline"
                    >
                      {head?.title ?? `Chapter ${r.chapter}`}
                    </Link>
                    <span className="text-body-sm text-ink-muted">
                      {head ? `${head.minutes} min · ` : ''}helps with {r.forMission}
                    </span>
                  </li>
                )
              })}
            </ul>
          </Panel>
        </section>
      )}

      <section
        className="kl-rise grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-6"
        style={{ animationDelay: '80ms' }}
      >
        <Panel eyebrow="Streak">
          <Streak
            days={streak.days}
            best={streak.best}
            week={streak.week}
            atRisk={streak.days > 0 && minutes < budget && new Date().getHours() >= 18}
          />
          <p className="m-0 text-body-sm text-ink-muted">
            {streak.todayDone
              ? 'Today counts. See you tomorrow.'
              : `Reach ${budget} minutes today to keep it going.`}
            {streak.freezes > 0 &&
              ` ${streak.freezes} streak ${streak.freezes === 1 ? 'freeze' : 'freezes'} saved up.`}
          </p>
        </Panel>
        <Panel eyebrow="Rank">
          <LevelBar
            level={lvl.level}
            rank={rank.rank}
            nextRank={rank.next}
            xp={snapshot.xp - lvl.current}
            next={lvl.next - lvl.current}
          />
          <p className="m-0 text-body-sm text-ink-muted">
            {snapshot.xp.toLocaleString('en-US')} XP in total.
          </p>
        </Panel>
        {weekly && (
          <Panel eyebrow="This week’s challenge">
            <div className="text-heading font-semibold">
              {weekly.challenge.label},{' '}
              {weekly.challenge.ring === null ? 'round the whole circle' : `ring ${weekly.challenge.ring}`}
            </div>
            <ProgressBar
              value={weekly.progress.done.length}
              max={Math.max(1, weekly.challenge.keys.length)}
              tone={weekly.progress.complete ? 'success' : 'brass'}
            />
            <p className="m-0 text-body-sm text-ink-muted">
              {weekly.progress.complete
                ? `Finished: every key played clean this week.${weekly.progress.claimed ? ` ${weekly.challenge.xp} XP earned.` : ''}`
                : `${weekly.progress.done.length} of ${weekly.challenge.keys.length} keys played clean this week. Finish them all for ${weekly.challenge.xp === WEEKLY_XP.circle ? 'the circle’s' : 'the ring’s'} ${weekly.challenge.xp} XP.`}
            </p>
            {!weekly.progress.complete && (
              <Button
                size="sm"
                onClick={() => {
                  const concept = conceptById(weekly.challenge.concept)
                  if (!concept) return
                  play(
                    skillSession({
                      title: `This week: ${weekly.challenge.label}`,
                      subtitle: 'Weekly challenge',
                      skills: weekly.progress.remaining.map((k) => skillId(concept, k)),
                      kind: 'practice',
                      returnTo: '/',
                    }),
                  )
                }}
              >
                Play the{' '}
                {weekly.progress.remaining.length === 1
                  ? 'last key'
                  : `${weekly.progress.remaining.length} keys left`}
              </Button>
            )}
          </Panel>
        )}
        <Panel eyebrow="Daily tasks">
          {tasks.map((t) => (
            <div key={t.id} className="flex items-start gap-3">
              <span
                className={cn(
                  'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full',
                  t.done
                    ? 'bg-brass text-on-brass'
                    : 'text-ink-muted shadow-[inset_0_0_0_1.5px_var(--color-line-control)]',
                )}
              >
                {t.done && <Icon name="check" size={13} className="kl-pop" />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className={cn('font-semibold', t.done && 'text-ink-muted line-through')}>
                  {t.title}
                </span>
                <span className="text-body-sm text-ink-muted">{t.detail}</span>
              </div>
              {!t.done && (
                <Button size="sm" onClick={() => startTask(t)}>
                  +{t.xp} XP
                </Button>
              )}
            </div>
          ))}
        </Panel>
      </section>

      <section
        className="kl-rise grid grid-cols-[repeat(auto-fit,minmax(340px,1fr))] gap-6"
        style={{ animationDelay: '160ms' }}
      >
        <Panel eyebrow="Worth another look" title="Your weak spots">
          {weak.length ? (
            <>
              <p className="m-0 text-ink-muted">
                These have tripped you up more than once. None of them are hard. They just need a few slow,
                careful repetitions.
              </p>
              {weak.map(([id, s]) => (
                <div key={id} className="flex items-center gap-3">
                  <span className="flex-1">{skillLabel(id)}</span>
                  <MasteryBadge tier={s.tier ?? 'none'} />
                  <Button
                    size="sm"
                    onClick={() =>
                      play(
                        skillSession({
                          title: skillLabel(id),
                          subtitle: 'Weak spot',
                          skills: [id],
                          kind: 'practice',
                          each: 2,
                          returnTo: '/',
                        }),
                      )
                    }
                  >
                    Practise
                  </Button>
                </div>
              ))}
            </>
          ) : (
            <p className="m-0 text-ink-muted">
              Nothing stands out yet. When a chord or scale trips you up more than once, it will appear here
              so you can give it a few careful repetitions.
            </p>
          )}
        </Panel>
        <Panel
          eyebrow="Achievements"
          actions={
            <Link to="/achievements" className="inline-block py-1 text-body-sm text-sky">
              See all
            </Link>
          }
        >
          {recent.map(
            ({ def, at }) =>
              def && (
                <AchievementCard
                  key={def.id}
                  tier={def.tier}
                  unlocked
                  icon={def.icon as IconName}
                  title={def.title}
                  description={def.description}
                  date={new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                />
              ),
          )}
          {closest && recent.length < 2 && (
            <AchievementCard
              tier={closest.def.tier}
              icon={closest.def.icon as IconName}
              title={closest.def.title}
              description={closest.def.description}
              progress={[Math.min(closest.p[0], closest.p[1]), closest.p[1]]}
            />
          )}
        </Panel>
      </section>
    </div>
  )
}
