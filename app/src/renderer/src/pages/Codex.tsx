import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { Callout } from '@/components/theory/Callout'
import { LiveFigure } from '@/components/theory/LiveFigure'
import { chapterLabel, Prose, Term } from '@/components/theory/Term'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonClass } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { SegmentedControl } from '@/components/ui/inputs'
import { Eyebrow } from '@/components/ui/Panel'
import { CODEX, type CodexEntry, type CodexKind, MOODS, type Mood } from '@/content/codex'
import { figureView } from '@/content/theory/figures'
import { codexDrill, isUnlocked, unlockHint, unlockText } from '@/engine/codex'
import { cn } from '@/lib/cn'
import { usePractice } from '@/stores/practice'
import { useProgress } from '@/stores/progress'
import { PageHeader } from './PageHeader'

const KIND_LABEL: Record<CodexKind, string> = {
  modes: 'Mode',
  chords: 'Chord',
  moves: 'Move',
  progressions: 'Progression',
}

type KindFilter = 'all' | CodexKind

/** The small keyboard on a card: the chord that best shows the entry's colour. */
function CardKeys({ entry }: { entry: CodexEntry }) {
  const view = useMemo(() => figureView(entry.figure), [entry])
  const step = view.steps[entry.cardStep ?? view.steps.length - 1]
  const keys: Partial<Record<number, KeyState>> = {}
  for (const n of step?.notes ?? []) keys[n.midi] = { role: n.role }
  return (
    <Keyboard
      low={view.low}
      high={view.high}
      keys={keys}
      labels="none"
      height={56}
      className="rounded-[4px]"
    />
  )
}

/** Mood Codex: a playable library of the colours composers reach for, opening as the player learns them. */
export function Codex({ entryId }: { entryId?: string }) {
  const navigate = useNavigate()
  const snapshot = useProgress((s) => s.snapshot)
  const loaded = useProgress((s) => s.loaded)
  const [mood, setMood] = useState<Mood | 'All'>('All')
  const [kind, setKind] = useState<KindFilter>('all')

  // Entries that were new when the page opened keep their badge for this visit, even once marked as seen.
  const [fresh, setFresh] = useState<Set<string>>(new Set())
  useEffect(() => {
    if (loaded)
      setFresh(
        (prev) =>
          new Set([
            ...prev,
            ...Object.entries(snapshot.codex)
              .filter(([, c]) => !c.seen)
              .map(([id]) => id),
          ]),
      )
  }, [loaded, snapshot.codex])

  const unlocked = CODEX.filter((e) => isUnlocked(e, snapshot))
  const [selectedId, setSelectedId] = useState<string | undefined>(entryId)
  const selected =
    CODEX.find((e) => e.id === selectedId) ??
    unlocked.find((e) => snapshot.codex[e.id] && !snapshot.codex[e.id]?.seen) ??
    unlocked[0] ??
    CODEX[0]

  // Opening an entry marks it as seen.
  useEffect(() => {
    if (selected && snapshot.codex[selected.id] && !snapshot.codex[selected.id]?.seen)
      void useProgress.getState().markCodexSeen([selected.id])
  }, [selected, snapshot.codex])

  const shown = CODEX.filter(
    (e) => (mood === 'All' || e.moods.includes(mood)) && (kind === 'all' || e.kind === kind),
  )

  const practise = (entry: CodexEntry) => {
    usePractice.getState().replace(codexDrill(entry))
    void navigate({ to: '/practice' })
  }

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        title="Mood Codex"
        intro="This is your library of sounds that mean something. Each entry is a chord, a move or a mode that composers reach for when they want a particular feeling, with an explanation of why it works. New entries appear as you learn them in the course, in Practice or in Theory, so the Codex grows with you."
        aside={
          <span className="font-mono text-data text-ink-muted">
            {unlocked.length} of {CODEX.length} open
          </span>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <fieldset aria-label="Mood" className="m-0 flex flex-wrap gap-1.5 border-0 p-0">
          {(['All', ...MOODS] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mood === m}
              onClick={() => setMood(m)}
              className="h-[30px] rounded-full border border-line-control px-3 text-body-sm font-medium text-ink-muted hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-stage-100"
            >
              {m}
            </button>
          ))}
        </fieldset>
        <SegmentedControl<KindFilter>
          label="Kind"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'all', label: 'All' },
            { value: 'modes', label: 'Modes' },
            { value: 'chords', label: 'Chords' },
            { value: 'moves', label: 'Moves' },
            { value: 'progressions', label: 'Progressions' },
          ]}
        />
      </div>

      {selected && (
        <Featured
          key={selected.id}
          entry={selected}
          open={isUnlocked(selected, snapshot)}
          fresh={fresh.has(selected.id)}
          onPractise={() => practise(selected)}
        />
      )}

      {shown.length === 0 ? (
        <p className="m-0 text-ink-muted">
          Nothing in the Codex matches both of those filters yet. Try another mood, or choose All.
        </p>
      ) : (
        <section className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3.5" aria-label="Entries">
          {shown.map((e) => {
            const open = isUnlocked(e, snapshot)
            return (
              <button
                key={e.id}
                type="button"
                data-entry={e.id}
                data-locked={open ? undefined : 'true'}
                aria-current={e.id === selected?.id ? 'true' : undefined}
                onClick={() => {
                  setSelectedId(e.id)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                  document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className={cn(
                  'flex flex-col gap-2.5 rounded-md border border-line bg-stage-100 p-[18px] text-left transition-colors hover:border-line-control aria-[current=true]:border-brass/60',
                  !open && 'opacity-55',
                  open && fresh.has(e.id) && 'kl-glow border-brass/50',
                )}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[13px] text-brass">{e.formula}</span>
                  <span className="flex items-center gap-1 text-[12px] text-ink-muted">
                    {!open && <Icon name="lock" size={12} />}
                    {fresh.has(e.id) && open ? <span className="text-brass">New · </span> : null}
                    {KIND_LABEL[e.kind]}
                  </span>
                </div>
                <h3 className="m-0 min-h-[52px] font-display text-[21px]/[26px] font-medium text-ink">
                  {e.name}
                </h3>
                <p className="m-0 min-h-[42px] font-display text-[15px]/[21px] text-ink-muted italic">
                  {e.feeling}
                </p>
                <CardKeys entry={e} />
                <p className="m-0 line-clamp-3 flex-1 text-[13px]/[19px] text-ink-muted">
                  {open ? e.film : unlockHint(e)}
                </p>
              </button>
            )
          })}
        </section>
      )}
    </div>
  )
}

