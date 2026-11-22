import { useEffect, useState } from 'react'
import credits from '@/audio/credits.json'
import { expressiveGroup, isExpressive } from '@/audio/expressive'
import { INSTRUMENTS, type InstrumentDef } from '@/audio/instruments'
import { hearInstrument } from '@/audio/preview'
import { RANGES } from '@/audio/ranges'
import { creditBalance, creditEarned, micById, roomById } from '@/audio/studio'
import { newInstruments, unlockStatus } from '@/audio/unlocks'
import { RangeBar } from '@/components/game/RangeBar'
import { StudioPanel } from '@/components/game/StudioPanel'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { SegmentedControl } from '@/components/ui/inputs'
import { Page, PageHeader } from '@/components/ui/Page'
import { Section } from '@/components/ui/Panel'
import { ProgressBar } from '@/components/ui/Progress'
import { cn } from '@/lib/cn'
import { scrollBehaviour } from '@/lib/motion'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'

const FAMILIES: { family: InstrumentDef['family']; title: string; blurb: string }[] = [
  {
    family: 'Keys',
    title: 'Keyboards',
    blurb: 'Pianos, harpsichords and organs: the instruments you sketch with.',
  },
  {
    family: 'Strings',
    title: 'Strings',
    blurb: 'The sections of the orchestra, and how they play: bowed, plucked, trembling, short.',
  },
  {
    family: 'Woodwinds',
    title: 'Woodwinds',
    blurb: 'Breath and reed. Each one has a register where it sounds best.',
  },
  {
    family: 'Brass',
    title: 'Brass',
    blurb: 'Horns, trumpets and the low voices: power, and the weight at the bottom.',
  },
  {
    family: 'Plucked',
    title: 'Harps and plucked strings',
    blurb: 'Arpeggios and shimmer, from the concert harp to world instruments.',
  },
  {
    family: 'Percussion',
    title: 'Tuned percussion',
    blurb: 'Bells, mallets and glass: colour on top of the harmony.',
  },
  { family: 'Reward', title: 'Special sounds', blurb: 'Earned with the big Cues.' },
]

/** The id a family's section is reached by from the jump bar. */
const familyId = (family: string) => `family-${family.toLowerCase()}`

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

type Show = 'all' | 'yours'

