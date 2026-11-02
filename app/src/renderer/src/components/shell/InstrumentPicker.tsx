import { INSTRUMENTS } from '@/audio/instruments'
import { isUnlocked } from '@/audio/unlocks'
import { cn } from '@/lib/cn'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'

const FAMILIES = ['Keys', 'Strings', 'Woodwinds', 'Brass', 'Plucked', 'Percussion', 'Reward'] as const
const TITLES: Record<(typeof FAMILIES)[number], string> = {
  Keys: 'Keyboards',
  Strings: 'Strings',
  Woodwinds: 'Woodwinds',
  Brass: 'Brass',
  Plucked: 'Harps and plucked strings',
  Percussion: 'Tuned percussion',
  Reward: 'Special sounds',
}

/** Any instrument the player has unlocked, grouped by family. Changing it changes the instrument everywhere. */
export function InstrumentPicker({ className }: { className?: string }) {
  const snapshot = useProgress((s) => s.snapshot)
  const instrument = useSettings((s) => s.instrument)
  const update = useSettings((s) => s.update)
  return (
    <select
      aria-label="Instrument"
      value={instrument}
      onChange={(e) => update({ instrument: e.target.value })}
      className={cn(
        'h-8 max-w-[190px] cursor-pointer rounded-sm border border-line-control bg-stage-200 px-2 text-body-sm font-medium text-ink',
        className,
      )}
    >
      {FAMILIES.map((family) => {
        const list = INSTRUMENTS.filter(
          (i) => i.family === family && (isUnlocked(i.id, snapshot) || i.id === instrument),
        )
        return list.length ? (
          <optgroup key={family} label={TITLES[family]}>
            {list.map((i) => (
              <option key={i.id} value={i.id}>
                {i.label}
              </option>
            ))}
          </optgroup>
        ) : null
      })}
    </select>
  )
}