function Featured({
  entry,
  open,
  fresh,
  onPractise,
}: {
  entry: CodexEntry
  open: boolean
  fresh: boolean
  onPractise: () => void
}) {
  const chapter = chapterLabel(entry.chapter)
  const theoryLink = chapter && (
    <Link
      to="/theory/$chapterId"
      params={{ chapterId: entry.chapter }}
      className={cn(buttonClass('ghost'), 'no-underline')}
    >
      <Icon name="book" size={16} /> Read the theory
    </Link>
  )

  if (!open) {
    return (
      <section
        data-featured={entry.id}
        className="flex flex-col gap-3 rounded-lg border border-line bg-stage-100 p-7"
        aria-label={entry.name}
      >
        <div className="flex items-center gap-2">
          <Badge icon="lock">Not open yet</Badge>
          <span className="font-mono text-[12px] text-ink-muted">{KIND_LABEL[entry.kind]}</span>
        </div>
        <h2 className="m-0 font-display text-[34px]/[40px] font-medium">{entry.name}</h2>
        <p className="m-0 font-display text-[19px]/[27px] text-ink-muted italic">{entry.feeling}</p>
        <p className="m-0 max-w-[70ch] text-[15px]/[25px]">{unlockText(entry)}</p>
        <p className="m-0 max-w-[70ch] text-[15px]/[25px] text-ink-muted">
          The quickest way is to practise it: the drill below plays {entry.formula} in a few keys, and the
          entry opens as soon as you get through one of them without a wrong note.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="primary" icon="target" onClick={onPractise}>
            Practise it to open it
          </Button>
          {theoryLink}
        </div>
      </section>
    )
  }

  return (
    <section
      data-featured={entry.id}
      aria-label={entry.name}
      className="flex flex-wrap gap-7 rounded-lg border border-line bg-[radial-gradient(120%_140%_at_100%_0%,color-mix(in_oklab,var(--color-note-seventh)_16%,var(--color-stage-100))_0%,var(--color-stage-100)_60%)] p-7"
    >
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3">
        <div className="flex items-center gap-2">
          {fresh && (
            <Badge tone="brass" icon="sparkle">
              Newly unlocked
            </Badge>
          )}
          <span className="font-mono text-[12px] text-ink-muted">
            {KIND_LABEL[entry.kind]} · {entry.formula}
          </span>
        </div>
        <h2 className="m-0 font-display text-[34px]/[40px] font-medium">{entry.name}</h2>
        <p className="m-0 font-display text-[19px]/[27px] text-ink-muted italic">{entry.feeling}</p>
        {entry.about.map((p) => (
          <p key={p.slice(0, 24)} className="m-0 text-[15px]/[25px]">
            <Prose text={p} />
          </p>
        ))}
        <div className="flex flex-col gap-1">
          <Eyebrow>In film music</Eyebrow>
          <p className="m-0 text-[15px]/[25px] text-ink-muted">{entry.film}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-body-sm text-ink-muted">
          <span>Terms:</span>
          {entry.terms.map((t) => (
            <span
              key={t}
              className="rounded-[6px] border border-line bg-stage-200 px-2 py-0.5 font-mono text-ink"
            >
              <Term text={t} />
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Button variant="primary" icon="target" onClick={onPractise}>
            Practise this
          </Button>
          {theoryLink}
        </div>
        {chapter && (
          <p className="m-0 text-body-sm text-ink-faint">
            {entry.chapterNote ?? `The theory behind it is in ${chapter}.`}
          </p>
        )}
      </div>
      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-3">
        <LiveFigure figure={entry.figure} caption={entry.caption} />
        <Callout kind="keys">{entry.play}</Callout>
      </div>
    </section>
  )
}
