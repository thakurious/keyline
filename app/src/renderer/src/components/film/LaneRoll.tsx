import type { FilmNote } from '@shared/progress'

/** A lane's notes as a small piano roll: time across, pitch up. Decoration that shows the shape of the part. */
export function LaneRoll({
  notes,
  beats,
  tone = 'var(--color-sky)',
}: {
  notes: FilmNote[]
  beats: number
  tone?: string
}) {
  if (!notes.length || beats <= 0) return <div className="h-8 rounded-sm bg-stage-200" />
  const low = Math.min(...notes.map((n) => n.midi))
  const high = Math.max(...notes.map((n) => n.midi))
  const span = Math.max(high - low, 11)
  return (
    <svg
      viewBox="0 0 400 32"
      preserveAspectRatio="none"
      aria-hidden
      className="h-8 w-full rounded-sm bg-stage-200"
    >
      {notes.map((n, i) => (
        <rect
          // biome-ignore lint/suspicious/noArrayIndexKey: notes have no identity of their own
          key={i}
          x={(n.start / beats) * 400}
          y={28 - ((n.midi - low) / span) * 24}
          width={Math.max(2, (n.dur / beats) * 400 - 1)}
          height={3}
          rx={1}
          fill={tone}
          opacity={0.45 + (n.velocity / 127) * 0.5}
        />
      ))}
    </svg>
  )
}
