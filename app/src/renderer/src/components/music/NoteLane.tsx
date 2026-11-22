import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { keyLayout, type NoteRole, pitchClass, ROLE_COLOR } from '@/lib/music'

export type LaneNoteState = 'upcoming' | 'active' | 'hit' | 'missed' | 'ghost'

export interface LaneNote {
  midi: number
  /** Start, in beats. */
  start: number
  /** Duration, in beats. */
  dur: number
  role?: NoteRole
  state?: LaneNoteState
  label?: string
}

export interface NoteLaneProps {
  /** Must match the Keyboard beneath it. */
  low?: number
  high?: number
  notes: LaneNote[]
  /** Playhead, in beats. Notes at `at` sit on the hit line. */
  at?: number
  height?: number
  pxPerBeat?: number
  beatsPerBar?: number
  showBars?: boolean
  className?: string
}

const NOTE_STATE: Record<LaneNoteState, string> = {
  upcoming: 'kl-note shadow-[inset_0_1px_0_rgba(255,255,255,.35),inset_0_-2px_0_rgba(0,0,0,.18)]',
  active: 'kl-note z-lifted shadow-[0_0_0_2px_var(--color-ink),0_0_20px_var(--role)]',
  hit: 'kl-hit bg-success shadow-glow-success',
  missed:
    'kl-miss bg-[color-mix(in_oklab,var(--color-danger)_28%,var(--color-stage-200))] shadow-[inset_0_0_0_1px_var(--color-danger)]',
  ghost: 'border border-dashed border-(--role)/70 bg-transparent',
}

/** Falling notes, column-aligned with the Keyboard, falling onto a brass hit line. */
export function NoteLane({
  low = 48,
  high = 72,
  notes,
  at = 0,
  height = 300,
  pxPerBeat = 60,
  beatsPerBar = 4,
  showBars = true,
  className,
}: NoteLaneProps) {
  const layout = keyLayout(low, high)
  const byMidi = new Map(layout.map((k) => [k.midi, k]))
  const visibleBeats = height / pxPerBeat
  const beats: number[] = []
  for (let b = Math.ceil(at); b <= at + visibleBeats; b++) beats.push(b)

  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ height, background: 'var(--lane-bg)' }}
    >
      {layout.map((k) => (
        <div
          key={`col-${k.midi}`}
          className={cn(
            'absolute inset-y-0',
            k.black && 'bg-(--lane-col-black)',
            !k.black && pitchClass(k.midi) === 0 && 'border-l border-(--lane-line-bar)',
          )}
          style={{ left: `${k.left}%`, width: `${k.width}%` }}
        />
      ))}

      {beats.map((b) => {
        const isBar = b % beatsPerBar === 0
        return (
          <div
            key={`beat-${b}`}
            className={cn(
              'absolute inset-x-0 h-px',
              isBar ? 'bg-(--lane-line-bar)' : 'bg-(--lane-line-beat)',
            )}
            style={{ bottom: (b - at) * pxPerBeat }}
          >
            {isBar && showBars && (
              <span className="absolute left-1.5 -translate-y-full pb-0.5 font-mono text-note text-ink-faint">
                {b / beatsPerBar + 1}
              </span>
            )}
          </div>
        )
      })}

      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_12%)]">
        {notes.map((n) => {
          const key = byMidi.get(n.midi)
          if (!key) return null
          const bottom = (n.start - at) * pxPerBeat
          const noteHeight = n.dur * pxPerBeat
          if (bottom > height || bottom + noteHeight < 0) return null
          const state = n.state ?? 'upcoming'
          return (
            <div
              key={`${n.midi}-${n.start}-${state}`}
              className={cn(
                'absolute z-raised flex items-end justify-center overflow-hidden rounded-xs',
                NOTE_STATE[state],
              )}
              style={
                {
                  left: `calc(${key.left}% + 2px)`,
                  width: `calc(${key.width}% - 4px)`,
                  bottom,
                  height: Math.max(noteHeight - 2, 6),
                  '--role': ROLE_COLOR[n.role ?? 'melody'],
                } as CSSProperties
              }
            >
              {n.label !== undefined && noteHeight >= 18 && (
                <span
                  className={cn(
                    'pb-1 font-mono text-note font-semibold',
                    state === 'ghost'
                      ? 'text-(--role)'
                      : state === 'missed'
                        ? 'text-danger'
                        : 'text-(--lane-note-label)',
                  )}
                >
                  {n.label}
                </span>
              )}
            </div>
          )
        })}
      </div>

      <div
        className="absolute inset-x-0 bottom-0 z-line h-[3px]"
        style={{
          background: 'var(--lane-hit-line)',
          boxShadow: '0 0 22px color-mix(in oklab, var(--lane-hit-line) 45%, transparent)',
        }}
      />
    </div>
  )
}
