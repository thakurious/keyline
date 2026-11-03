import { coreSkills } from '@shared/achievements'
import type { Tier } from '@shared/progress'
import { addDays, computeStreak, levelFor, rankFor } from '@shared/rules'
import { MasteryHeatmap } from '@/components/game/MasteryHeatmap'
import { LevelBar, Streak } from '@/components/game/rewards'
import { Panel } from '@/components/ui/Panel'
import { StatTile } from '@/components/ui/StatTile'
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
  const today = localDate()
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const daysOf = week.map((d) => snapshot.days[d])

  const minutes = daysOf.reduce((a, d) => a + (d?.minutes ?? 0), 0)
  const hits = daysOf.reduce((a, d) => a + (d?.hits ?? 0), 0)
  const notes = daysOf.reduce((a, d) => a + (d?.notes ?? 0), 0)
  const accuracyTrend = daysOf.map((d) => (d?.notes ? (100 * d.hits) / d.notes : 0))
  const daysPlayed = daysOf.filter((d) => (d?.sessions ?? 0) > 0).length
  const minutesText = minutes > 0 && minutes < 1 ? '<1' : String(Math.round(minutes))
  const skillsSilver = Object.values(snapshot.skills).filter((s) => s.tier && s.tier !== 'bronze').length
  const skillsTotal = Object.values(snapshot.skills).filter((s) => s.tier).length
  const missionsDone = Object.values(snapshot.missions).filter((m) => m.stars > 0).length
  const streak = computeStreak(snapshot.days, budget, today)
  const lvl = levelFor(snapshot.xp)
  const rank = rankFor(snapshot.xp)

  // Rows round the circle of fifths, majors then their relative minors, against each key's core set.
  const rows = [...CIRCLE.map((c) => c.major), ...CIRCLE.map((c) => c.minor)]
  const cols = ['Scale', 'Chords', 'Progression']
  const values = rows.map((key) =>
    coreSkills(key).map((c) => {
      const tier = snapshot.skills[`${c.concept}@${key}`]?.tier
      return tier ? TIER_VALUE[tier] : 0
    }),
  )

  const weekText =
    daysPlayed === 0
      ? 'You haven’t played this week yet. Even ten minutes today keeps everything you have learned fresh.'
      : `This week you played for ${minutesText === '<1' ? 'under a minute' : `${minutesText} minutes`} over ${daysPlayed} ${daysPlayed === 1 ? 'day' : 'days'}${
          notes ? `, and ${Math.round((100 * hits) / notes)}% of your notes were right` : ''
        }. ${
          daysPlayed >= 5
            ? 'That is a steady habit, and steady beats long every time.'
            : 'Little and often works better than long sessions: try to play on a few more days next week.'
        }`

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        title="Progress"
        intro="An honest picture of where you are. The grid shows which keys your hands know, and the brighter a square, the more reliably you play it. Dark squares aren’t failures. They are simply keys you haven’t spent time in yet."
      />

      <section className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4">
        <StatTile
          label="Accuracy · 7 days"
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
        <StatTile label="Skills at silver or better" value={skillsSilver} unit={`/ ${skillsTotal}`} />
        <StatTile label="Missions complete" value={missionsDone} />
      </section>

      <section className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-4 rounded-md border border-line bg-stage-100 p-6">
          <div>
            <div className="text-label font-semibold text-ink-muted uppercase">Mastery</div>
            <h2 className="m-0 text-heading font-semibold">The core set of every key</h2>
          </div>
          <MasteryHeatmap rows={rows.map(shortKey)} cols={cols} values={values} />
          <p className="m-0 text-body-sm text-ink-muted">
            Majors run round the circle of fifths, then their relative minors, so neighbouring rows share most
            of their notes.
          </p>
        </div>
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
          <Panel eyebrow="Rank">
            <LevelBar
              level={lvl.level}
              rank={rank.rank}
              nextRank={rank.next}
              xp={snapshot.xp - lvl.current}
              next={lvl.next - lvl.current}
            />
          </Panel>
          <Panel eyebrow="Streak">
            <Streak days={streak.days} best={streak.best} week={streak.week} />
          </Panel>
          <Panel eyebrow="Your week">
            <p className="m-0 text-[15px]/6">{weekText}</p>
          </Panel>
        </div>
      </section>
    </div>
  )
}
