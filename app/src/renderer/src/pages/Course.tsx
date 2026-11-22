import { coreSkills } from '@shared/achievements'
import { keyTerritory, territoryCount } from '@shared/territory'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useCampaign } from '@/app/useProgressView'
import { KeyMap, type KeyRegion } from '@/components/course/KeyMap'
import { QuestCard } from '@/components/course/QuestCard'
import { LessonNode } from '@/components/game/LessonNode'
import { type Tier as BadgeTier, MasteryBadge } from '@/components/game/rewards'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/inputs'
import { ProgressBar } from '@/components/ui/Progress'
import { ACTS, actLabel, COURSE, HARDWARE_BRANCHES, QUEST_LINES, STYLE_PATHS } from '@/content'
import { examSession } from '@/content/session'
import { chapterHead } from '@/content/theory'
import type { Act } from '@/content/types'
import { conceptById } from '@/engine/concepts'
import { firstStepsSession, keysToPlay, questSession, questStatus } from '@/engine/quests'
import { ALL_KEYS, type KeyId, keyName, parseKey, ringOf } from '@/engine/theory/key'
import type { Tier } from '@/engine/unlock'
import { cn } from '@/lib/cn'
import { useProgress } from '@/stores/progress'
import { useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

const TIER_SCORE: Record<Tier, number> = { bronze: 0.5, silver: 0.8, gold: 0.95, platinum: 1 }

export function Course() {
  const navigate = useNavigate()
  const { status, view } = useCampaign()
  const markChapterKnown = useProgress((s) => s.markChapterKnown)
  const calibration = useSettings((s) => s.calibration)
  const skills = useProgress((s) => s.snapshot.skills)
  const search = useSearch({ strict: false }) as { tab?: 'keys' }
  const [tab, setTab] = useState<'missions' | 'keys'>(search.tab === 'keys' ? 'keys' : 'missions')

  const current = status.find((s) => s.state === 'current') ?? status.find((s) => s.needsChapter)
  const [actId, setActId] = useState<number>(current?.mission.act ?? 1)
  const act = COURSE.find((a) => a.id === actId) ?? ACTS[0]
  const actStatus = status.filter((s) => s.mission.act === actId)
  // A quest line is shown in place of an Act when one is picked.
  const [lineId, setLineId] = useState<string | null>(null)
  const line = QUEST_LINES.find((l) => l.id === lineId)

  const regions = useMemo(() => {
    const out: Record<KeyId, KeyRegion> = {}
    for (const key of ALL_KEYS) {
      const core = coreSkills(key)
      const score = core.reduce((sum, c) => {
        const tier = view.skillTier(`${c.concept}@${key}`)
        return sum + (tier ? TIER_SCORE[tier] : 0)
      }, 0)
      out[key] = {
        mastery: score / core.length,
        open: view.ringOpen(ringOf(key)),
        territory: keyTerritory(key, skills),
      }
    }
    return out
  }, [view, skills])
  const claimed = territoryCount(skills)
  const [selectedKey, setSelectedKey] = useState<KeyId>('C')

  const drill = (concept: string, key: KeyId) => {
    const c = conceptById(concept)
    if (!c) return
    useSession.getState().start(
      {
        title: `${c.label} in ${keyName(parseKey(key))}`,
        subtitle: 'Key map drill',
        mode: 'wait',
        allowTempo: true,
        returnTo: '/course',
        kind: 'practice',
        items: [0, 1, 2].map(() => ({ spec: c.spec(key) })),
      },
      calibration ? [calibration.low, calibration.high] : [48, 72],
    )
    void navigate({ to: '/play' })
  }

  const actButton = (a: Act) => {
    const st = status.filter((s) => s.mission.act === a.id && !s.mission.optional)
    const complete = st.filter((s) => s.stars > 0).length
    return (
      <button
        key={a.id}
        type="button"
        onClick={() => {
          setActId(a.id)
          setLineId(null)
        }}
        aria-current={!line && a.id === actId}
        className={cn(
          'flex flex-col gap-2 rounded-sm border px-3.5 py-3 text-left',
          !line && a.id === actId ? 'border-sky bg-stage-200' : 'border-line hover:bg-stage-100',
        )}
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-body font-semibold">
            <span className="mr-2 tabular text-ink-faint">{a.path ?? (a.id === 0 ? 'P' : a.id)}</span>
            {a.title}
          </span>
          <span className="tabular text-caption text-ink-muted">
            {complete}/{st.length}
          </span>
        </span>
        <ProgressBar
          value={complete}
          max={Math.max(1, st.length)}
          tone={complete === st.length ? 'success' : 'brass'}
        />
        {a.hardware !== undefined && view.keyCount !== undefined && view.keyCount < a.hardware && (
          <span className="text-body-sm text-warning">Needs {a.hardware}+ keys</span>
        )}
      </button>
    )
  }

  // The one quest whose play button is brass: the first that is open and not finished (decisions.md 6).
  const firstOpenQuest = line?.quests.find((q) => {
    const st = questStatus(q, view)
    return !st.locked && st.next !== null && keysToPlay(st).length > 0
  })?.id

  const playQuest = (id: string, firstSteps = false) => {
    const quest = QUEST_LINES.flatMap((l) => l.quests).find((q) => q.id === id)
    const session = quest && (firstSteps ? firstStepsSession(quest) : questSession(questStatus(quest, view)))
    if (!session) return
    useSession.getState().start(session, calibration ? [calibration.low, calibration.high] : [48, 72])
    void navigate({ to: '/play' })
  }

  const lineButton = (l: (typeof QUEST_LINES)[number]) => {
    const states = l.quests.map((q) => questStatus(q, view))
    const started = states.filter((q) => q.stage).length
    return (
      <button
        key={l.id}
        type="button"
        onClick={() => setLineId(l.id)}
        aria-current={l.id === lineId}
        className={cn(
          'flex flex-col gap-2 rounded-sm border px-3.5 py-3 text-left',
          l.id === lineId ? 'border-sky bg-stage-200' : 'border-line hover:bg-stage-100',
        )}
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-body font-semibold">{l.title}</span>
          <span className="tabular text-caption text-ink-muted">
            {started}/{l.quests.length}
          </span>
        </span>
        <ProgressBar value={started} max={Math.max(1, l.quests.length)} tone="sky" />
      </button>
    )
  }

  // The Act exam (docs/03 §9.6) is for a main Act that is open and not finished: a mixed drill that tests out its missions.
  const examOpen =
    act !== undefined &&
    act.id >= 1 &&
    !act.path &&
    // An Act waiting only on a Crash Course chapter is open: testing out is the way past it.
    actStatus.some((s) => (s.state !== 'locked' && s.state !== 'hardware') || s.needsChapter) &&
    actStatus.some((s) => s.mission.kind !== 'cue' && !s.mission.optional && s.stars < 2)
  const startExam = () => {
    if (!act) return
    useSession
      .getState()
      .start(examSession(act), calibration ? [calibration.low, calibration.high] : [48, 72])
    void navigate({ to: '/play' })
  }

  const done = actStatus.filter((s) => s.stars > 0).length
  const total = actStatus.length

  return (
    <div className="mx-auto flex max-w-page flex-col gap-7 px-10 pt-2 pb-12">
      <PageHeader
        title="Course"
        intro="Foundations come first. Each Act ends in a Cue, a short scene you score in passes, and passing it opens the next Act and a new ring of keys. Nothing waits for you without saying what it needs."
        aside={
          <SegmentedControl
            label="Course view"
            labelHidden
            options={[
              { value: 'missions', label: 'Missions' },
              { value: 'keys', label: 'Key map' },
            ]}
            value={tab}
            onChange={(v) => setTab(v as 'missions' | 'keys')}
          />
        }
      />

      {tab === 'missions' ? (
        <div className="flex flex-wrap items-start gap-7">
          <nav aria-label="Acts" className="flex max-w-80 grow basis-65 flex-col gap-1.5">
            {ACTS.map(actButton)}
            <span className="mt-4 mb-0.5 text-body-sm font-semibold text-ink-muted">Style paths</span>
            <p className="m-0 mb-1 text-body-sm text-ink-muted">
              Four genres, five missions and a Cue each. They open after Cue IV; take them in any order.
            </p>
            {STYLE_PATHS.map(actButton)}
            <span className="mt-4 mb-0.5 text-body-sm font-semibold text-ink-muted">Hardware branches</span>
            <p className="m-0 mb-1 text-body-sm text-ink-muted">
              For a bigger keyboard. Everything else works on 25 keys, so these are never in the way.
            </p>
            {HARDWARE_BRANCHES.map(actButton)}
            <span className="mt-4 mb-0.5 text-body-sm font-semibold text-ink-muted">Side quests</span>
            <p className="m-0 mb-1 text-body-sm text-ink-muted">
              Optional, and they never hold anything up. Bronze, silver and gold in every key.
            </p>
            {QUEST_LINES.map(lineButton)}
          </nav>

          {line ? (
            <section className="flex min-w-0 grow-999 basis-130 flex-col gap-5">
              <div className="flex flex-col gap-3 rounded-lg border border-line bg-[radial-gradient(120%_160%_at_100%_0%,color-mix(in_oklab,var(--color-brass)_8%,var(--color-stage-100))_0%,var(--color-stage-100)_60%)] p-7">
                <span className="text-body-sm font-semibold text-ink-muted">Side quests</span>
                <h2 className="m-0 font-display text-display-md font-medium">{line.title}</h2>
                <p className="m-0 max-w-[66ch] text-prose">{line.framing}</p>
              </div>
              <div className="flex flex-col gap-3">
                {line.quests.map((q) => (
                  <QuestCard
                    key={q.id}
                    primary={q.id === firstOpenQuest}
                    status={questStatus(q, view)}
                    onPlay={() => playQuest(q.id)}
                    onFirstSteps={() => playQuest(q.id, true)}
                  />
                ))}
              </div>
            </section>
          ) : (
            <section className="flex min-w-0 grow-999 basis-130 flex-col gap-5">
              <div className="flex flex-col gap-3 rounded-lg border border-line bg-[radial-gradient(120%_160%_at_100%_0%,color-mix(in_oklab,var(--color-sky)_8%,var(--color-stage-100))_0%,var(--color-stage-100)_60%)] p-7">
                <span className="text-body-sm font-semibold text-ink-muted">{actLabel(act)}</span>
                <h2 className="m-0 font-display text-display-md font-medium">{act?.title}</h2>
                <p className="m-0 max-w-[66ch] text-prose">{act?.framing}</p>
                <span className="flex flex-wrap items-center gap-4">
                  <span className="tabular text-body-sm text-ink-muted">
                    {done} of {total} complete
                  </span>
                  {examOpen && (
                    <Button
                      size="sm"
                      onClick={startExam}
                      title="A mixed drill from this Act. Anything you play well is marked done, so you can skip ahead."
                    >
                      Test out of Act {act?.id}
                    </Button>
                  )}
                </span>
              </div>
              <div className="flex flex-col gap-2.5">
                {actStatus.map((s) => (
                  <div key={s.mission.id} className="flex flex-col gap-1.5">
                    <LessonNode
                      number={s.mission.id}
                      title={s.mission.title}
                      kind={s.mission.kind === 'cue' ? 'cue' : 'lesson'}
                      state={s.state}
                      stars={s.stars}
                      minutes={s.mission.minutes}
                      requires={s.state === 'hardware' ? s.mission.minKeys : undefined}
                      detail={s.lockedBecause ?? (s.mission.optional ? 'Optional' : undefined)}
                      onClick={() =>
                        void navigate({ to: '/mission/$missionId', params: { missionId: s.mission.id } })
                      }
                    />
                    {s.needsChapter && (
                      <div className="ml-14 flex flex-wrap items-center gap-3 text-body-sm text-ink-muted">
                        This mission builds on Crash Course chapter {s.needsChapter},{' '}
                        {chapterHead(`cc.${s.needsChapter}`)?.title}.
                        <Button
                          size="sm"
                          onClick={() =>
                            void navigate({
                              to: '/theory/$chapterId',
                              params: { chapterId: `cc.${s.needsChapter}` },
                            })
                          }
                        >
                          Read it
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => markChapterKnown(s.needsChapter as number)}
                        >
                          I already know this
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-start gap-10">
          <div className="flex flex-col gap-3">
            <KeyMap regions={regions} selected={selectedKey} onSelect={setSelectedKey} />
            <p className="m-0 text-center text-body-sm text-ink-muted">
              <strong className="text-ink">{claimed} of 24</strong> keys claimed. Silver on a key’s scale,
              chords and loop claims it; Gold fortifies it; Platinum plants a flag.
            </p>
          </div>
          <section className="flex min-w-75 flex-1 flex-col gap-4 rounded-lg border border-line bg-stage-100 p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="m-0 font-display text-display-md font-medium">
                {keyName(parseKey(selectedKey))}
              </h2>
              <div className="flex items-center gap-2">
                {regions[selectedKey]?.open && <Badge tone="brass">{regions[selectedKey]?.territory}</Badge>}
                <Badge tone={regions[selectedKey]?.open ? 'sky' : 'neutral'}>
                  Ring {ringOf(selectedKey)}
                </Badge>
              </div>
            </div>
            {regions[selectedKey]?.open ? (
              <>
                <p className="m-0 text-ink-muted">
                  The core set of this key. Each one you play cleanly brightens the key on the map. Drills
                  here count just like missions.
                </p>
                {coreSkills(selectedKey).map((c) => {
                  const tier = view.skillTier(`${c.concept}@${selectedKey}`)
                  return (
                    <div key={c.concept} className="flex items-center gap-3">
                      <span className="flex-1">{c.label}</span>
                      <MasteryBadge tier={(tier ?? 'none') as BadgeTier} />
                      <Button size="sm" onClick={() => drill(c.concept, selectedKey)}>
                        Drill
                      </Button>
                    </div>
                  )
                })}
              </>
            ) : (
              <p className="m-0 text-ink-muted">
                This key opens with ring {ringOf(selectedKey)}, after the Cue at the end of Act{' '}
                {ringOf(selectedKey) - 1}.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
