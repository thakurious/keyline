import { ACHIEVEMENTS } from '@shared/achievements'
import { levelFor } from '@shared/rules'
import { Link, useNavigate } from '@tanstack/react-router'
import { AnimatePresence } from 'motion/react'
import { useEffect, useState } from 'react'
import { playUiSound } from '@/audio/ui-sounds'
import { CUE_LEAD, CueCinematic } from '@/components/game/CueCinematic'
import { CountUp, Reveal, StarsReveal } from '@/components/game/reveal'
import { MasteryBadge, StarRating } from '@/components/game/rewards'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonClass } from '@/components/ui/Button'
import { StatTile } from '@/components/ui/StatTile'
import { missionById } from '@/content'
import { REELS } from '@/content/film'
import { sessionFeedback } from '@/engine/feedback'
import { cueTakes } from '@/engine/film'
import { type ExerciseScore, missionStars, reviewRating } from '@/engine/grader/score'
import { skillLabel } from '@/engine/review'
import type { Take } from '@/engine/take'
import { takesToMidi } from '@/engine/take'
import { cn } from '@/lib/cn'
import { localDate } from '@/lib/dates'
import { useMotion, useSkip } from '@/lib/motion'
import { useFilm } from '@/stores/film'
import { useProgress } from '@/stores/progress'
import { type SessionConfig, useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'

const HEADLINE = ['Let’s take that again', 'A solid start', 'Clean, careful work', 'Beautifully played']

/** After a session: stars, what happened, and a teacher's comments. */
const STAR_START = 0.25
const STAR_STEP = 0.4

/** The small sounds, if the player has them on, follow the same timeline as the reveal. */
function ResultSounds(p: {
  start: number
  stars: number
  earnedAt: number
  tiersAt: number
  achievementsAt: number
  xp: boolean
  levelUp: boolean
  tiers: number
  achievements: number
}) {
  const { start, stars, earnedAt, tiersAt, achievementsAt, xp, levelUp, tiers, achievements } = p
  useEffect(() => {
    const timers: number[] = []
    const at = (seconds: number, sound: Parameters<typeof playUiSound>[0]) =>
      timers.push(window.setTimeout(() => playUiSound(sound), seconds * 1000))
    for (let i = 0; i < stars; i++) at(start + i * STAR_STEP, 'star')
    if (xp) at(earnedAt, 'xp')
    if (levelUp) at(earnedAt + 1, 'level')
    if (tiers) at(tiersAt, 'tier')
    if (achievements) at(achievementsAt, 'achievement')
    return () => {
      for (const t of timers) window.clearTimeout(t)
    }
  }, [start, stars, earnedAt, tiersAt, achievementsAt, xp, levelUp, tiers, achievements])
  return null
}

export function PlayResults() {
  const navigate = useNavigate()
  const { config, exercises, played, startedAt, restart, recorded, markRecorded } = useSession()
  const calibration = useSettings((s) => s.calibration)
  const list = exercises.map((_, i) => played[i]).filter((p) => p !== undefined)

  const lastOutcome = useProgress((s) => s.lastOutcome)
  const goalMinutes = useSettings((s) => s.dailyBudgetMin)

  // Save the session to progress once: mission stars, every skill it trained, XP, the day's stats and achievements.
  useEffect(() => {
    if (recorded || !config || !list.length) return
    markRecorded()
    const scores = list.map((p) => p.score)
    const hits = scores.reduce((a, s) => a + s.hits, 0)
    const total = scores.reduce((a, s) => a + s.hits + s.wrongNotes + s.missed, 0)
    void useProgress.getState().record({
      kind: config.kind,
      missionId: config.missionId,
      missionItems: config.missionItems,
      proveIt: config.proveIt,
      taskId: config.taskId,
      piece: config.piece,
      testOuts: config.testOut ? provedMissions(config, list) : undefined,
      stars: missionStars(scores),
      accuracy: total ? hits / total : 0,
      date: localDate(),
      startedAt: new Date(startedAt ?? Date.now()).toISOString(),
      endedAt: new Date().toISOString(),
      goalMinutes,
      exercises: list.map((p) => ({
        skills: p.exercise.skills,
        hits: p.score.hits,
        wrongNotes: p.score.wrongNotes,
        missed: p.score.missed,
        clean: p.score.clean && p.score.legatoBreaks === 0,
        firstTryClean: p.score.firstTryClean,
        tempo: Boolean(p.tempo),
        bpm: p.tempo ? p.bpm : undefined,
        onTime: p.score.onTime,
        legatoBreaks: p.score.legatoBreaks,
        rating: reviewRating(p.score),
        attempts: p.attempts,
      })),
    })
    // A cleared Cue keeps each pass as a take of its reel, so the film is built from the player's own playing.
    const reel = config.cue ? REELS.find((r) => r.cue === config.missionId) : undefined
    if (reel && missionStars(scores) >= 1)
      for (const take of cueTakes(
        reel,
        exercises.map((_, i) => played[i]),
      ))
        void useFilm.getState().save(take)
  }, [recorded, config, list, markRecorded, startedAt, goalMinutes, exercises, played])
  const outcome = recorded ? lastOutcome : undefined
  const [saved, setSaved] = useState<{ path?: string; error?: string }>()
  const [cinema, setCinema] = useState(true)
  // Click anywhere or press Escape to show everything at once; the next results start fresh.
  useEffect(() => {
    useSkip.getState().set(false)
    const skip = () => useSkip.getState().set(true)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && skip()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      useSkip.getState().set(false)
    }
  }, [])
  const motionLevel = useMotion()

  if (!config || !list.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-stage-50 p-10">
        <div className="app-drag fixed inset-x-0 top-0 h-9" />
        <p className="m-0 text-ink-muted">There are no results to show yet.</p>
        <Link to="/" className={buttonClass('secondary')}>
          Back to Today
        </Link>
      </div>
    )
  }

  const scores = list.map((p) => p.score)
  const stars = missionStars(scores)
  const hits = scores.reduce((a, s) => a + s.hits, 0)
  const total = scores.reduce((a, s) => a + s.hits + s.wrongNotes + s.missed, 0)
  const steps = list.reduce((a, p) => a + p.exercise.targets.length, 0)
  const cleanSteps = list.reduce(
    (a, p) => a + p.results.filter((r) => r.wrongNotes === 0 && r.missed === 0).length,
    0,
  )
  const offsets = list.flatMap((p) => p.results.flatMap((r) => r.offsetsMs))
  const avgOffset = offsets.length
    ? Math.round(offsets.reduce((a, b) => a + b, 0) / offsets.length)
    : undefined
  const minutes = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 60000)) : undefined
  const feedback = sessionFeedback(list, stars)

  // The reveal, in seconds: stars one by one, then the XP, the level, tier-ups and achievements.
  const cueCleared = Boolean(config.cue) && stars >= 1
  const lead = cueCleared && motionLevel === 'full' ? CUE_LEAD : 0
  const starStart = STAR_START + lead
  const earnedAt = starStart + Math.max(stars, 1) * STAR_STEP + 0.2
  const levelBefore = outcome ? levelFor(outcome.xpBefore).level : 0
  const levelAfter = outcome ? levelFor(outcome.xpBefore + outcome.xpGained).level : 0
  const tiersAt = earnedAt + (levelBefore < levelAfter ? 1.6 : 1)
  const achievementsAt = tiersAt + Math.min(outcome?.tierUps.length ?? 0, 6) * 0.3 + 0.2

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a click is a shortcut; Escape does the same from the keyboard
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape (a window key handler above) skips the reveal
    <div
      onClick={() => useSkip.getState().set(true)}
      className="h-full overflow-y-auto bg-[radial-gradient(90%_60%_at_50%_0%,color-mix(in_oklab,var(--color-brass)_10%,var(--color-stage-50))_0%,var(--color-stage-50)_70%)]"
    >
      <div className="app-drag fixed inset-x-0 top-0 h-9" />
      <AnimatePresence>
        {cueCleared && cinema && motionLevel !== 'minimal' && (
          <CueCinematic title={config.title} onDone={() => setCinema(false)} />
        )}
      </AnimatePresence>
      <ResultSounds
        start={starStart}
        stars={stars}
        earnedAt={earnedAt}
        tiersAt={tiersAt}
        achievementsAt={achievementsAt}
        xp={Boolean(outcome)}
        levelUp={levelBefore < levelAfter}
        tiers={outcome?.tierUps.length ?? 0}
        achievements={outcome?.achievements.length ?? 0}
      />
      <div className="mx-auto flex max-w-[1080px] flex-col gap-7 px-10 py-12">
        <header className="flex flex-col items-center gap-3.5 text-center">
          <span className="text-label font-semibold text-brass uppercase">{config.title} · complete</span>
          <StarsReveal stars={stars} size={40} start={starStart} step={STAR_STEP} />
          <h1 className="m-0 font-display text-[48px]/[54px] font-medium">{HEADLINE[stars]}</h1>
        </header>

        <section className="flex flex-col gap-3.5 rounded-lg border border-line bg-stage-100 px-8 py-7">
          <span className="text-label font-semibold text-ink-muted uppercase">How it went</span>
          {feedback.map((p) => (
            <p key={p} className="m-0 max-w-[70ch] text-[17px]/7">
              {p}
            </p>
          ))}
        </section>

        {outcome && (
          <section className="flex flex-col gap-4 rounded-lg border border-[color-mix(in_oklab,var(--color-brass)_35%,var(--color-line))] bg-stage-100 px-8 py-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <span className="text-label font-semibold text-brass uppercase">Earned</span>
              <span className="font-mono text-[18px] text-brass">
                +<CountUp to={outcome.xpGained} delay={earnedAt} /> XP
              </span>
            </div>
            {levelBefore < levelAfter && (
              <Reveal delay={earnedAt + 0.9}>
                <p className="m-0 font-display text-display-sm italic">
                  Level <CountUp from={levelBefore} to={levelAfter} delay={earnedAt + 1} duration={0.5} />.
                  Keep going.
                </p>
              </Reveal>
            )}
            {outcome.tierUps.length > 0 && (
              <div className="flex flex-col gap-2">
                {outcome.tierUps.slice(0, 6).map((t, i) => (
                  <Reveal
                    key={t.skill}
                    delay={tiersAt + i * 0.3}
                    className="flex flex-wrap items-center gap-3"
                  >
                    <span className="min-w-[220px] flex-1">{skillLabel(t.skill)}</span>
                    <MasteryBadge tier={t.from ?? 'none'} />
                    <span className="text-ink-faint">→</span>
                    <span
                      className="kl-pop"
                      style={{ animationDelay: `${(tiersAt + i * 0.3 + 0.25) * 1000}ms` }}
                    >
                      <MasteryBadge tier={t.to} />
                    </span>
                  </Reveal>
                ))}
                {outcome.tierUps.length > 6 && (
                  <span className="text-body-sm text-ink-muted">…and {outcome.tierUps.length - 6} more.</span>
                )}
              </div>
            )}
            {outcome.achievements.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {outcome.achievements.map((id, i) => (
                  <Reveal key={id} delay={achievementsAt + i * 0.3}>
                    <Badge tone="brass" icon="trophy">
                      {ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id}
                    </Badge>
                  </Reveal>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4">
          <StatTile
            label="Accuracy"
            value={total ? String(Math.round((hits / total) * 100)) : '0'}
            unit="%"
          />
          <StatTile label="Clean steps" value={cleanSteps} unit={`/ ${steps}`} />
          {avgOffset !== undefined ? (
            <StatTile label="Average timing" value={`${avgOffset > 0 ? '+' : ''}${avgOffset}`} unit="ms" />
          ) : (
            <StatTile label="Exercises" value={list.length} unit={`/ ${exercises.length}`} />
          )}
          {minutes && <StatTile label="Time" value={minutes} unit="min" />}
        </section>

        <section className="flex flex-col gap-2">
          {list.map((p, i) => (
            <div
              key={p.exercise.id}
              className="flex flex-wrap items-center gap-4 rounded-md border border-line bg-stage-100 px-5 py-3"
            >
              <span className="font-mono text-[12px] text-ink-faint">{i + 1}</span>
              <span className="min-w-[200px] flex-1 font-semibold">{p.exercise.title}</span>
              <span className="font-mono text-data text-ink-muted">
                {Math.round(p.score.accuracy * 100)}% · {p.score.wrongNotes} wrong
                {p.attempts > 1 ? ` · ${p.attempts} tries` : ''}
              </span>
              <StarRating stars={missionStars([p.score])} size={14} />
            </div>
          ))}
        </section>

        {config.testOut && (
          <ProvedMissions ids={provedMissions(config, list)} total={config.items.length} exam={config.exam} />
        )}

        <TakeExport title={config.title} list={list} saved={saved} onSaved={setSaved} />

        <footer className="flex flex-wrap justify-center gap-3">
          <Button
            size="lg"
            icon="restart"
            onClick={() => {
              restart(calibration ? [calibration.low, calibration.high] : [48, 72])
              void navigate({ to: '/play' })
            }}
          >
            Play it again
          </Button>
          <Link to={config.returnTo} className={cn(buttonClass('primary', 'lg'), 'no-underline')}>
            Done
          </Link>
        </footer>
      </div>
    </div>
  )
}

/** Saving what the player actually played as a .mid, to drag into a DAW. */
function TakeExport({
  title,
  list,
  saved,
  onSaved,
}: {
  title: string
  list: { exercise: { tempo: number; beatsPerBar: number }; take?: Take }[]
  saved?: { path?: string; error?: string }
  onSaved: (s: { path?: string; error?: string }) => void
}) {
  const [busy, setBusy] = useState(false)
  const hasNotes = list.some((p) => p.take?.events.some((e) => e.type === 'noteon'))
  if (!hasNotes) return null

  const save = async () => {
    const bpm = list[0]?.exercise.tempo ?? 72
    const bytes = takesToMidi(
      list.map((p) => ({ take: p.take, beatsPerBar: p.exercise.beatsPerBar })),
      { bpm, name: title },
    )
    const api = window.keyline?.files
    if (!bytes || !api) return
    setBusy(true)
    try {
      const result = await api.saveMidi(bytes, `${title} take ${localDate()}`)
      if (result.saved) onSaved({ path: result.path })
    } catch {
      onSaved({ error: 'The file couldn’t be saved there. Try another folder.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-md border border-line bg-stage-100 px-6 py-4">
      <div className="flex min-w-[260px] flex-1 flex-col gap-1">
        <span className="font-semibold">Keep this take</span>
        <span className="text-body-sm text-ink-muted">
          {saved?.path
            ? `Saved to ${saved.path}. Drag it into your DAW and put a string or piano patch on it to hear what you played.`
            : (saved?.error ??
              'Save exactly what you played as a MIDI file, with your timing and dynamics, ready to drag into your DAW.')}
        </span>
      </div>
      <Button icon="download" onClick={save} disabled={busy} data-export-take="">
        {saved?.path ? 'Save again' : 'Save as MIDI'}
      </Button>
    </section>
  )
}

/** Missions whose every warm-up item reached the two-star standard. */
function provedMissions(
  config: SessionConfig,
  list: { exercise: { id: string }; score: ExerciseScore }[],
): string[] {
  const byMission = new Map<string, boolean>()
  const exercises = useSession.getState().exercises
  config.items.forEach((item, i) => {
    if (!item.missionId) return
    const played = list.find((p) => p.exercise.id === exercises[i]?.id)
    const ok = played !== undefined && missionStars([played.score]) >= 2
    byMission.set(item.missionId, (byMission.get(item.missionId) ?? true) && ok)
  })
  return [...byMission].filter(([, ok]) => ok).map(([id]) => id)
}

function ProvedMissions({
  ids,
  total,
  exam,
}: {
  ids: string[]
  total: number
  exam?: SessionConfig['exam']
}) {
  const scope = exam?.scope ?? 'Act I'
  const cue = exam?.cue ? `${exam.cue} (${exam.cueTitle ?? 'the Cue'})` : 'the Cue'
  return (
    <section className="flex flex-col gap-2 rounded-md border border-line bg-stage-100 px-6 py-5">
      <span className="text-label font-semibold text-brass uppercase">What you proved</span>
      <p className="m-0 max-w-[70ch] text-[16px]/[26px]">
        {ids.length === 0
          ? `None of the checks reached the two-star standard this time, so ${scope} stays as it was. That is no bad thing: the missions are quick when your hands already know the way, and you can try any of them with Prove it whenever you like.`
          : ids.length === total
            ? `You proved every mission in ${scope}, so they are all complete. What is left is ${cue}, the last step, and it opens the next stage of the course.`
            : `You proved ${ids.length} of the ${total} ${scope} missions, so those are complete: ${ids.map((id) => `${id} (${missionById(id)?.title ?? ''})`).join(', ')}. ${total - ids.length === 1 ? 'The one left is waiting on the course map, and it has Prove it if you want another go.' : 'The others are waiting on the course map, and each one has Prove it if you want another go.'}`}
      </p>
      {exam?.cue && ids.length === total && (
        <div>
          <Link
            to="/mission/$missionId"
            params={{ missionId: exam.cue }}
            className={cn(buttonClass('secondary', 'md'), 'no-underline')}
          >
            On to {exam.cueTitle ?? 'the Cue'}
          </Link>
        </div>
      )}
    </section>
  )
}
