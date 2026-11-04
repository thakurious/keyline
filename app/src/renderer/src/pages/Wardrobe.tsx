import { levelFor, rankFor } from '@shared/rules'
import { useEffect, useState } from 'react'
import { useWornSkins } from '@/app/useSkins'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { SegmentedControl } from '@/components/ui/inputs'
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

  const wear = (skin: Skin) => update({ equipped: { ...equipped, [skin.slot]: skin.id } })
  const items = SKINS.filter((s) => s.slot === slot)

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        title="Wardrobe"
        intro={`${owned} of ${SKINS.length} looks earned. Wear one, or click any look to try it on the preview first. Looks are earned by playing; there is nothing to buy.`}
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-line bg-stage-100 px-5 py-3">
        <span className="font-display text-[22px] font-medium">{name || 'You'}</span>
        <span className="text-body-sm text-ink-muted">
          {rankFor(snapshot.xp).rank} · level {level} · {crowns.nodes}{' '}
          {crowns.nodes === 1 ? 'crown' : 'crowns'}
          {crowns.branches ? `, ${crowns.branches} for a whole branch` : ''}
          {wornTitle && wornTitle !== rankFor(snapshot.xp).rank ? ` · ${wornTitle}` : ''}
        </span>
      </div>

      <SkinStagePreview skins={shown} />

      <SegmentedControl<SkinSlot>
        label="Slot"
        options={SLOTS.map((s) => ({ value: s.id, label: s.label }))}
        value={slot}
        onChange={(v) => {
          setSlot(v)
          setPreviewId(undefined)
        }}
      />
      <p className="m-0 -mt-3 text-body-sm text-ink-muted">{SLOTS.find((s) => s.id === slot)?.blurb}</p>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
        {items.map((skin) => {
          const status = skinStatus(skin, snapshot)
          const isWorn = worn.some((w) => w.id === skin.id)
          const close = !status.owned && status.progress && status.progress[0] / status.progress[1] >= 0.5
          return (
            <div
              key={skin.id}
              className={cn(
                'flex min-w-0 flex-col gap-2.5 rounded-md border bg-stage-100 p-4',
                isWorn ? 'border-brass/60' : previewId === skin.id ? 'border-sky/60' : 'border-line',
                fresh.has(skin.id) && 'kl-glow border-brass/50',
              )}
            >
              <button
                type="button"
                aria-label={`Try ${skin.name} on the preview`}
                onClick={() => setPreviewId(skin.id)}
                className="block w-full cursor-pointer text-left"
              >
                {status.owned || close ? (
                  <div className={cn(!status.owned && 'opacity-60')}>
                    <SkinThumb skin={skin} />
                  </div>
                ) : (
                  <div className="grid h-[76px] place-items-center rounded-sm border border-dashed border-line text-ink-faint">
                    <Icon name="lock" size={18} />
                  </div>
                )}
              </button>
              <div className="flex items-start justify-between gap-2">
                <span className="text-[14px]/5 font-semibold">{skin.name}</span>
                {isWorn ? (
                  <Badge tone="brass">Worn</Badge>
                ) : fresh.has(skin.id) ? (
                  <Badge tone="brass">New</Badge>
                ) : null}
              </div>
              <p className="m-0 text-body-sm text-ink-muted">{skin.blurb}</p>
              {status.owned ? (
                !isWorn && (
                  <div>
                    <Button size="sm" variant="primary" onClick={() => wear(skin)}>
                      Wear it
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
                      valueText={`${status.progress[0]} / ${status.progress[1]}`}
                    />
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
