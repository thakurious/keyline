import type { Snapshot } from '@shared/progress'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { Callout } from '@/components/theory/Callout'
import { LiveFigure } from '@/components/theory/LiveFigure'
import { chapterLabel, Prose, Term } from '@/components/theory/Term'
import { Badge } from '@/components/ui/Badge'
import { Button, buttonClass } from '@/components/ui/Button'
import { ChipGroup } from '@/components/ui/choices'
import { Icon } from '@/components/ui/Icon'
import { SegmentedControl } from '@/components/ui/inputs'
import { Meta } from '@/components/ui/Meta'
import { Page, PageHeader } from '@/components/ui/Page'
import { Heading, Panel, Section } from '@/components/ui/Panel'
import { CODEX, type CodexEntry, type CodexKind, MOODS, type Mood } from '@/content/codex'
import { figureView } from '@/content/theory/figures'
import { codexDrill, isUnlocked, unlockText } from '@/engine/codex'
import { prettyNumerals } from '@/engine/practice'
import { cn } from '@/lib/cn'
import { scrollBehaviour } from '@/lib/motion'
import { usePractice } from '@/stores/practice'
import { useProgress } from '@/stores/progress'

const KIND_LABEL: Record<CodexKind, string> = {
  modes: 'Mode',
  chords: 'Chord',
  moves: 'Move',
  progressions: 'Progression',
}

type KindFilter = 'all' | CodexKind

/**
 * Numerals written one way everywhere on this page: ♭ for flats, a spaced en dash between chords, and a slash chord read
 * as "IV over 1" (the chord, then the note in the bass).
 */
function numerals(text: string): string {
  return prettyNumerals(text)
    .replace(/([A-Za-z♭♯0-9]+)\/(\d)/g, '$1 over $2')
    .replace(/\s*–\s*/g, ' – ')
}

/** How a locked card says it opens: what to play, in the same numerals as its formula. */
function unlockLine(entry: CodexEntry): string {
  return `Opens when you play ${numerals(entry.drill.progression)} once without a wrong note${entry.unlock.chapters.length ? ', or read its chapter' : ''}.`
}

/**
 * How near a locked entry is to opening: 2 when the player has already tried its skill, 1 when they have started one of
 * its missions, otherwise 0.
 */
function nearness(entry: CodexEntry, snapshot: Snapshot): number {
  const flat = (id: string) => id.replace(/b/g, '♭')
  const tried = Object.keys(snapshot.skills).map((id) => flat(id.split('@')[0] ?? id))
  if (entry.unlock.skills.some((s) => tried.includes(flat(s)))) return 2
  return (entry.unlock.missions ?? []).some((m) => snapshot.missions[m]) ? 1 : 0
}

/** The small keyboard on a card: the chord that best shows the entry's colour. A locked card's keys lose their colour. */
function CardKeys({ entry, open }: { entry: CodexEntry; open: boolean }) {
  const view = useMemo(() => figureView(entry.figure), [entry])
  const step = view.steps[entry.cardStep ?? view.steps.length - 1]
  const keys: Partial<Record<number, KeyState>> = {}
  for (const n of step?.notes ?? []) keys[n.midi] = { role: n.role }
  return (
    <div className={cn(!open && 'grayscale')}>
      <Keyboard
        low={view.low}
        high={view.high}
        keys={keys}
        labels="none"
        height={56}
        className="rounded-xs"
      />
    </div>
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
  // Set when the player picks a card, so focus follows them to the featured entry.
  const [chosen, setChosen] = useState(false)

  // The locked entry nearest to opening: what the page features before anything is open.
  const closest = useMemo(
    () =>
      CODEX.filter((e) => !isUnlocked(e, snapshot)).reduce<CodexEntry | undefined>(
        (best, e) => (!best || nearness(e, snapshot) > nearness(best, snapshot) ? e : best),
        undefined,
      ),
    [snapshot],
  )
  const started = closest ? nearness(closest, snapshot) > 0 : false

  const selected =
    CODEX.find((e) => e.id === selectedId) ??
    unlocked.find((e) => snapshot.codex[e.id] && !snapshot.codex[e.id]?.seen) ??
    unlocked[0] ??
    closest ??
    CODEX[0]
  // Why this entry is featured, when the player did not choose it and nothing is open yet.
  const why =
    selected && !selectedId && !unlocked.length && selected.id === closest?.id
      ? started
        ? 'You have already started on this one, so it is the nearest to opening.'
        : 'A good first one to open: a single short drill does it.'
      : undefined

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
    <Page>
      <PageHeader
        title="Mood codex"
        intro="Sounds that mean something. Each entry is a chord, a move or a mode that composers use for a particular feeling, with the reason it works. New entries open as you learn them in the course, in Practice or in Theory."
        aside={
          <span className="text-body-sm text-ink-muted tabular-nums">
            {unlocked.length} of {CODEX.length} open
          </span>
        }
      />

      {!loaded ? (
        <p role="status" className="m-0 text-ink-muted">
          Loading your Codex…
        </p>
      ) : (
        <>
          {selected && (
            <Featured
              key={selected.id}
              entry={selected}
              open={isUnlocked(selected, snapshot)}
              fresh={fresh.has(selected.id)}
              why={why}
              focusOnShow={chosen}
              onPractise={() => practise(selected)}
            />
          )}

          <Section title="All entries">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <ChipGroup
                label="Mood"
                labelHidden
                options={(['All', ...MOODS] as const).map((m) => ({ value: m, label: m }))}
                value={mood}
                onChange={(m) => setMood(m)}
              />
              <SegmentedControl<KindFilter>
                label="Kind"
                labelHidden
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

            {shown.length === 0 ? (
              <div className="flex flex-col items-start gap-3">
                <p className="m-0 text-ink-muted">
                  Nothing in the Codex matches both of those filters yet. Try another mood or another kind.
                </p>
                <Button
                  onClick={() => {
                    setMood('All')
                    setKind('all')
                  }}
                >
                  Show every entry
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(var(--container-3xs),1fr))] gap-4">
                {shown.map((e) => {
                  const open = isUnlocked(e, snapshot)
                  const isNew = open && fresh.has(e.id)
                  return (
                    <button
                      key={e.id}
                      type="button"
                      data-entry={e.id}
                      data-locked={open ? undefined : 'true'}
                      aria-current={e.id === selected?.id ? 'true' : undefined}
                      onClick={() => {
                        setSelectedId(e.id)
                        setChosen(true)
                        window.scrollTo({ top: 0, behavior: scrollBehaviour() })
                        document.querySelector('main')?.scrollTo({ top: 0, behavior: scrollBehaviour() })
                      }}
                      className={cn(
                        'flex min-w-0 flex-col gap-2 rounded-md border border-line bg-stage-100 p-card text-left transition-colors duration-control hover:border-line-control aria-[current=true]:border-selected-line aria-[current=true]:bg-selected',
                        isNew && 'kl-glow',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 text-caption text-ink-muted">
                        <span className="min-w-0 truncate tabular-nums">{numerals(e.formula)}</span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          {isNew && <Badge tone="sky">New</Badge>}
                          {!open && <Icon name="lock" size={12} />}
                          {KIND_LABEL[e.kind]}
                        </span>
                      </div>
                      <h3
                        className={cn(
                          'm-0 text-heading font-semibold text-balance',
                          open ? 'text-ink' : 'text-ink-faint',
                        )}
                      >
                        {e.name}
                        {!open && <span className="sr-only">, not open yet</span>}
                      </h3>
                      <p className="m-0 line-clamp-2 text-body-sm text-ink-muted">{e.feeling}</p>
                      <CardKeys entry={e} open={open} />
                      <p className="m-0 line-clamp-3 flex-1 text-body-sm text-ink-muted">
                        {open ? e.film : unlockLine(e)}
                      </p>
                    </button>
                  )
                })}
              </div>
            )}
          </Section>
        </>
      )}
    </Page>
  )
}

