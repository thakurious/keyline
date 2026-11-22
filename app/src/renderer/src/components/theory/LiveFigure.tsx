import { useEffect, useMemo, useRef, useState } from 'react'
import { audio } from '@/audio/engine'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { type FigureView, figureView } from '@/content/theory/figures'
import type { FigureSpec } from '@/content/theory/types'
import { CIRCLE, keyName, parseKey } from '@/engine/theory/key'
import { mod12 } from '@/engine/theory/note'
import { cn } from '@/lib/cn'
import { pressVirtual } from '@/midi/service'
import { useDevice } from '@/stores/device'
import { Prose } from './Term'

/** The circle of fifths, majors outside and their relative minors inside. */
export function CircleOfFifths({ highlight }: { highlight?: string }) {
  const size = 320
  const c = size / 2
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto block w-full max-w-85"
      role="img"
      aria-label="The circle of fifths"
    >
      <circle cx={c} cy={c} r={142} fill="none" stroke="var(--color-line)" />
      <circle cx={c} cy={c} r={96} fill="none" stroke="var(--color-line-soft)" />
      {CIRCLE.map((k, i) => {
        const angle = (i / 12) * Math.PI * 2 - Math.PI / 2
        const at = (r: number) => ({ x: c + r * Math.cos(angle), y: c + r * Math.sin(angle) })
        const outer = at(122)
        const inner = at(74)
        const sig = i === 0 ? '' : i <= 6 ? `${i}♯` : `${12 - i}♭`
        const sigAt = at(152)
        const on = highlight === k.major || highlight === k.minor
        return (
          <g key={k.major}>
            <text
              x={outer.x}
              y={outer.y}
              textAnchor="middle"
              dominantBaseline="central"
              className={cn('font-display text-heading-lg', on ? 'fill-brass' : 'fill-ink')}
            >
              {keyName(parseKey(k.major)).replace(' major', '')}
            </text>
            <text
              x={inner.x}
              y={inner.y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-ink-muted font-display text-body"
            >
              {keyName(parseKey(k.minor)).replace(' minor', 'm')}
            </text>
            {sig && sigAt && (
              <text
                x={sigAt.x}
                y={sigAt.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-ink-faint font-sans text-note tabular-nums"
              >
                {sig}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

/** Pitch classes held right now, as the player's octave shift doesn't matter for these. */
function heldClasses(held: number[]): Set<number> {
  return new Set(held.map(mod12))
}

/**
 * A figure from a chapter, drawn by the theory engine: it can be heard, and the player can play along on their own
 * keyboard. Progressions step through their chords.
 */
export function LiveFigure({
  figure,
  title,
  caption,
}: {
  figure: FigureSpec
  title?: string
  caption?: string
}) {
  const view: FigureView | undefined = useMemo(() => {
    try {
      return figureView(figure)
    } catch {
      return undefined
    }
  }, [figure])
  const [index, setIndex] = useState(0)
  const held = useDevice((s) => s.held)
  const connected = useDevice((s) => s.connected)
  const step = view?.steps[index]
  const together = step?.together ?? false

  // Playing along: a chord counts when exactly its notes are down; a scale or note set when every note has been
  // played since the figure was last cleared.
  const [played, setPlayed] = useState<Set<number>>(new Set())
  const [matched, setMatched] = useState(false)
  const [lit, setLit] = useState<Set<number>>(new Set())
  const timers = useRef<number[]>([])
  const clearLit = () => {
    for (const t of timers.current) window.clearTimeout(t)
    timers.current = []
    setLit(new Set())
  }
  const flash = (midis: number[], after: number, forMs: number) => {
    timers.current.push(window.setTimeout(() => setLit(new Set(midis)), after))
    timers.current.push(window.setTimeout(() => setLit(new Set()), after + forMs))
  }
  useEffect(
    () => () => {
      for (const t of timers.current) window.clearTimeout(t)
    },
    [],
  )
  const lastIndex = useRef(index)
  useEffect(() => {
    if (lastIndex.current !== index) {
      lastIndex.current = index
      setPlayed(new Set())
      setMatched(false)
    }
    if (!step || !held.length) return
    const want = new Set(step.notes.map((n) => mod12(n.midi)))
    const now = heldClasses(held)
    if (together) {
      if (now.size === want.size && [...want].every((p) => now.has(p))) setMatched(true)
    } else {
      const next = new Set([...played, ...[...now].filter((p) => want.has(p))])
      if (next.size !== played.size) setPlayed(next)
      if (next.size === want.size) setMatched(true)
    }
  }, [held, step, together, played, index])

  if ('circle' in figure) {
    return (
      <figure className="m-0 flex flex-col gap-3 rounded-md border border-line bg-stage-100 p-5">
        <CircleOfFifths />
        {caption && (
          <figcaption className="text-body-sm text-ink-muted">
            <Prose text={caption} />
          </figcaption>
        )}
      </figure>
    )
  }
  if (!view || !step) return null

  // The keys light up as they sound, so the eye follows what the ear hears.
  const hear = (s = step) => {
    if (s.together) audio.playChord(s.notes.map((n) => n.midi))
    else audio.playPassage(s.notes.map((n, i) => ({ midi: n.midi, start: i * 0.32, dur: 0.3 })))
    clearLit()
    if (s.together)
      flash(
        s.notes.map((n) => n.midi),
        0,
        1500,
      )
    else for (const [i, n] of s.notes.entries()) flash([n.midi], i * 320, 300)
  }
  const hearAll = () => {
    if (view.steps.length === 1) return hear()
    audio.playPassage(
      view.steps.flatMap((s, i) => s.notes.map((n) => ({ midi: n.midi, start: i * 1.1, dur: 1 }))),
    )
    clearLit()
    view.steps.forEach((s, i) => {
      timers.current.push(window.setTimeout(() => setIndex(i), i * 1100))
      flash(
        s.notes.map((n) => n.midi),
        i * 1100,
        1000,
      )
    })
  }

  const keys: Partial<Record<number, KeyState>> = {}
  for (const n of step.notes) {
    keys[n.midi] = {
      role: n.role,
      label: n.label,
      status: lit.has(n.midi) ? 'held' : matched || played.has(mod12(n.midi)) ? 'correct' : undefined,
    }
  }

  return (
    <figure className="m-0 overflow-hidden rounded-md border border-line bg-stage-100">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <div className="text-heading-lg font-semibold text-ink">{title ?? view.title}</div>
          {view.subtitle && <div className="text-body-sm text-ink-muted">{view.subtitle}</div>}
        </div>
        <div className="flex items-center gap-2">
          {matched ? (
            <Badge tone="success" icon="check">
              Well played
            </Badge>
          ) : (
            <Badge tone="sky" icon="piano">
              Play along
            </Badge>
          )}
          <Button size="sm" icon="volume" onClick={hearAll}>
            Hear it
          </Button>
        </div>
      </div>
      {view.steps.length > 1 && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-3">
          {view.steps.map((s, i) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: a progression can repeat a chord
              key={i}
              type="button"
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i)
                hear(s)
              }}
              // The chord being shown is the neutral selected state (decisions.md 11); symbols are Hanken (decisions.md 12).
              className="flex flex-col items-start rounded-sm border border-line bg-stage-200 px-2.5 py-1 text-left transition-colors duration-control hover:bg-stage-300 aria-pressed:border-selected-line aria-pressed:bg-selected"
            >
              <span className="text-body-sm font-semibold text-ink tabular-nums">{s.label}</span>
              {s.sub && <span className="text-body-sm text-ink-muted">{s.sub}</span>}
            </button>
          ))}
        </div>
      )}
      <Keyboard
        low={view.low}
        high={view.high}
        keys={keys}
        labels="active"
        height={104}
        onKey={connected ? undefined : pressVirtual}
      />
      {caption && (
        <figcaption className="border-t border-line-soft px-4 pt-2.5 pb-3 text-body-sm text-ink-muted">
          <Prose text={caption} />
        </figcaption>
      )}
    </figure>
  )
}
