import { coreSkills } from '@shared/achievements'
import type { Tier } from '@shared/progress'
import { addDays, computeStreak, levelFor, rankFor, tierRank } from '@shared/rules'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { MasteryHeatmap } from '@/components/game/MasteryHeatmap'
import { LevelBar, Streak } from '@/components/game/rewards'
import { Button, buttonClass } from '@/components/ui/Button'
import { Page, TwoColumn } from '@/components/ui/Page'
import { Section } from '@/components/ui/Panel'
import { StatTile } from '@/components/ui/StatTile'
import { conceptById } from '@/engine/concepts'
import { dueSkills } from '@/engine/review'
import { CIRCLE } from '@/engine/theory/key'
import { noteText, parseNote } from '@/engine/theory/note'
import { localDate } from '@/lib/dates'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

const TIER_VALUE: Record<Tier, number> = { bronze: 0.3, silver: 0.65, gold: 0.9, platinum: 1 }

function shortKey(id: string): string {
  const minor = id.endsWith('m')
  return `${noteText(parseNote(minor ? id.slice(0, -1) : id))}${minor ? 'm' : ''}`
}

export function Progress() {
  const snapshot = useProgress((s) => s.snapshot)
  const budget = useSettings((s) => s.dailyBudgetMin)
  const [showAll, setShowAll] = useState(false)
  const today = localDate()
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const daysOf = week.map((d) => snapshot.days[d])

  const minutes = daysOf.reduce((a, d) => a + (d?.minutes ?? 0), 0)
  const hits = daysOf.reduce((a, d) => a + (d?.hits ?? 0), 0)
  const notes = daysOf.reduce((a, d) => a + (d?.notes ?? 0), 0)
  const accuracyTrend = daysOf.map((d) => (d?.notes ? (100 * d.hits) / d.notes : 0))
  const daysPlayed = daysOf.filter((d) => (d?.sessions ?? 0) > 0).length
  const minutesText = minutes > 0 && minutes < 1 ? '<1' : String(Math.round(minutes))
  const begun = Object.entries(snapshot.skills).filter(([, s]) => s.tier)
  const skillsSilver = begun.filter(([, s]) => s.tier !== 'bronze').length
  const missionsDone = Object.values(snapshot.missions).filter((m) => m.stars > 0).length
  const streak = computeStreak(snapshot.days, budget, today)
  const lvl = levelFor(snapshot.xp)
  const rank = rankFor(snapshot.xp)
  const firstRun = begun.length === 0 && missionsDone === 0 && minutes === 0

  // Rows round the circle of fifths, majors then their relative minors, against each key's core set.
  const rows = [...CIRCLE.map((c) => c.major), ...CIRCLE.map((c) => c.minor)]
  const values = rows.map((key) =>
    coreSkills(key).map((c) => {
      const tier = snapshot.skills[`${c.concept}@${key}`]?.tier
      return tier ? TIER_VALUE[tier] : 0
    }),
  )
  // Keys nobody has touched fold away, so a handful of played keys is not lost in a grid of empty rows.
  const started = rows.map((_, i) => values[i]?.some((v) => v > 0) ?? false)
  const untouched = started.filter((s) => !s).length
  const visible = rows.map((_, i) => i).filter((i) => showAll || started[i])

  // One next step: reviews that are due, else the lowest tier among skills already begun, else the Course.
  const due = dueSkills(snapshot).length
  const weakest = [...begun].sort(([, a], [, b]) => tierRank(a.tier) - tierRank(b.tier))[0]
  const weakestConcept = weakest ? conceptById(weakest[0].split('@')[0] as string) : undefined
  const weakTier = weakest?.[1].tier
  const nextStep = (() => {
    if (firstRun)
      return {
        text: 'Play your first mission and this page starts to fill.',
        action: (
          <Link to="/course" className={buttonClass('primary')}>
            Open the Course
          </Link>
        ),
      }
    if (due > 0)
      return {
        text: `${due} ${due === 1 ? 'skill is' : 'skills are'} due for review. A short review now keeps ${due === 1 ? 'it' : 'them'} from slipping.`,
        action: (
          <Link to="/review" className={buttonClass('primary')}>
            Start a review
          </Link>
        ),
      }
    if (weakestConcept && (weakTier === 'bronze' || weakTier === 'silver'))
      return {
        text: `Your weakest skill is “${weakestConcept.label}”, at ${weakTier}. A few minutes on it moves it up.`,
        action: (
          <Link to="/skills" search={{ focus: weakestConcept.id }} className={buttonClass('primary')}>
            Find it in the skill tree
          </Link>
        ),
      }
    return undefined
  })()

  const weekText =
    daysPlayed === 0
      ? firstRun
        ? 'Nothing played yet. Your first week fills in here as you go.'
        : 'You haven’t played this week yet. Even ten minutes today helps you keep what you have learned.'
      : `You played for ${minutesText === '<1' ? 'under a minute' : `${minutesText} minutes`} over ${daysPlayed} ${daysPlayed === 1 ? 'day' : 'days'}${
          notes ? `, and ${Math.round((100 * hits) / notes)}% of your notes were right` : ''
        }. ${
          daysPlayed >= 5
            ? 'That is a steady habit, and steady beats long every time.'
            : 'Little and often works better than long sessions: try to play on a few more days next week.'
        }`

  return (
    <Page>
      <PageHeader
        title="Progress"
        intro="Where you are, honestly. The brighter a square, the more reliably you play that key. Dark squares aren’t failures: they are keys you haven’t spent time in yet."
      />

      {nextStep && (
        <Section title="Next step">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="m-0 max-w-measure text-body-lg text-pretty">{nextStep.text}</p>
            {nextStep.action}
          </div>
        </Section>
      )}

      <section
        aria-label="This week in numbers"
        className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4"
      >
        <StatTile
          label="Accuracy, last 7 days"
          value={notes ? String(Math.round((100 * hits) / notes)) : '–'}
          unit={notes ? '%' : undefined}
          trend={accuracyTrend.some((v) => v > 0) ? accuracyTrend : undefined}
        />
        <StatTile
          label="Time this week"
          value={minutesText}
          unit="min"
          trend={daysOf.map((d) => d?.minutes ?? 0)}
        />
        <StatTile label="Skills at silver or better" value={skillsSilver} />
        <StatTile label="Missions complete" value={missionsDone} />
      </section>

      <TwoColumn
        side="end"
        rail={
          <div className="flex flex-col gap-section">
            <Section title="Rank">
              <LevelBar
                level={lvl.level}
                rank={rank.rank}
                nextRank={rank.next}
                xp={snapshot.xp - lvl.current}
                next={lvl.next - lvl.current}
              />
            </Section>
            <Section title="Streak" divided>
              <Streak days={streak.days} best={streak.best} week={streak.week} />
            </Section>
            <Section title="Your week" divided>
              <p className="m-0 text-body text-pretty">{weekText}</p>
            </Section>
          </div>
        }
      >
        <Section
          title="Mastery by key"
          description="The core set of every key: scale, chords and progression. Majors run round the circle of fifths, then their relative minors, so neighbouring rows share most of their notes."
        >
          {visible.length > 0 ? (
            <MasteryHeatmap
              rows={visible.map((i) => shortKey(rows[i] as string))}
              cols={['Scale', 'Chords', 'Progression']}
              values={visible.map((i) => values[i] as number[])}
              label="Mastery by key"
            />
          ) : (
            <p className="m-0 text-body text-ink-muted">
              No key has been started yet. Play a mission and its key appears here.
            </p>
          )}
          {untouched > 0 && (
            <div className="flex flex-wrap items-center gap-3 text-body-sm text-ink-muted">
              <span className="tabular-nums">
                {showAll
                  ? `Showing all ${rows.length} keys.`
                  : `${untouched} ${untouched === 1 ? 'key' : 'keys'} not started yet.`}
              </span>
              <Button size="sm" variant="ghost" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
                {showAll ? 'Hide keys not started' : 'Show every key'}
              </Button>
            </div>
          )}
        </Section>
      </TwoColumn>
    </Page>
  )
}
