import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { TIER_COLOR, TierSwatch } from '@/components/game/rewards'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/Progress'
import { MISSIONS } from '@/content'
import { FAMILY_LABEL, NODE_BY_ID, NODES, type NodeState } from '@/engine/skilltree'
import { chaptersFor } from '@/engine/theorygraph'

const TIERS = [
  ['bronze', 'Bronze', 'Played clean once'],
  ['silver', 'Silver', 'Clean on three days'],
  ['gold', 'Gold', 'Clean at tempo, twice'],
  ['platinum', 'Platinum', 'Kept through a month of reviews'],
] as const

interface Props {
  id: string
  state: NodeState
  /** Why the skill cannot be drilled on this keyboard, if it cannot. */
  blocked?: string
  onSelect: (id: string) => void
  onDrill: (id: string) => void
  /** In the full-screen canvas: no frame, more about the theory behind it, and a way back along the path taken. */
  full?: boolean
  onBack?: () => void
}

/** What a skill is, how far along it is, where it comes from and goes, and how to work on it. */
export function NodePanel({ id, state, blocked, onSelect, onDrill, full, onBack }: Props) {
  const blockedId = useId()
  const node = NODE_BY_ID.get(id)
  if (!node) return null
  const children = NODES.filter((n) => n.parents.includes(id))
  const teaching = MISSIONS.filter((m) => m.concepts.includes(id)).slice(0, 3)
  const chapter = teaching.find((m) => m.reads)?.reads
  const unit = node.keys === 1 ? 'skill' : 'keys'
  return (
    <aside
      className={
        full
          ? 'flex min-w-0 flex-col gap-5 p-panel'
          : 'flex min-w-0 flex-col gap-4 rounded-md border border-line bg-stage-100 p-panel'
      }
      aria-label={node.label}
    >
      <div className="flex flex-col gap-1">
        {onBack && (
          <button type="button" onClick={onBack} className="self-start text-body-sm text-sky hover:underline">
            ← Back to the last skill
          </button>
        )}
        <span className="text-body-sm font-semibold text-ink-muted">{FAMILY_LABEL[node.family]}</span>
        <h2 className="m-0 text-title font-semibold text-balance">{node.label}</h2>
        <div className="flex flex-wrap gap-2 pt-1">
          {state.crown && <Badge tone="brass">{state.crown === 'gold' ? 'Gold crown' : 'Crown'}</Badge>}
          {!node.main && <Badge>Side quest</Badge>}
          {state.recommended && <Badge tone="sky">Suggested next</Badge>}
        </div>
      </div>

      <p className="m-0 text-body-sm text-ink-muted">
        {state.visibility === 'fog'
          ? 'Not started yet. It grows from what you have already begun.'
          : `${state.counts.bronze} of ${state.keys} ${unit} started.`}
      </p>

      <div className="flex flex-col gap-2.5">
        {TIERS.map(([key, label, hint]) => (
          <div key={key} className="flex flex-col gap-1" title={hint}>
            <div className="flex justify-between text-body-sm">
              <span className="flex items-center gap-2 font-medium">
                <TierSwatch tier={key} size="sm" />
                {label}
                <span className="sr-only">: {hint}</span>
              </span>
              <span className="text-ink-muted tabular-nums">
                {state.counts[key]} / {state.keys}
              </span>
            </div>
            <ProgressBar value={state.counts[key]} max={state.keys} color={TIER_COLOR[key]} />
          </div>
        ))}
      </div>

      <p className="m-0 text-body-sm text-ink-muted">
        {state.crown
          ? state.crown === 'gold'
            ? 'Every one at gold: the gold crown is yours.'
            : 'Every one at silver: crowned. Take them all to gold for the gold crown.'
          : `A crown comes when every one of its ${state.keys === 1 ? 'one' : state.keys} ${state.keys === 1 ? 'skill is' : 'keys are'} at silver. Crowns open new looks in the Wardrobe.`}
      </p>

      <div className="flex flex-col gap-2">
        <Button
          variant="primary"
          disabled={Boolean(blocked)}
          aria-describedby={blocked ? blockedId : undefined}
          onClick={() => onDrill(id)}
        >
          Drill it
        </Button>
        {blocked && (
          <span id={blockedId} className="text-body-sm text-ink-muted">
            {blocked}
          </span>
        )}
      </div>

      {(teaching.length > 0 || chapter) && (
        <div className="flex flex-col gap-1.5">
          <h3 className="m-0 text-body-sm font-semibold text-ink-muted">Taught in</h3>
          {teaching.map((m) => (
            <Link
              key={m.id}
              to="/mission/$missionId"
              params={{ missionId: m.id }}
              className="text-body-sm text-sky"
            >
              <span className="text-ink-muted tabular-nums">{m.id}</span> {m.title}
            </Link>
          ))}
          {chapter && (
            <Link
              to="/theory/$chapterId"
              params={{ chapterId: `cc.${chapter}` }}
              className="text-body-sm text-sky"
            >
              Crash Course chapter {chapter}
            </Link>
          )}
        </div>
      )}

      {chaptersFor(id).length > 0 && (
        <div className="flex flex-col gap-1.5">
          <h3 className="m-0 text-body-sm font-semibold text-ink-muted">The theory behind it</h3>
          {chaptersFor(id)
            .slice(0, 4)
            .map((c) => (
              <Link
                key={c.id}
                to="/theory/graph"
                search={{ focus: c.id }}
                className="flex flex-col text-body-sm text-sky"
              >
                <span>
                  <span className="text-ink-muted tabular-nums">{c.label}</span> {c.title}
                </span>
                {full && c.summary && <span className="line-clamp-2 text-ink-muted">{c.summary}</span>}
              </Link>
            ))}
        </div>
      )}

      {node.parents.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <h3 className="m-0 text-body-sm font-semibold text-ink-muted">Grows from</h3>
          <div className="flex flex-wrap gap-1.5">
            {node.parents.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onSelect(p)}
                className="rounded-pill border border-line-control px-3 py-0.5 text-body-sm text-ink-muted hover:text-ink"
              >
                {NODE_BY_ID.get(p)?.label ?? p}
              </button>
            ))}
          </div>
        </div>
      )}
      {children.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <h3 className="m-0 text-body-sm font-semibold text-ink-muted">Leads to</h3>
          <div className="flex flex-wrap gap-1.5">
            {children.slice(0, 8).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelect(c.id)}
                className="rounded-pill border border-line-control px-3 py-0.5 text-body-sm text-ink-muted hover:text-ink"
              >
                {c.label}
              </button>
            ))}
            {children.length > 8 && (
              <span className="text-body-sm text-ink-faint">and {children.length - 8} more</span>
            )}
          </div>
        </div>
      )}
    </aside>
  )
}
