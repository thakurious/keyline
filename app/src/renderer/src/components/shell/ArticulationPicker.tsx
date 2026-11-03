import { articulationsFor } from '@/audio/articulations'
import { isUnlocked } from '@/audio/unlocks'
import { cn } from '@/lib/cn'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'

/** How the current instrument is played (sustained, pizzicato, muted...), when it can be played more than one way. */
export function ArticulationPicker({ className }: { className?: string }) {
  const snapshot = useProgress((s) => s.snapshot)
  const instrument = useSettings((s) => s.instrument)
  const update = useSettings((s) => s.update)
  const group = articulationsFor(instrument)
  if (!group) return null
  const options = group.options.filter((o) => isUnlocked(o.id, snapshot) || o.id === instrument)
  if (options.length < 2) return null
  return (
    <select
      aria-label="Articulation"
      value={instrument}
      onChange={(e) => update({ instrument: e.target.value })}
      className={cn(
        'h-8 max-w-[150px] cursor-pointer rounded-sm border border-line-control bg-stage-200 px-2 text-body-sm font-medium text-ink',
        className,
      )}
    >
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  )
}
