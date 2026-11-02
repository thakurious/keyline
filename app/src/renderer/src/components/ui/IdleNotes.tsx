/** A few small bars that rise and fall like a quiet meter: a calm, moving mark for a page with nothing on it yet. */
export function IdleNotes({ className }: { className?: string }) {
  return (
    <span className={className} aria-hidden>
      <span className="inline-flex h-6 items-end gap-[3px]">
        {[0, 220, 440, 120].map((delay) => (
          <span
            key={delay}
            className="kl-bob block h-full w-[3px] rounded-full bg-brass/70"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
    </span>
  )
}