function Featured({
  entry,
  open,
  fresh,
  why,
  focusOnShow,
  onPractise,
}: {
  entry: CodexEntry
  open: boolean
  fresh: boolean
  why?: string
  /** The player chose this card: move focus here, so keyboard users are not left behind where they clicked. */
  focusOnShow: boolean
  onPractise: () => void
}) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (focusOnShow) box.current?.focus({ preventScroll: true })
  }, [focusOnShow])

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
  const name = (
    <>
      <h2 className="m-0 font-display text-display-section font-medium text-balance">{entry.name}</h2>
      <p className="m-0 font-display text-display-sm text-ink-muted italic">{entry.feeling}</p>
    </>
  )

  if (!open) {
    return (
      <section
        ref={box}
        tabIndex={-1}
        data-featured={entry.id}
        aria-label={entry.name}
        className="rounded-md"
      >
        <Panel tone="lit" className="gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge icon="lock">Not open yet</Badge>
            <Meta items={[KIND_LABEL[entry.kind], numerals(entry.formula)]} />
          </div>
          {name}
          {why && <p className="m-0 text-body-lg text-ink-muted">{why}</p>}
          <p className="m-0 max-w-measure text-body-lg">{unlockText(entry)}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button variant="primary" icon="target" onClick={onPractise}>
              Practise it to open it
            </Button>
            {theoryLink}
          </div>
        </Panel>
      </section>
    )
  }

  return (
    <section ref={box} tabIndex={-1} data-featured={entry.id} aria-label={entry.name} className="rounded-md">
      <Panel tone="lit" className="flex-row flex-wrap gap-8">
        <div className="flex min-w-0 flex-[1_1_24rem] flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {fresh && (
              <Badge tone="sky" icon="sparkle">
                Newly unlocked
              </Badge>
            )}
            <Meta items={[KIND_LABEL[entry.kind], numerals(entry.formula)]} />
          </div>
          {name}
          {entry.about.map((p) => (
            <p key={p.slice(0, 24)} className="m-0 max-w-measure text-body-lg">
              <Prose text={p} />
            </p>
          ))}
          <div className="flex flex-col gap-1">
            <Heading level={3}>In film music</Heading>
            <p className="m-0 max-w-measure text-body-lg text-ink-muted">{entry.film}</p>
          </div>
          <p className="m-0 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-body-sm text-ink-muted">
            <span>Words to look up</span>
            {entry.terms.map((t) => (
              <span key={t} className="tabular-nums">
                <Term text={t} />
              </span>
            ))}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button variant="primary" icon="target" onClick={onPractise}>
              Practise this
            </Button>
            {theoryLink}
          </div>
          {chapter && (
            <p className="m-0 text-body-sm text-ink-muted">
              {entry.chapterNote ?? `The theory behind it is in ${chapter}.`}
            </p>
          )}
        </div>
        <div className="flex min-w-0 flex-[1_1_22rem] flex-col gap-3">
          <LiveFigure figure={entry.figure} caption={entry.caption} />
          <Callout kind="keys">{entry.play}</Callout>
        </div>
      </Panel>
    </section>
  )
}
