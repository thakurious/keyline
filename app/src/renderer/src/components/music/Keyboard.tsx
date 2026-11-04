import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { keyLayout, type MiddleC, type NoteRole, noteName, pitchClass, ROLE_COLOR } from '@/lib/music'

export type KeyStatus = 'target' | 'held' | 'correct' | 'wrong'

export interface KeyState {
  role?: NoteRole
  status?: KeyStatus
  finger?: 1 | 2 | 3 | 4 | 5
  /** Overrides the printed note name, e.g. a degree label: R, 3, 5. */
  label?: string
}

export interface KeyboardProps {
  /** MIDI note of the lowest key (a white key). */
  low?: number
  /** MIDI note of the highest key (a white key). */
  high?: number
  keys?: Partial<Record<number, KeyState>>
  /** Which keys print their note name. */
  labels?: 'c' | 'all' | 'active' | 'none'
  middleC?: MiddleC
  /** Keys outside this range are dimmed, e.g. a big diagram shown to a 25-key player. */
  playable?: [number, number]
  height?: number
  className?: string
  ariaLabel?: string
  /** Prints the note name on every key, with any label (a chord degree) above it. */
  names?: boolean
  /** Makes the keys playable with the pointer (for players without a MIDI keyboard). */
  onKey?: (midi: number, down: boolean) => void
}

function keyClasses(black: boolean, state: KeyState): string {
  const { status, role } = state
  if (status === 'correct') return 'bg-success shadow-glow-success'
  if (status === 'wrong') return 'bg-danger shadow-glow-danger'
  if (status === 'held' || (!status && role)) return 'bg-(--role)'
  if (status === 'target') {
    return black
      ? 'bg-[color-mix(in_oklab,var(--role)_40%,var(--color-key-ebony))] shadow-[inset_0_0_0_2px_var(--role),0_3px_4px_rgba(0,0,0,.5)]'
      : 'bg-[color-mix(in_oklab,var(--role)_26%,var(--color-key-ivory))] shadow-[inset_0_0_0_2px_var(--role)]'
  }
  return black
    ? 'bg-[linear-gradient(to_bottom,var(--color-key-ebony)_0%,var(--color-stage-300)_88%,var(--color-key-ebony)_100%)] shadow-[0_3px_4px_rgba(0,0,0,.5)]'
    : 'bg-[linear-gradient(to_bottom,var(--color-key-ivory-shade),var(--color-key-ivory)_14%)]'
}

/** The on-screen keyboard that mirrors the player's connected range. */
export function Keyboard({
  low = 48,
  high = 72,
  keys = {},
  labels = 'c',
  middleC = 3,
  playable,
  height = 132,
  className,
  ariaLabel,
  names,
  onKey,
}: KeyboardProps) {
  const layout = keyLayout(low, high)
  return (
    <div
      role="img"
      aria-label={ariaLabel ?? `Keyboard from ${noteName(low, middleC)} to ${noteName(high, middleC)}`}
      className={cn(
        'relative w-full select-none bg-stage-0 pt-1.5 before:absolute before:inset-x-0 before:top-0 before:h-1.5 before:border-t before:border-brass/45 before:bg-[linear-gradient(to_bottom,var(--color-stage-300),var(--color-stage-0))]',
        className,
      )}
      style={{ height }}
    >
      <div className="relative h-full">
        {layout.map((k, index) => {
          const state = keys[k.midi] ?? {}
          const lit = Boolean(state.role || state.status)
          const showLabel =
            state.label !== undefined ||
            labels === 'all' ||
            (labels === 'c' && pitchClass(k.midi) === 0) ||
            (labels === 'active' && lit)
          const filled =
            state.status === 'correct' ||
            state.status === 'wrong' ||
            state.status === 'held' ||
            (!state.status && state.role)
          const out = playable && (k.midi < playable[0] || k.midi > playable[1])
          return (
            <div
              key={k.midi}
              onPointerDown={
                onKey
                  ? (e) => {
                      e.currentTarget.setPointerCapture(e.pointerId)
                      onKey(k.midi, true)
                    }
                  : undefined
              }
              onPointerUp={onKey ? () => onKey(k.midi, false) : undefined}
              onPointerCancel={onKey ? () => onKey(k.midi, false) : undefined}
              className={cn(
                onKey && 'cursor-pointer touch-none',
                'absolute top-0 box-border rounded-b-(--key-radius) transition-[background-color,box-shadow,transform] duration-75',
                filled && (k.black ? 'translate-y-px' : 'translate-y-[2px]'),
                state.status === 'correct' && 'kl-hit',
                state.status === 'wrong' && 'kl-miss',
                k.black ? 'z-[2] h-[62%]' : cn('h-full', index > 0 && 'border-l border-key-gap'),
                keyClasses(k.black, state),
                out && 'opacity-30',
              )}
              style={
                {
                  left: `${k.left}%`,
                  width: `${k.width}%`,
                  '--role': state.role ? ROLE_COLOR[state.role] : 'var(--color-sky)',
                } as CSSProperties
              }
            >
              {state.finger && (
                <span
                  className={cn(
                    'absolute left-1/2 grid size-[18px] -translate-x-1/2 place-items-center rounded-full font-mono text-note font-semibold',
                    k.black ? (names ? 'bottom-9' : 'bottom-5') : names ? 'bottom-12' : 'bottom-6',
                    k.black ? 'bg-ink text-stage-0' : 'bg-stage-0 text-ink',
                  )}
                >
                  {state.finger}
                </span>
              )}
              {names ? (
                <>
                  {state.label !== undefined && (
                    <span
                      className={cn(
                        'pointer-events-none absolute inset-x-0 text-center font-mono font-semibold',
                        k.black ? 'bottom-[19px] text-[9px]/3' : 'bottom-[24px] text-note',
                        filled ? 'text-on-brass' : k.black ? 'text-ink-muted' : 'text-key-label',
                      )}
                    >
                      {state.label}
                    </span>
                  )}
                  <span
                    className={cn(
                      'pointer-events-none absolute inset-x-0 text-center font-mono',
                      k.black ? 'bottom-1.5 text-[9px]/3' : 'bottom-[7px] text-[10px]/3',
                      filled ? 'text-on-brass' : k.black ? 'text-ink-muted' : 'text-key-label',
                    )}
                  >
                    {noteName(k.midi, middleC)}
                  </span>
                </>
              ) : (
                showLabel && (
                  <span
                    className={cn(
                      'pointer-events-none absolute inset-x-0 text-center font-mono font-semibold',
                      k.black ? 'bottom-1.5 text-[9px]/3' : 'bottom-[7px] text-note',
                      filled ? 'text-on-brass' : k.black ? 'text-ink-muted' : 'text-key-label',
                    )}
                  >
                    {state.label ?? noteName(k.midi, middleC)}
                  </span>
                )
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
