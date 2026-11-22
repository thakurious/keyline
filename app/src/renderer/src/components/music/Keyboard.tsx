import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react'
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

/** Below these widths (px) a key has no room for its note name; degree labels (R, 3, 5) still show. */
const NAME_MIN_BLACK = 15
const NAME_MIN_WHITE = 13

/** The width of an element, kept up to date. */
function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setWidth(el.clientWidth)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setWidth(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

/**
 * The on-screen keyboard that mirrors the player's connected range. Shown only, it is one picture (role img). With
 * `onKey` it can be played: every key is a button named for its note, pressed with the pointer, or with Space or Enter
 * from the computer keyboard (audit S34).
 */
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
  const [box, width] = useWidth()
  const whites = layout.filter((k) => !k.black).length || 1
  const whiteWidth = width ? width / whites : Number.POSITIVE_INFINITY
  const roomBlack = whiteWidth * 0.6 >= NAME_MIN_BLACK
  const roomWhite = whiteWidth >= NAME_MIN_WHITE
  const label = ariaLabel ?? `Keyboard from ${noteName(low, middleC)} to ${noteName(high, middleC)}`
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: the role is img or group, and both take a label
    <div
      role={onKey ? 'group' : 'img'}
      aria-label={label}
      data-keyboard={onKey ? 'playable' : 'shown'}
      className={cn(
        'relative w-full select-none bg-stage-0 pt-1.5 before:absolute before:inset-x-0 before:top-0 before:h-1.5 before:border-t before:border-brass/45 before:bg-[linear-gradient(to_bottom,var(--color-stage-300),var(--color-stage-0))]',
        className,
      )}
      style={{ height }}
    >
      <div ref={box} className="relative h-full">
        {layout.map((k, index) => {
          const state = keys[k.midi] ?? {}
          const lit = Boolean(state.role || state.status)
          const room = k.black ? roomBlack : roomWhite
          const showLabel =
            state.label !== undefined ||
            (room &&
              (labels === 'all' ||
                (labels === 'c' && pitchClass(k.midi) === 0) ||
                (labels === 'active' && lit)))
          const filled =
            state.status === 'correct' ||
            state.status === 'wrong' ||
            state.status === 'held' ||
            (!state.status && state.role)
          const out = playable && (k.midi < playable[0] || k.midi > playable[1])
          const name = noteName(k.midi, middleC)
          const keyClass = cn(
            onKey && 'cursor-pointer touch-none focus-visible:-outline-offset-2',
            'absolute top-0 box-border block rounded-b-(--key-radius) p-0 transition-[background-color,box-shadow,transform] duration-fast',
            filled && (k.black ? 'translate-y-px' : 'translate-y-0.5'),
            state.status === 'correct' && 'kl-hit',
            state.status === 'wrong' && 'kl-miss',
            k.black ? 'z-lifted h-[62%]' : cn('h-full', index > 0 && 'border-l border-key-gap'),
            keyClasses(k.black, state),
            out && 'opacity-30',
          )
          // Position and width come from the key layout: physical geometry, not tokens.
          const style = {
            left: `${k.left}%`,
            width: `${k.width}%`,
            '--role': state.role ? ROLE_COLOR[state.role] : 'var(--color-sky)',
          } as CSSProperties
          const content = (
            <>
              {state.finger && (
                <span
                  className={cn(
                    'absolute left-1/2 grid size-4.5 -translate-x-1/2 place-items-center rounded-full font-mono text-note font-semibold',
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
                        k.black ? 'bottom-[19px] text-note' : 'bottom-6 text-note',
                        filled ? 'text-on-brass' : k.black ? 'text-ink-muted' : 'text-key-label',
                      )}
                    >
                      {state.label}
                    </span>
                  )}
                  {room && (
                    <span
                      className={cn(
                        'pointer-events-none absolute inset-x-0 text-center font-mono',
                        k.black ? 'bottom-1.5 text-note' : 'bottom-[7px] text-note',
                        filled ? 'text-on-brass' : k.black ? 'text-ink-muted' : 'text-key-label',
                      )}
                    >
                      {name}
                    </span>
                  )}
                </>
              ) : (
                showLabel && (
                  <span
                    className={cn(
                      'pointer-events-none absolute inset-x-0 text-center font-mono font-semibold',
                      k.black ? 'bottom-1.5 text-note' : 'bottom-[7px] text-note',
                      filled ? 'text-on-brass' : k.black ? 'text-ink-muted' : 'text-key-label',
                    )}
                  >
                    {state.label ?? name}
                  </span>
                )
              )}
            </>
          )
          if (!onKey)
            return (
              <div key={k.midi} data-key={k.midi} className={keyClass} style={style}>
                {content}
              </div>
            )
          return (
            <button
              key={k.midi}
              type="button"
              data-key={k.midi}
              aria-label={name}
              aria-pressed={state.status === 'held' ? true : undefined}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                onKey(k.midi, true)
              }}
              onPointerUp={() => onKey(k.midi, false)}
              onPointerCancel={() => onKey(k.midi, false)}
              onKeyDown={(e) => {
                if (e.key !== ' ' && e.key !== 'Enter') return
                e.preventDefault()
                if (!e.repeat) onKey(k.midi, true)
              }}
              onKeyUp={(e) => {
                if (e.key !== ' ' && e.key !== 'Enter') return
                e.preventDefault()
                onKey(k.midi, false)
              }}
              className={keyClass}
              style={style}
            >
              {content}
            </button>
          )
        })}
      </div>
    </div>
  )
}
