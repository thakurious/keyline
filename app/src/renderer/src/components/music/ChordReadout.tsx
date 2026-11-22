import type { CSSProperties } from 'react'
import { Term } from '@/components/theory/Term'
import { cn } from '@/lib/cn'
import { type NoteRole, ROLE_COLOR } from '@/lib/music'

interface ChordTone {
  degree: string
  name: string
  role: NoteRole
}

interface ChordReadoutProps {
  name: string
  numeral?: string
  keyName?: string
  notes?: ChordTone[]
  /** One short phrase, written as an image or feeling. */
  mood?: string
  className?: string
}

export function ChordReadout({ name, numeral, keyName, notes, mood, className }: ChordReadoutProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="font-display text-display-lg font-medium text-ink">
          <Term text={name} variant="subtle" />
        </span>
        {numeral && (
          <span className="font-mono text-body-lg font-semibold text-brass">
            <Term text={numeral} variant="subtle" />
          </span>
        )}
        {keyName && <span className="text-body-sm text-ink-muted">in {keyName}</span>}
      </div>
      {notes && (
        <div className="flex flex-wrap gap-1">
          {notes.map((n) => (
            <span
              key={`${n.degree}-${n.name}`}
              className="inline-flex h-6 items-center gap-1.5 rounded-sm bg-[color-mix(in_oklab,var(--role)_16%,var(--color-stage-100))] pr-2 pl-1 font-mono text-caption font-semibold text-ink"
              style={{ '--role': ROLE_COLOR[n.role] } as CSSProperties}
            >
              <span className="grid h-4 min-w-4 place-items-center rounded-xs bg-(--role) px-0.75 text-note text-on-brass">
                {n.degree}
              </span>
              {n.name}
            </span>
          ))}
        </div>
      )}
      {mood && <div className="font-display text-heading font-medium text-ink-muted italic">{mood}</div>}
    </div>
  )
}
