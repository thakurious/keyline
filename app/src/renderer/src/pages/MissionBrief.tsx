import { MISSION_XP } from '@shared/rules'
import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { useCampaign } from '@/app/useProgressView'
import { CueCard } from '@/components/game/CueCard'
import { StarRating } from '@/components/game/rewards'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonClass } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { actLabel, actOf, missionById } from '@/content'
import { missionSession } from '@/content/session'
import { chapterHead } from '@/content/theory'
import { generate } from '@/engine/generators'
import { keyName, parseKey } from '@/engine/theory/key'
import { cn } from '@/lib/cn'
import { localDate } from '@/lib/dates'
import { useProgress } from '@/stores/progress'
import { useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'

function firstSentence(text: string): string {
  const m = /^.+?[.!?](\s|$)/.exec(text)
  return (m?.[0] ?? text).trim()
}

const KIND_LABEL = {
  setup: 'Setup',
  learn: 'Learn',
  drill: 'Drill',
  ear: 'Ear',
  create: 'Create',
  cue: 'Cue',
}

/** The briefing before a mission: what it teaches, what you'll play, and the way in. */
export function MissionBrief() {
  const { missionId } = useParams({ strict: false }) as { missionId?: string }
  const navigate = useNavigate()
  const { status } = useCampaign()
  const calibration = useSettings((s) => s.calibration)
  const leftHand = useSettings((s) => s.leftHand)
  const markChapterKnown = useProgress((s) => s.markChapterKnown)
  const budget = useSettings((s) => s.dailyBudgetMin)
  const newMinutesToday = useProgress((s) => s.snapshot.days[localDate()]?.newMinutes ?? 0)
  const record = useProgress((s) => (missionId ? s.snapshot.missions[missionId] : undefined))
  const mission = missionId ? missionById(missionId) : undefined
  const state = status.find((s) => s.mission.id === missionId)

  if (!mission || !state) {
    return (
      <div className="mx-auto flex max-w-[900px] flex-col gap-4 px-10 pt-4">
        <p className="m-0 text-ink-muted">That mission doesn’t exist.</p>
        <Link to="/course" className={buttonClass('secondary')}>
          Back to the course
        </Link>
      </div>
    )
  }

  const act = actOf(mission)
  const range: [number, number] = calibration ? [calibration.low, calibration.high] : [48, 72]
  const keys = [mission.home, ...(mission.apply ?? [])].filter((k): k is string => Boolean(k))
  const locked = state.state === 'locked' || state.state === 'hardware'

  const play = (proveIt: boolean) => {
    useSession.getState().start(missionSession(mission, { proveIt, tempoUnlocked: state.stars >= 1 }), range)
    void navigate({ to: '/play' })
  }

  return (
    <div className="mx-auto flex max-w-[1000px] flex-col gap-7 px-10 pt-2 pb-14">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-body-sm text-ink-muted">
        <Link to="/course" className="text-ink-muted no-underline hover:text-ink">
          Course
        </Link>
        <span>›</span>
        <span>{actLabel(act)}</span>
        <span>›</span>
        <span className="text-ink">{mission.id}</span>
      </nav>

      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            tone={mission.kind === 'cue' ? 'brass' : 'sky'}
            icon={mission.kind === 'cue' ? 'sparkle' : undefined}
          >
            {KIND_LABEL[mission.kind]}
          </Badge>
          <Badge icon="clock">{mission.minutes} min</Badge>
          {keys.map((k) => (
            <Badge key={k}>{keyName(parseKey(k))}</Badge>
          ))}
          {state.stars > 0 && <StarRating stars={state.stars} size={18} />}
          {record?.testedOut && <Badge tone="success">Proved</Badge>}
        </div>
        <h1
          className={cn(
            'm-0 font-display font-medium text-balance',
            mission.kind === 'cue' ? 'text-[48px]/[54px] italic' : 'text-[42px]/[48px]',
          )}
        >
          {mission.title}
        </h1>
      </header>

      <section className="flex flex-col gap-4">
        {mission.intro.map((p) => (
          <p key={p} className="m-0 max-w-[68ch] text-[17px]/[28px]">
            {p}
          </p>
        ))}
      </section>

      {mission.theory && mission.theory.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="m-0 text-label font-semibold text-ink-muted uppercase">Theory behind this</h2>
          <p className="m-0 max-w-[68ch] text-[15px]/6 text-ink-muted">
            These Deep Theory chapters go further into what this mission plays. They aren’t required, but
            reading one before you start will make the mission make more sense.
          </p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {mission.theory.map((id) => (
              <li key={id}>
                <Link
                  to="/theory/$chapterId"
                  params={{ chapterId: id }}
                  className={cn(buttonClass('secondary', 'sm'), 'no-underline')}
                >
                  <Icon name="book" size={14} /> {chapterHead(id)?.label} {chapterHead(id)?.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {locked && (
        <div className="flex flex-wrap items-center gap-4 rounded-md border border-line-control bg-stage-100 px-5 py-4">
          <Icon name={state.state === 'hardware' ? 'piano' : 'lock'} size={20} className="text-ink-muted" />
          <span className="flex-1 text-[15px]">{state.lockedBecause}.</span>
          {state.needsChapter && (
            <>
              <Button variant="ghost" onClick={() => markChapterKnown(state.needsChapter as number)}>
                I already know this
              </Button>
              <Link
                to="/theory/$chapterId"
                params={{ chapterId: `cc.${state.needsChapter}` }}
                className={buttonClass('primary')}
              >
                Read chapter {state.needsChapter}: {chapterHead(`cc.${state.needsChapter}`)?.title}
              </Link>
            </>
          )}
        </div>
      )}

      {mission.setup ? (
        <Link
          to={mission.setup.route}
          className={cn(buttonClass('primary', 'lg'), 'self-start no-underline')}
        >
          {mission.setup.done === 'calibrated' ? 'Measure my keyboard' : 'Check my timing'}
        </Link>
      ) : (
        <>
          {mission.kind === 'cue' && (
            <div className="max-w-[560px]">
              <CueCard
                eyebrow={`${actLabel(act)} Cue · Boss challenge`}
                title={mission.title}
                tags={[
                  ...keys.map((k) => keyName(parseKey(k))),
                  `${mission.tempo ?? 72} BPM`,
                  `${mission.items.length} passes`,
                ]}
                passes={[
                  ...mission.items.map((item, i) => ({
                    name: item.pass?.name ?? `Pass ${i + 1}`,
                    instrument: item.pass?.instrument,
                  })),
                  ...(mission.cueAtTempo
                    ? []
                    : [{ name: 'Final take', instrument: `Everything at ${mission.tempo ?? 72} BPM` }]),
                ]}
                reward={`+${MISSION_XP.cue ?? 0} XP · opens the next Act`}
                action={state.stars > 0 ? 'Score it again' : 'Score this cue'}
                onStart={locked ? undefined : () => play(false)}
              />
            </div>
          )}
          <section className={cn('flex flex-col gap-2', mission.kind === 'cue' && 'hidden')}>
            <h2 className="m-0 text-label font-semibold text-ink-muted uppercase">What you’ll play</h2>
            <ol className="m-0 flex list-none flex-col gap-2 p-0">
              {mission.items.map((item, i) => {
                const title = generate(item.spec, { range, seed: 1, leftHand }).title
                return (
                  <li
                    // biome-ignore lint/suspicious/noArrayIndexKey: a mission's exercises are a fixed, ordered list
                    key={`${title}-${i}`}
                    className="flex items-center gap-4 rounded-md border border-line bg-stage-100 px-4 py-3"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-stage-0 font-mono text-[12px] text-ink-muted shadow-[inset_0_0_0_1.5px_var(--color-line-control)]">
                      {i + 1}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="font-semibold">{title}</span>
                      <span className="text-body-sm text-ink-muted">{firstSentence(item.instruction)}</span>
                    </span>
                    {item.mode === 'tempo' && <Badge tone="warning">Tempo</Badge>}
                  </li>
                )
              })}
            </ol>
          </section>

          {newMinutesToday >= budget && state.stars === 0 && (
            <p className="m-0 max-w-[68ch] rounded-sm border border-warning/40 bg-warning/10 px-4 py-3 text-[15px]">
              You’ve already had {budget} minutes of new material today. New ideas need time to settle, so
              this mission will be better tomorrow. Review and practice are open for as long as you like. If
              you want to carry on anyway, you can.
            </p>
          )}
          <div className={cn('flex flex-wrap items-center gap-3', mission.kind === 'cue' && 'hidden')}>
            <Button variant="primary" size="lg" icon="play" disabled={locked} onClick={() => play(false)}>
              {state.stars > 0 ? 'Play again' : 'Start mission'}
            </Button>
            {mission.kind !== 'cue' && state.stars < 2 && (
              <Button size="lg" disabled={locked} onClick={() => play(true)}>
                Prove it
              </Button>
            )}
            {mission.kind !== 'cue' && state.stars < 2 && (
              <span className="max-w-[46ch] text-body-sm text-ink-muted">
                Already know this? Play just the final check. Pass it at the two-star standard and the mission
                is done.
              </span>
            )}
          </div>
        </>
      )}
    </div>
  )
}
