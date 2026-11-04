import { Link } from '@tanstack/react-router'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { NODE_BY_ID as SKILL } from '@/engine/skilltree'
import { type GraphNode, NODE_BY_ID, PART_TITLE, partColour, practises } from '@/engine/theorygraph'

interface Props {
  node: GraphNode
  read: boolean
  /** Whether only the chapters near this one are being shown. */
  local: boolean
  onSelect: (id: string) => void
  onOpen: (id: string) => void
  onToggleLocal: () => void
}

function Links({ title, ids, onSelect }: { title: string; ids: string[]; onSelect: (id: string) => void }) {
  if (!ids.length) return null
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-label font-semibold text-ink-muted uppercase">{title}</span>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {ids.map((id) => {
          const n = NODE_BY_ID.get(id)
          if (!n) return null
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onSelect(id)}
                className="flex w-full items-baseline gap-2 rounded-sm px-2 py-1 text-left hover:bg-stage-200"
              >
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full"
                  style={{ background: partColour(n.part) }}
                />
                <span className="font-mono text-body-sm text-ink-faint">{n.label}</span>
                <span className="text-body-sm text-ink">{n.title}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** One chapter: what it is, where it is heard in real music, what it builds on and leads to, and the way in. */
export function ChapterCard({ node, read, local, onSelect, onOpen, onToggleLocal }: Props) {
  return (
    <aside
      className="flex max-h-[680px] min-w-0 flex-col gap-4 overflow-y-auto rounded-md border border-line bg-stage-100 p-5"
      aria-label={node.title}
    >
      <div className="flex flex-col gap-1">
        <span className="flex items-center gap-2 text-label font-semibold text-ink-muted uppercase">
          <span aria-hidden className="size-2.5 rounded-full" style={{ background: partColour(node.part) }} />
          {PART_TITLE.get(node.part ?? '')} · {node.label}
        </span>
        <h2 className="m-0 font-display text-[26px]/[32px] font-medium">{node.title}</h2>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge>{node.minutes} min</Badge>
          {read && <Badge tone="success">Read</Badge>}
          {node.questionCount > 0 && <Badge>{node.questionCount} questions</Badge>}
        </div>
      </div>

      {node.summary && <p className="m-0 text-body text-ink-muted">{node.summary}</p>}

      {node.uses && (
        <div className="flex flex-col gap-1 rounded-sm border-l-2 border-brass bg-stage-200 px-3 py-2.5">
          <span className="text-label font-semibold text-brass uppercase">
            In real music · {node.uses.label}
          </span>
          <p className="m-0 text-body-sm text-ink">{node.uses.text}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => onOpen(node.id)}>
          {read ? 'Read again' : 'Read this chapter'}
        </Button>
        <Button variant="secondary" onClick={onToggleLocal}>
          {local ? 'Show the whole map' : 'Show only its neighbours'}
        </Button>
      </div>

      {practises(node).length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-label font-semibold text-ink-muted uppercase">
            Practise it on the keyboard
          </span>
          <div className="flex flex-wrap gap-1.5">
            {practises(node).map((id) => (
              <Link
                key={id}
                to="/skills"
                search={{ focus: id }}
                className="rounded-full border border-sky/35 bg-sky/14 px-2.5 py-0.5 text-body-sm text-sky"
              >
                {SKILL.get(id)?.label ?? id}
              </Link>
            ))}
          </div>
        </div>
      )}

      <Links title="Builds on" ids={node.from} onSelect={onSelect} />
      <Links title="Leads to" ids={node.to} onSelect={onSelect} />
      {!node.from.length && !node.to.length && (
        <p className="m-0 text-body-sm text-ink-muted">
          This chapter stands on its own: it is a reference, with no chapters it must follow.
        </p>
      )}
    </aside>
  )
}
