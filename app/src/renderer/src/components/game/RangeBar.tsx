import type { RangeCard } from '@/audio/ranges'
import { noteName } from '@/lib/music'

const LOW = 21
const HIGH = 108

const at = (midi: number) => `${((Math.min(Math.max(midi, LOW), HIGH) - LOW) / (HIGH - LOW)) * 100}%`

/** An instrument's range across the 88 keys: the full range faint, where it sounds best brighter. */
export function RangeBar({ card }: { card: RangeCard }) {
  const [low, high] = card.full
  const comfortable = card.comfortable
  const label = `Range ${noteName(low, 4)} to ${noteName(high, 4)}${
    comfortable ? `, best from ${noteName(comfortable[0], 4)} to ${noteName(comfortable[1], 4)}` : ''
  }`
  return (
    <div className="flex flex-col gap-1">
      <div role="img" aria-label={label} className="relative h-2 rounded-full bg-stage-300">
        <div
          className="absolute inset-y-0 rounded-full bg-sky/35"
          style={{ left: at(low), width: `calc(${at(high)} - ${at(low)})` }}
        />
        {comfortable && (
          <div
            className="absolute inset-y-0 rounded-full bg-sky"
            style={{ left: at(comfortable[0]), width: `calc(${at(comfortable[1])} - ${at(comfortable[0])})` }}
          />
        )}
      </div>
      <div className="flex justify-between text-caption text-ink-muted tabular-nums">
        <span>{noteName(low, 4)}</span>
        {comfortable && (
          <span>
            best {noteName(comfortable[0], 4)} to {noteName(comfortable[1], 4)}
          </span>
        )}
        <span>{noteName(high, 4)}</span>
      </div>
      <p className="m-0 text-body-sm text-ink-muted">{card.note}</p>
    </div>
  )
}
