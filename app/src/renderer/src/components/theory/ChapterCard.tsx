import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { loadChapter } from '@/content/theory'
import type { Block, Chapter } from '@/content/theory/types'
import { NODE_BY_ID as SKILL } from '@/engine/skilltree'
import { type GraphNode, NODE_BY_ID, PART_TITLE, partColour, practises } from '@/engine/theorygraph'
import { plain } from '@/lib/plain'

interface Props {
  node: GraphNode
  read: boolean
  /** Whether only the chapters near this one are being shown. */
  local: boolean
  onSelect: (id: string) => void
  onOpen: (id: string) => void
  onToggleLocal: () => void
  /** In the full-screen canvas: more of the chapter, and a way back along the path you have taken. */
  full?: boolean
  onBack?: () => void
}

function Links({
  title,
  ids,
  onSelect,
  full,
}: {
  title: string
  ids: string[]
  onSelect: (id: string) => void
  full?: boolean
}) {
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
                className="flex w-full flex-col gap-0.5 rounded-sm px-2 py-1.5 text-left hover:bg-stage-200"
              >
                <span className="flex items-baseline gap-2">
                  <span
                    aria-hidden
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: partColour(n.part) }}
                  />
                  <span className="font-mono text-body-sm text-ink-faint">{n.label}</span>
                  <span className="text-body-sm text-ink">{n.title}</span>
                </span>
                {full && n.summary && (
                  <span className="line-clamp-2 pl-4 text-body-sm text-ink-muted">{n.summary}</span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const firstParagraph = (blocks: Block[]): string | undefined => {
  const p = blocks.find((b) => b.type === 'p')
  return p?.type === 'p' ? plain(p.text) : undefined
}

/** A chapter's own words about the keyboard and about what goes wrong, from its callouts. */
function callout(chapter: Chapter, kind: 'keys' | 'warning'): { title: string; text: string } | undefined {
  for (const b of chapter.blocks) {
    if (b.type !== 'callout' || b.kind !== kind) continue
    const text = firstParagraph(b.blocks)
    if (text) return { title: b.title ?? (kind === 'keys' ? 'At the keyboard' : 'Watch out'), text }
  }
  return undefined
}

/** The chapter loaded for the side panel: its outline and the first things it says at the keyboard and about mistakes. */
function useChapter(id: string, on: boolean): Chapter | undefined {
  const [chapter, setChapter] = useState<{ id: string; value?: Chapter }>()
  useEffect(() => {
    if (!on) return
    let live = true
    void loadChapter(id).then((value) => live && setChapter({ id, value }))
    return () => {
      live = false
    }
  }, [id, on])
  return chapter?.id === id ? chapter.value : undefined
}

/** One chapter: what it is, where it is heard in real music, what it builds on and leads to, and the way in. */
export function ChapterCard({ node, read, local, onSelect, onOpen, onToggleLocal, full, onBack }: Props) {
  const chapter = useChapter(node.id, Boolean(full))
  const outline = chapter?.blocks.filter((b) => b.type === 'h2') ?? []
  const keys = chapter && callout(chapter, 'keys')
  const warning = chapter && callout(chapter, 'warning')
  return (
    <aside
      className={
        full
          ? 'flex min-w-0 flex-col gap-5 p-6'
          : 'flex max-h-[680px] min-w-0 flex-col gap-4 overflow-y-auto rounded-md border border-line bg-stage-100 p-5'
      }
      aria-label={node.title}
    >
      <div className="flex flex-col gap-1">
        {onBack && (
          <button type="button" onClick={onBack} className="self-start text-body-sm text-sky hover:underline">
            ← Back to the last chapter
          </button>
        )}
        <span className="flex items-center gap-2 text-label font-semibold text-ink-muted uppercase">
          <span aria-hidden className="size-2.5 rounded-full" style={{ background: partColour(node.part) }} />
          {PART_TITLE.get(node.part ?? '')} · {node.label}
        </span>
        <h2 className="m-0 font-display text-[26px]/[32px] font-medium">{node.title}</h2>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge>{node.minutes} min</Badge>
          {read && <Badge tone="success">Read</Badge>}
          {node.questionCount > 0 && <Badge>{node.questionCount} questions</Badge>}
          <Badge>
            {node.from.length} before · {node.to.length} after
          </Badge>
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
        {!full && (
          <Button variant="secondary" onClick={onToggleLocal}>
            {local ? 'Show the whole map' : 'Show only its neighbours'}
          </Button>
        )}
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

      {full && keys && (
        <div className="flex flex-col gap-1">
          <span className="text-label font-semibold text-ink-muted uppercase">{keys.title}</span>
          <p className="m-0 text-body-sm text-ink">{keys.text}</p>
        </div>
      )}
      {full && warning && (
        <div className="flex flex-col gap-1">
          <span className="text-label font-semibold text-warning uppercase">{warning.title}</span>
          <p className="m-0 text-body-sm text-ink">{warning.text}</p>
        </div>
      )}
      {full && outline.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-label font-semibold text-ink-muted uppercase">Inside this chapter</span>
          <ol className="m-0 flex list-decimal flex-col gap-0.5 pl-5 text-body-sm text-ink-muted">
            {outline.map((b) => (b.type === 'h2' ? <li key={b.id}>{b.text}</li> : null))}
          </ol>
        </div>
      )}

      <Links title="Builds on" ids={node.from} onSelect={onSelect} full={full} />
      <Links title="Leads to" ids={node.to} onSelect={onSelect} full={full} />
      {!node.from.length && !node.to.length && (
        <p className="m-0 text-body-sm text-ink-muted">
          This chapter stands on its own: it is a reference, with no chapters it must follow.
        </p>
      )}
    </aside>
  )
}
