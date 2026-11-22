import type { Snapshot } from '@shared/progress'
import { audio } from '@/audio/engine'
import { hearInstrument } from '@/audio/preview'
import {
  buy,
  creditBalance,
  creditEarned,
  isOwned,
  MICS,
  type Mic,
  ROOMS,
  type Room,
  type StudioState,
} from '@/audio/studio'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { cn } from '@/lib/cn'
import { useSettings } from '@/stores/settings'

/** Where the music is heard: the room and the microphone, bought with the credit Cues earn. */
export function StudioPanel({ snapshot }: { snapshot: Snapshot }) {
  const studio = useSettings((s) => s.studio)
  const instrument = useSettings((s) => s.instrument)
  const update = useSettings((s) => s.update)
  const balance = creditBalance(snapshot, studio)

  const choose = (patch: Partial<StudioState>) => {
    const next = { ...studio, ...patch }
    update({ studio: next })
    // Apply it before the listening, so the sample is heard in the new room.
    audio.setStudio(next.room, next.mic)
    void hearInstrument(instrument, instrument)
  }
  const purchase = (group: 'room' | 'mic', id: string) => {
    const next = buy(snapshot, studio, group, id)
    if (next !== studio) choose({ ...next, [group]: id })
  }

  const card = (group: 'room' | 'mic', item: Room | Mic) => {
    const owned = isOwned(studio, group, item.id)
    const active = studio[group] === item.id
    return (
      <div
        key={item.id}
        aria-current={active ? 'true' : undefined}
        className={cn(
          'flex min-w-0 flex-col gap-2 rounded-md border p-card',
          // In use is the neutral selected state, not sky (decisions.md 11).
          active ? 'border-selected-line bg-selected' : 'border-line bg-stage-100',
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="text-body leading-5 font-semibold">{item.label}</span>
          {active ? <Badge>In use</Badge> : !owned ? <Badge>{item.cost} credit</Badge> : null}
        </div>
        <p className="m-0 text-body-sm text-ink-muted">{item.blurb}</p>
        {!active && (
          <div>
            {owned ? (
              <Button size="sm" icon="volume" onClick={() => choose({ [group]: item.id })}>
                Use
              </Button>
            ) : (
              <Button size="sm" disabled={balance < item.cost} onClick={() => purchase(group, item.id)}>
                {balance < item.cost ? `Needs ${item.cost - balance} more` : `Get for ${item.cost}`}
              </Button>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <Panel
      eyebrow="Studio"
      title={`${balance} credit to spend`}
      actions={<Badge>{creditEarned(snapshot)} earned</Badge>}
    >
      <p className="m-0 text-body-sm text-ink-muted">
        Every star on a Cue earns two credit. Spend it on the room your music is heard in and where the
        microphone stands. It changes every instrument you play.
      </p>
      <div className="flex flex-col gap-4">
        <div className="grid grid-fill-sm gap-3">{ROOMS.map((r) => card('room', r))}</div>
        <div className="grid grid-fill-sm gap-3">{MICS.map((m) => card('mic', m))}</div>
      </div>
    </Panel>
  )
}
