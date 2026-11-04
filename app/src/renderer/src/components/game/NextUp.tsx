import { useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useNextUp } from '@/app/useNextUp'
import { Button } from '@/components/ui/Button'
import { Icon, type IconName } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/Progress'
import { type Goal, ratio } from '@/engine/nextUp'
import { cn } from '@/lib/cn'

const KIND_ICON: Record<Goal['kind'], IconName> = {
  mission: 'play',
  instrument: 'piano',
  achievement: 'trophy',
  key: 'map',
  studio: 'volume',
  skin: 'sparkle',
  crown: 'star',
}

const KIND_LABEL: Record<Goal['kind'], string> = {
  mission: 'Next mission',
  instrument: 'Instrument',
  achievement: 'Achievement',
  key: 'Key',
  studio: 'Studio',
  skin: 'Look',
  crown: 'Crown',
}

function useGo() {
  const navigate = useNavigate()
  return (g: Goal) =>
    void navigate({ to: g.to.to as never, params: g.to.params as never, search: g.to.search as never })
}

function GoalRow({ goal, onGo }: { goal: Goal; onGo: (g: Goal) => void }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-stage-200 text-brass">
        <Icon name={KIND_ICON[goal.kind]} size={16} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[14px] font-semibold">{goal.title}</span>
          <span className="shrink-0 text-[11px] font-semibold tracking-wide text-ink-faint uppercase">
            {goal.ready ? 'Ready' : KIND_LABEL[goal.kind]}
          </span>
        </div>
        <p className="m-0 text-body-sm text-ink-muted">{goal.how}</p>
        <ProgressBar
          value={goal.progress[0]}
          max={goal.progress[1]}
          tone={goal.ready ? 'success' : 'sky'}
          showValue
          valueText={`${goal.progress[0]} / ${goal.progress[1]}`}
        />
      </div>
      <Button size="sm" variant={goal.ready ? 'primary' : 'secondary'} onClick={() => onGo(goal)}>
        {goal.ready ? 'Get it' : 'Go'}
      </Button>
    </div>
  )
}

/** A small ring with no text in it: how far the nearest goal is. */
function MiniRing({ fraction, ready }: { fraction: number; ready?: boolean }) {
  const size = 26
  const stroke = 4
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="-rotate-90 shrink-0"
      aria-hidden
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--color-stage-300)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={ready ? 'var(--color-success)' : 'var(--color-brass)'}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - fraction)}
        style={{ transition: 'stroke-dashoffset 500ms var(--ease-out)' }}
      />
    </svg>
  )
}

/** A small ring in the header showing the nearest goal; opens the next few. */
export function NextUpRing() {
  const goals = useNextUp()
  const go = useGo()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const top = goals[0]

  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('mousedown', away)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('mousedown', away)
      window.removeEventListener('keydown', esc)
    }
  }, [open])

  if (!top) return null
  return (
    <div ref={box} className="app-no-drag relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`Next up: ${top.title}, ${top.progress[0]} of ${top.progress[1]}`}
        onClick={() => setOpen(!open)}
        className={cn(
          'flex items-center gap-2 rounded-full border border-line bg-stage-100 py-1 pr-3 pl-1.5 text-body-sm hover:border-line-control',
          top.ready && 'kl-glow border-brass/50',
        )}
      >
        <MiniRing fraction={ratio(top)} ready={top.ready} />
        <span className="max-w-[180px] truncate font-medium">{top.title}</span>
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Next up"
          className="kl-rise absolute top-full right-0 z-20 mt-2 flex w-[400px] flex-col gap-4 rounded-md border border-line bg-stage-100 p-4 shadow-raised"
        >
          <span className="text-label font-semibold text-ink-muted uppercase">Next up</span>
          {goals.slice(0, 3).map((g) => (
            <GoalRow
              key={g.id}
              goal={g}
              onGo={(x) => {
                setOpen(false)
                go(x)
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/** The nearest goal, as a card at the top of Today. */
export function NextUpCard() {
  const goals = useNextUp()
  const go = useGo()
  const top = goals.find((g) => g.kind !== 'mission') ?? goals[0]
  if (!top) return null
  return (
    <section className="kl-rise flex flex-col gap-3 rounded-md border border-line bg-stage-100 p-5">
      <span className="text-label font-semibold text-ink-muted uppercase">Next up</span>
      <GoalRow goal={top} onGo={go} />
    </section>
  )
}
