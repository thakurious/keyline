import { useEffect } from 'react'
import { audio } from '@/audio/engine'
import { INSTRUMENTS, type InstrumentDef } from '@/audio/instruments'
import { newInstruments, unlockStatus } from '@/audio/unlocks'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/Progress'
import { cn } from '@/lib/cn'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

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

/** Plays a chord on an instrument without changing the one the player chose, then goes back to theirs. */
async function hear(id: string, current: string) {
  await audio.setInstrument(id)
  audio.playChord([60, 64, 67, 72], 1.8)
  window.setTimeout(() => void audio.setInstrument(current), 2300)
}

export function Orchestra() {
  const snapshot = useProgress((s) => s.snapshot)
  const current = useSettings((s) => s.instrument)
  const update = useSettings((s) => s.update)
  const seen = useSettings((s) => s.seenInstruments)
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

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-10 pt-2 pb-12">
      <PageHeader
        title="The Orchestra"
        intro={`${owned} of ${INSTRUMENTS.length} instruments in your orchestra. New sounds arrive as you pass missions and Cues, and a few come from sticking with it. Hear any of them, or make one your instrument.`}
      />
      <ProgressBar
        value={owned}
        max={INSTRUMENTS.length}
        tone="sky"
        showValue
        valueText={`${owned} / ${INSTRUMENTS.length}`}
      />
      {FAMILIES.map(({ family, title, blurb }) => {
        const list = INSTRUMENTS.filter((i) => i.family === family)
        if (!list.length) return null
        const have = list.filter((i) => status.get(i.id)?.unlocked).length
        return (
          <section key={family} className="flex flex-col gap-3">
            <header className="flex flex-col gap-0.5">
              <h2 className="m-0 text-heading font-semibold text-ink">
                {title}{' '}
                <span className="text-body-sm font-normal text-ink-muted">
                  {have} of {list.length}
                </span>
              </h2>
              <p className="m-0 text-body-sm text-ink-muted">{blurb}</p>
            </header>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
              {list.map((inst) => {
                const st = status.get(inst.id)
                if (!st) return null
                return (
                  <div
                    key={inst.id}
                    className={cn(
                      'flex min-w-0 flex-col gap-2 rounded-md border border-line bg-stage-100 p-4',
                      !st.unlocked && 'opacity-80',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={cn(
                          'text-[14px]/5 font-semibold',
                          st.unlocked ? 'text-ink' : 'text-ink-muted',
                        )}
                      >
                        {inst.label}
                      </div>
                      {st.unlocked ? (
                        current === inst.id ? (
                          <Badge tone="sky">In use</Badge>
                        ) : fresh.has(inst.id) ? (
                          <Badge tone="brass">New</Badge>
                        ) : null
                      ) : (
                        <Icon name="lock" size={16} className="text-ink-faint" />
                      )}
                    </div>
                    {st.unlocked ? (
                      <div className="flex gap-2">
                        <Button size="sm" icon="volume" onClick={() => void hear(inst.id, current)}>
                          Hear
                        </Button>
                        {current !== inst.id && (
                          <Button size="sm" onClick={() => update({ instrument: inst.id })}>
                            Use
                          </Button>
                        )}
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
                            valueText={`${st.progress[0]} / ${st.progress[1]}`}
                          />
                        )}
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
