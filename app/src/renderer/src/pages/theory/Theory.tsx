import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ChapterRow, type ChapterState } from '@/components/theory/reading'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/Progress'
import { CRASH, crashNumber, DEEP, missionsUnlockedBy } from '@/content/theory'
import { useProgress } from '@/stores/progress'
import { PageHeader } from '../PageHeader'

export function useChapterState(): (id: string) => ChapterState {
  const snapshot = useProgress((s) => s.snapshot)
  return (id) => {
    const t = snapshot.theory[id]
    if (t) return t.state
    const n = crashNumber(id)
    // "I already know this" from a mission counts as read.
    return n !== undefined && snapshot.chapters.includes(n) ? 'read' : 'unread'
  }
}

function unlocksText(id: string): string | undefined {
  const n = crashNumber(id)
  const missions = n === undefined ? [] : missionsUnlockedBy(n)
  if (!missions.length) return undefined
  return missions.length === 1 ? `mission ${missions[0]}` : `missions ${missions[0]}–${missions.at(-1)}`
}

function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
}

function rangeText(ns: number[]): string {
  if (!ns.length) return 'none of the chapters'
  const sorted = [...ns].sort((a, b) => a - b)
  const runs: string[] = []
  let start = sorted[0] as number
  let prev = start
  for (const n of [...sorted.slice(1), Number.NaN]) {
    if (n === prev + 1) {
      prev = n
      continue
    }
    runs.push(start === prev ? `${start}` : `${start} to ${prev}`)
    start = n
    prev = n
  }
  return `chapter${sorted.length > 1 ? 's' : ''} ${runs.join(', ')}`
}

/** The reading side: Crash Course, placement test, Deep Theory and the glossary. */
export function Theory() {
  const navigate = useNavigate()
  const snapshot = useProgress((s) => s.snapshot)
  const stateOf = useChapterState()
  const [query, setQuery] = useState('')
  const open = (id: string) => void navigate({ to: '/theory/$chapterId', params: { chapterId: id } })
  const crashDone = CRASH.filter((c) => stateOf(c.id) !== 'unread').length

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-10 pt-2 pb-12">
      <PageHeader
        title="Theory"
        intro="This is the reading side of Keyline. The playing lessons will ask you for things like “the ii chord in F” or “Dm7 in first inversion”, and the chapters here are where you learn what those words mean. Every diagram can be played: with your MIDI keyboard, or by clicking its keys."
        aside={
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              void navigate({ to: '/theory/glossary', search: { q: query } })
            }}
          >
            <label className="flex h-10 items-center gap-2 rounded-sm border border-line-control bg-stage-0 px-3">
              <Icon name="search" size={16} className="text-ink-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Look something up"
                aria-label="Look something up in the glossary"
                className="w-[200px] bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-faint"
              />
            </label>
          </form>
        }
      />

      <section className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <div className="text-label font-semibold text-ink-muted uppercase">Part 1</div>
              <h2 className="m-0 font-display text-display-sm font-medium">Crash Course</h2>
            </div>
            <span className="font-mono text-[13px] text-ink-muted">
              {crashDone} / {CRASH.length} done
            </span>
          </div>
          <p className="m-0 max-w-[70ch] text-ink-muted">
            Twelve short chapters covering everything the playing course takes for granted. Each one takes ten
            minutes or less and ends with a few questions, some answered on the keyboard. You don’t need to
            finish them all before you start playing: each chapter opens the part of the course that depends
            on it.
          </p>
          {CRASH.map((c) => (
            <ChapterRow
              key={c.id}
              number={c.label.replace('Chapter ', '')}
              title={c.title}
              summary={c.summary}
              minutes={c.minutes}
              quiz={c.questions.length}
              unlocks={stateOf(c.id) === 'unread' ? unlocksText(c.id) : undefined}
              state={stateOf(c.id)}
              onClick={() => open(c.id)}
            />
          ))}
        </div>

        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-4 rounded-lg border border-[color-mix(in_oklab,var(--color-brass)_35%,var(--color-line))] bg-stage-100 p-6">
          <span className="text-label font-semibold text-brass uppercase">Placement test</span>
          <p className="m-0 text-[15px]/6">
            If you already know some theory, there is no point reading what you know. Take the test, about
            fifteen minutes, and every chapter you clearly understand will be marked as passed.
          </p>
          {snapshot.placement && (
            <p className="m-0 text-body-sm text-ink-muted">
              You took it on {formatDate(snapshot.placement.date)} and passed{' '}
              {rangeText(snapshot.placement.passed)}.
            </p>
          )}
          <Button variant="primary" onClick={() => void navigate({ to: '/theory/placement' })}>
            {snapshot.placement ? 'Take it again' : 'Take the placement test'}
          </Button>
        </aside>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="text-label font-semibold text-ink-muted uppercase">Part 2</div>
            <h2 className="m-0 font-display text-display-sm font-medium">Deep Theory</h2>
          </div>
          <Badge>Optional</Badge>
          <Button variant="secondary" icon="layers" onClick={() => void navigate({ to: '/theory/graph' })}>
            Map of ideas
          </Button>
        </div>
        <p className="m-0 max-w-[80ch] text-ink-muted">
          The full course, for when you want to understand how music works rather than just enough to play.
          Read it in order, or dip into a part when a lesson sends you here. Lessons link to the chapter
          behind them, so you can always find out why something works.
        </p>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
          {DEEP.map((p) => {
            const read = p.chapters.filter((c) => snapshot.theory[c.id]).length
            return (
              <button
                key={p.n}
                type="button"
                onClick={() => void navigate({ to: '/theory/deep/$part', params: { part: p.n } })}
                className="flex flex-col gap-2 rounded-md border border-line bg-stage-100 p-5 text-left hover:bg-stage-200"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-[26px]/none font-medium text-brass">{p.n}</span>
                  <span className="font-mono text-[12px] text-ink-muted">{p.chapters.length} chapters</span>
                </div>
                <span className="text-[16px] font-semibold text-ink">{p.title}</span>
                <span className="font-display text-[15px]/[21px] text-ink-muted italic">{p.description}</span>
                <ProgressBar value={read} max={p.chapters.length} tone="brass" className="mt-auto pt-2" />
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export function DeepPart({ part }: { part: string }) {
  const navigate = useNavigate()
  const stateOf = useChapterState()
  const p = DEEP.find((x) => x.n === part)
  if (!p) return null
  return (
    <div className="mx-auto flex max-w-[960px] flex-col gap-4 px-10 pt-2 pb-12">
      <PageHeader eyebrow={`Deep Theory · Part ${p.n}`} title={p.title} intro={p.description} />
      <div>
        <Button variant="ghost" icon="chevronLeft" onClick={() => void navigate({ to: '/theory' })}>
          All of Theory
        </Button>
      </div>
      {p.chapters.map((c, i) => (
        <ChapterRow
          key={c.id}
          number={String(i + 1)}
          title={c.title}
          minutes={c.minutes}
          state={stateOf(c.id)}
          onClick={() => void navigate({ to: '/theory/$chapterId', params: { chapterId: c.id } })}
        />
      ))}
    </div>
  )
}
