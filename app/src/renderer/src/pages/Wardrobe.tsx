import { levelFor, rankFor } from '@shared/rules'
import { useEffect, useState } from 'react'
import { useWornSkins } from '@/app/useSkins'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { SegmentedControl } from '@/components/ui/inputs'
import { Meta } from '@/components/ui/Meta'
import { Page } from '@/components/ui/Page'
import { ProgressBar } from '@/components/ui/Progress'
import { SkinStagePreview, SkinThumb } from '@/components/wardrobe/SkinPreview'
import { SKINS } from '@/content/skins'
import { crownCounts } from '@/engine/crowns'
import { isOwned, type Skin, type SkinSlot, SLOTS, skinStatus } from '@/engine/skins'
import { cn } from '@/lib/cn'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

export function Wardrobe() {
  const snapshot = useProgress((s) => s.snapshot)
  const equipped = useSettings((s) => s.equipped)
  const seen = useSettings((s) => s.seenSkins)
  const name = useSettings((s) => s.playerName)
  const update = useSettings((s) => s.update)
  const worn = useWornSkins()
  const [slot, setSlot] = useState<SkinSlot>('lane')
  const [previewId, setPreviewId] = useState<string>()
  // Counts up each time the preview should play its phrase again: on a try-on and on wearing a look.
  const [replay, setReplay] = useState(0)

  // What is new stays marked while the player looks, and counts as seen once they leave.
  const fresh = new Set(
    SKINS.filter((s) => isOwned(s, snapshot) && seen && !seen.includes(s.id)).map((s) => s.id),
  )
  // biome-ignore lint/correctness/useExhaustiveDependencies: written on leaving, from the latest snapshot
  useEffect(
    () => () => {
      const owned = SKINS.filter((s) => isOwned(s, useProgress.getState().snapshot)).map((s) => s.id)
      useSettings.getState().update({ seenSkins: owned })
    },
    [],
  )

  const previewing = SKINS.find((s) => s.id === previewId)
  const shown = worn.map((w) => (previewing && previewing.slot === w.slot ? previewing : w))
  // The default title is simply your rank; a worn one replaces it.
  const titleSkin = worn.find((w) => w.slot === 'title')
  const wornTitle = titleSkin && titleSkin.unlock.kind !== 'default' ? titleSkin.title : undefined
  const { level } = levelFor(snapshot.xp)
  const crowns = crownCounts(snapshot)
  const owned = SKINS.filter((s) => isOwned(s, snapshot)).length

  const wear = (skin: Skin) => {
    update({ equipped: { ...equipped, [skin.slot]: skin.id } })
    setReplay((n) => n + 1)
  }
  const items = SKINS.filter((s) => s.slot === slot)

  return (
    <Page width="wide">
      <PageHeader
        title="Wardrobe"
        intro={`${owned} of ${SKINS.length} looks earned. Try any look on the preview, then wear it. Looks are earned by playing; there is nothing to buy.`}
      />

      <section aria-label="Your title" className="flex flex-col gap-1">
        <h2 className="m-0 text-title font-semibold">{name || 'You'}</h2>
        <Meta
          items={[
            wornTitle ?? rankFor(snapshot.xp).rank,
            `Level ${level}`,
            `${crowns.nodes} ${crowns.nodes === 1 ? 'crown' : 'crowns'}${
              crowns.branches ? `, ${crowns.branches} for a whole branch` : ''
            }`,
          ]}
        />
      </section>

      <SkinStagePreview skins={shown} replay={replay} />

      <div className="flex flex-col gap-section">
        <SegmentedControl<SkinSlot>
          label="Slot"
          labelHidden
          hint={SLOTS.find((s) => s.id === slot)?.blurb}
          options={SLOTS.map((s) => ({ value: s.id, label: s.label }))}
          value={slot}
          onChange={(v) => {
            setSlot(v)
            setPreviewId(undefined)
          }}
        />

        <h2 className="sr-only">Looks for this part</h2>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))] gap-4 p-0">
          {items.map((skin) => {
            const status = skinStatus(skin, snapshot)
            const isWorn = worn.some((w) => w.id === skin.id)
            const close = !status.owned && status.progress && status.progress[0] / status.progress[1] >= 0.5
            return (
              <li
                key={skin.id}
                aria-current={isWorn ? 'true' : undefined}
                className={cn(
                  'flex min-w-0 flex-col gap-2.5 rounded-md border p-card',
                  isWorn
                    ? 'border-selected-line bg-selected'
                    : cn('bg-stage-100', previewId === skin.id ? 'border-line-control' : 'border-line'),
                )}
              >
                <button
                  type="button"
                  aria-label={`Try ${skin.name} on the preview`}
                  aria-pressed={previewId === skin.id}
                  onClick={() => {
                    setPreviewId(skin.id)
                    setReplay((n) => n + 1)
                  }}
                  className="block w-full cursor-pointer rounded-sm text-left"
                >
                  {status.owned || close ? (
                    <div className={cn(!status.owned && 'opacity-60')}>
                      <SkinThumb skin={skin} />
                    </div>
                  ) : (
                    <div className="grid h-19 place-items-center rounded-sm border border-dashed border-line text-ink-faint">
                      <Icon name="lock" size={18} />
                    </div>
                  )}
                </button>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="m-0 text-body font-semibold">{skin.name}</h3>
                  {isWorn ? <Badge>Worn</Badge> : fresh.has(skin.id) ? <Badge tone="sky">New</Badge> : null}
                </div>
                <p className="m-0 text-body-sm text-ink-muted">{skin.blurb}</p>
                {status.owned ? (
                  !isWorn && (
                    <div>
                      <Button size="sm" onClick={() => wear(skin)}>
                        Wear {skin.name}
                      </Button>
                    </div>
                  )
                ) : (
                  <>
                    <p className="m-0 text-body-sm text-ink-muted">{status.how}</p>
                    {status.progress && (
                      <ProgressBar
                        value={status.progress[0]}
                        max={status.progress[1]}
                        tone="sky"
                        showValue
                        valueText={`${status.progress[0]} of ${status.progress[1]}`}
                      />
                    )}
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </Page>
  )
}
