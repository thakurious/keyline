/** A few small bars like a quiet meter: a calm mark for a page with nothing on it yet. Still, since nothing is playing. */
export function IdleNotes({ className }: { className?: string }) {
  return (
    <span className={className} aria-hidden>
      <span className="inline-flex h-6 items-end gap-0.75">
        {[45, 80, 60, 100].map((height) => (
          <span
            key={height}
            className="block w-0.75 rounded-full bg-brass/70"
            style={{ height: `${height}%` }}
          />
        ))}
      </span>
    </span>
  )
}
