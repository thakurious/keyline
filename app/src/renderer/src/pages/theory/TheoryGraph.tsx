import { useNavigate, useSearch } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { ChapterCard } from '@/components/theory/ChapterCard'
import { TheoryMap } from '@/components/theory/TheoryMap'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/inputs'
import {
  around,
  layout,
  NODE_BY_ID,
  NODES,
  PART_ORDER,
  PART_TITLE,
  partColour,
  radial,
} from '@/engine/theorygraph'
import { cn } from '@/lib/cn'
import { PageHeader } from '../PageHeader'
import { useChapterState } from './Theory'

type Depth = '1' | '2'

/** Deep Theory as a map of ideas: every chapter, what it builds on and leads to, and where it is heard in real music. */
export function TheoryGraph() {
  const navigate = useNavigate()
  const { focus } = useSearch({ strict: false }) as { focus?: string }
  const stateOf = useChapterState()
  const [selected, setSelected] = useState<string | undefined>(
    focus && NODE_BY_ID.has(focus) ? focus : undefined,
  )
  const [local, setLocal] = useState(Boolean(focus))
  const [depth, setDepth] = useState<Depth>('1')
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [query, setQuery] = useState('')

  const whole = useMemo(() => layout(), [])
  const place = useMemo(
    () => (local && selected ? radial(selected, Number(depth)) : whole),
    [local, selected, depth, whole],
  )
  const visible = useMemo(() => {
    const base =
      local && selected ? new Set(around(selected, Number(depth)).keys()) : new Set(NODES.map((n) => n.id))
    return new Set([...base].filter((id) => !hidden.has(NODE_BY_ID.get(id)?.part ?? '') || id === selected))
  }, [local, selected, depth, hidden])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q
      ? NODES.filter((n) => n.title.toLowerCase().includes(q) || n.label.toLowerCase() === q).slice(0, 6)
      : []
  }, [query])
  const node = selected ? NODE_BY_ID.get(selected) : undefined
  const open = (id: string) => void navigate({ to: '/theory/$chapterId', params: { chapterId: id } })
  const pick = (id: string) => {
    setSelected(id)
    setQuery('')
  }
  const read = NODES.filter((n) => stateOf(n.id) !== 'unread').length

  return (
    <div className="mx-auto flex max-w-[1360px] flex-col gap-5 px-10 pt-2 pb-12">
      <PageHeader
        eyebrow="Deep Theory"
        title="Map of ideas"
        intro={`${NODES.length} chapters and how they lead into each other. Each dot is a chapter and each line says "read this first". Click one to see what it is, where you hear it in real music, and what it builds on and leads to. You have read ${read}.`}
        aside={
          <Button variant="ghost" icon="chevronLeft" onClick={() => void navigate({ to: '/theory' })}>
            All of Theory
          </Button>
        }
      />

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="relative w-[280px]">
          <label htmlFor="map-find" className="sr-only">
            Find a chapter
          </label>
          <input
            id="map-find"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a chapter"
            className="h-10 w-full rounded-sm border border-line-control bg-stage-200 px-3 text-[15px] font-medium text-ink placeholder:text-ink-faint"
          />
          {matches.length > 0 && (
            <ul className="absolute top-11 z-20 m-0 flex w-full list-none flex-col rounded-sm border border-line-control bg-stage-200 p-1 shadow-lg">
              {matches.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => pick(m.id)}
                    className="flex w-full items-baseline gap-2 rounded-sm px-2 py-1.5 text-left hover:bg-stage-300"
                  >
                    <span className="font-mono text-body-sm text-ink-faint">{m.label}</span>
                    <span className="text-body-sm">{m.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <SegmentedControl<'all' | 'near'>
          label="Show"
          options={[
            { value: 'all', label: 'Whole map' },
            { value: 'near', label: selected ? 'Near the chosen chapter' : 'Near a chapter (choose one)' },
          ]}
          value={local && selected ? 'near' : 'all'}
          onChange={(v) => setLocal(v === 'near' && Boolean(selected))}
        />
        {local && selected && (
          <SegmentedControl<Depth>
            label="Reach"
            options={[
              { value: '1', label: 'Direct links' },
              { value: '2', label: 'Two steps out' },
            ]}
            value={depth}
            onChange={setDepth}
          />
        )}
      </div>

      <fieldset className="m-0 flex flex-wrap items-center gap-2 border-0 p-0" aria-label="Parts to show">
        {PART_ORDER.map((p) => {
          const off = hidden.has(p)
          return (
            <button
              key={p}
              type="button"
              aria-pressed={!off}
              onClick={() => {
                const next = new Set(hidden)
                if (off) next.delete(p)
                else next.add(p)
                setHidden(next)
              }}
              className={cn(
                'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-body-sm',
                off ? 'border-line text-ink-faint' : 'border-line-control text-ink',
              )}
            >
              <span
                aria-hidden
                className="size-2.5 rounded-full"
                style={{
                  background: off ? 'transparent' : partColour(p),
                  border: `1.5px solid ${partColour(p)}`,
                }}
              />
              {p} · {PART_TITLE.get(p)}
            </button>
          )
        })}
      </fieldset>

      <div className={cn('grid gap-5', node ? 'grid-cols-[minmax(0,1fr)_380px]' : 'grid-cols-1')}>
        <TheoryMap
          place={place}
          visible={visible}
          selected={selected}
          onSelect={setSelected}
          stateOf={stateOf}
          labelAll={local && visible.size <= 40}
        />
        {node && (
          <ChapterCard
            node={node}
            read={stateOf(node.id) !== 'unread'}
            local={local}
            onSelect={setSelected}
            onOpen={open}
            onToggleLocal={() => setLocal(!local)}
          />
        )}
      </div>
      <p className="m-0 text-body-sm text-ink-muted">
        Solid dots are chapters you have read, outlines are not read yet, and bigger dots are chapters more
        others connect to. Drag to move, scroll to zoom.
      </p>
    </div>
  )
}