export function Orchestra() {
  const snapshot = useProgress((s) => s.snapshot)
  const current = useSettings((s) => s.instrument)
  const studio = useSettings((s) => s.studio)
  const update = useSettings((s) => s.update)
  const seen = useSettings((s) => s.seenInstruments)
  const [playing, setPlaying] = useState<string>()
  const [show, setShow] = useState<Show>('all')
  const hear = (id: string) => {
    setPlaying(id)
    window.setTimeout(() => setPlaying(undefined), 1900)
    void hearInstrument(id, current)
  }
  const fresh = new Set(
    newInstruments(
      snapshot,
      seen,
      INSTRUMENTS.map((i) => i.id),
    ),
  )
  // What is new stays marked while the player looks at it, and counts as seen once they leave.
  useEffect(
    () => () => {
      const open = INSTRUMENTS.filter((i) => unlockStatus(i.id, useProgress.getState().snapshot).unlocked)
      useSettings.getState().update({ seenInstruments: open.map((i) => i.id) })
    },
    [],
  )
  const status = new Map(INSTRUMENTS.map((i) => [i.id, unlockStatus(i.id, snapshot)]))
  const owned = INSTRUMENTS.filter((i) => status.get(i.id)?.unlocked).length

  // The Studio opens by itself only when there is something to spend or switch between.
  const balance = creditBalance(snapshot, studio)
  const [studioOpen, setStudioOpen] = useState(() => balance > 0 || creditEarned(snapshot) > 0)
  const instrumentName = INSTRUMENTS.find((i) => i.id === current)?.label ?? current

  const families = FAMILIES.map((f) => {
    const all = INSTRUMENTS.filter((i) => i.family === f.family)
    return { ...f, all, shown: show === 'yours' ? all.filter((i) => status.get(i.id)?.unlocked) : all }
  }).filter((f) => f.all.length)

  return (
    <Page width="wide">
      <PageHeader
        title="Your orchestra"
        intro="New sounds arrive as you pass missions and Cues, and a few come from sticking with it. Hear the ones you have, or make one your instrument."
      />

      <div className="flex flex-col gap-5">
        <dl className="m-0 flex flex-wrap gap-x-12 gap-y-4">
          {[
            ['Your instrument', instrumentName],
            ['Room', roomById(studio.room).label],
            ['Microphone', micById(studio.mic).label],
          ].map(([term, value]) => (
            <div key={term} className="flex flex-col gap-0.5">
              <dt className="text-body-sm text-ink-muted">{term}</dt>
              <dd className="m-0 text-title font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <ProgressBar
          value={owned}
          max={INSTRUMENTS.length}
          tone="sky"
          label="Instruments in your orchestra"
          showValue
          valueText={`${owned} of ${INSTRUMENTS.length}`}
          className="max-w-reading"
        />
      </div>

      <details
        open={studioOpen}
        onToggle={(e) => setStudioOpen(e.currentTarget.open)}
        className="group flex flex-col gap-4"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 text-heading-lg font-semibold">
          <Icon
            name="chevronDown"
            size={16}
            className="-rotate-90 text-ink-muted transition-transform duration-control group-open:rotate-0"
          />
          Change the room and microphone
          <span className="text-body-sm font-normal text-ink-muted tabular-nums">
            {plural(balance, 'credit', 'credits')} to spend
          </span>
        </summary>
        <StudioPanel snapshot={snapshot} />
      </details>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Jump to a family" className="flex flex-wrap gap-2">
          {families.map(({ family, title, all }) => (
            <Button
              key={family}
              size="sm"
              variant="ghost"
              onClick={() =>
                document
                  .getElementById(familyId(family))
                  ?.scrollIntoView({ behavior: scrollBehaviour(), block: 'start' })
              }
            >
              {title}
              <span className="text-ink-faint tabular-nums">{all.length}</span>
            </Button>
          ))}
        </nav>
        <SegmentedControl<Show>
          label="Show"
          labelHidden
          value={show}
          onChange={setShow}
          options={[
            { value: 'all', label: 'Every instrument' },
            { value: 'yours', label: 'Ones I have' },
          ]}
        />
      </div>

      {families.map(({ family, title, blurb, all, shown }) => {
        const have = all.filter((i) => status.get(i.id)?.unlocked).length
        // The expressive rule is the same for a whole family, so it is said once here rather than on every card.
        const groups = [
          ...new Map(
            all.flatMap((i) => {
              const g = expressiveGroup(i.id)
              return g ? [[g.id, g] as const] : []
            }),
          ).values(),
        ]
        if (!shown.length) return null
        return (
          <Section
            key={family}
            id={familyId(family)}
            title={
              <>
                {title}{' '}
                <span className="text-body-sm font-normal text-ink-muted tabular-nums">
                  {have} of {all.length}
                </span>
              </>
            }
            description={
              <>
                {blurb}
                {groups.map((g) => (
                  <span key={g.id} className="mt-1 block">
                    Expressive mode adds vibrato from the mod wheel.{' '}
                    {(snapshot.missions[g.mission]?.stars ?? 0) > 0
                      ? 'You have earned it.'
                      : `Earn it by passing mission ${g.mission}: ${g.task.toLowerCase()}.`}
                  </span>
                ))}
              </>
            }
          >
            <div className="grid grid-cols-[repeat(auto-fill,minmax(var(--container-3xs),1fr))] gap-4">
              {shown.map((inst) => {
                const st = status.get(inst.id)
                if (!st) return null
                const inUse = current === inst.id
                const isNew = st.unlocked && !inUse && fresh.has(inst.id)
                return (
                  <article
                    key={inst.id}
                    aria-current={inUse ? 'true' : undefined}
                    className={cn(
                      'flex min-w-0 flex-col gap-2 rounded-md border p-card',
                      inUse ? 'border-selected-line bg-selected' : 'border-line bg-stage-100',
                      (isNew || playing === inst.id) && 'kl-glow',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={cn(
                          'm-0 text-body font-semibold',
                          st.unlocked ? 'text-ink' : 'text-ink-faint',
                        )}
                      >
                        {inst.label}
                        {!st.unlocked && <span className="sr-only">, not open yet</span>}
                      </h3>
                      {st.unlocked ? (
                        inUse ? (
                          <Badge>In use</Badge>
                        ) : isNew ? (
                          <Badge tone="sky">New</Badge>
                        ) : null
                      ) : (
                        <Icon name="lock" size={16} className="shrink-0 text-ink-faint" />
                      )}
                    </div>
                    {RANGES[inst.id] && (
                      <div className={cn(!st.unlocked && 'grayscale')}>
                        <RangeBar card={RANGES[inst.id] as (typeof RANGES)[string]} />
                      </div>
                    )}
                    {st.unlocked ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button
                          size="sm"
                          icon="volume"
                          aria-label={`Hear ${inst.label}`}
                          onClick={() => hear(inst.id)}
                        >
                          Hear
                        </Button>
                        {!inUse && (
                          <Button
                            size="sm"
                            aria-label={`Play with this: ${inst.label}`}
                            onClick={() => update({ instrument: inst.id })}
                          >
                            Play with this
                          </Button>
                        )}
                        {isExpressive(inst.id, snapshot) && <Badge>Expressive</Badge>}
                      </div>
                    ) : (
                      <>
                        <p className="m-0 text-body-sm text-ink-muted">{st.how}</p>
                        {st.progress && (
                          <ProgressBar
                            value={st.progress[0]}
                            max={st.progress[1]}
                            tone="sky"
                            showValue
                            valueText={`${st.progress[0]} of ${st.progress[1]}`}
                          />
                        )}
                      </>
                    )}
                  </article>
                )
              })}
            </div>
          </Section>
        )
      })}

      <Section title="Sound credits" divided>
        <ul className="m-0 flex max-w-measure list-none flex-col gap-2 p-0 text-body-sm text-ink-muted">
          {credits.map((c) => (
            <li key={c.id}>
              <strong className="font-semibold text-ink">{c.name}</strong> by {c.author} ({c.licence}):{' '}
              {c.covers}. {c.note}
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  )
}
