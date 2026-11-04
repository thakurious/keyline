import { useNavigate, useSearch } from '@tanstack/react-router'
import { useCallback, useMemo, useState } from 'react'
import { FullScreen } from '@/components/canvas/FullScreen'
import { ChapterCard } from '@/components/theory/ChapterCard'
import { TheoryMap } from '@/components/theory/TheoryMap'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/inputs'
import { layout, NODE_BY_ID, NODES, PART_ORDER, PART_TITLE, partColour, radial } from '@/engine/theorygraph'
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
  const [full, setFull] = useState(false)
  // The chapters you have come from, so the full canvas can step back along the path taken.
  const [trail, setTrail] = useState<string[]>([])
  const choose = useCallback(
    (id: string) => {
      if (selected && selected !== id) setTrail((t) => [...t.slice(-30), selected])
      setSelected(id)
    },
    [selected],
  )
  const back = () => {
    const last = trail.at(-1)
    if (!last) return
    setTrail(trail.slice(0, -1))
    setSelected(last)
  }

  const whole = useMemo(() => layout(), [])
  const place = useMemo(
    () => (local && selected ? radial(selected, Number(depth)) : whole),
    [local, selected, depth, whole],
  )
  // The big canvas is the same map with the chapters moved well apart.
  const spread = useMemo(
    () => new Map([...whole].map(([id, p]) => [id, { x: p.x * 5.2, y: p.y * 5.2 }])),
    [whole],
  )
  const visible = useMemo(() => {
    const base = local && selected ? new Set(place.keys()) : new Set(NODES.map((n) => n.id))
    return new Set([...base].filter((id) => !hidden.has(NODE_BY_ID.get(id)?.part ?? '') || id === selected))
  }, [local, selected, place, hidden])

  const fullVisible = useMemo(
    () => new Set(NODES.filter((n) => !hidden.has(n.part ?? '') || n.id === selected).map((n) => n.id)),
    [hidden, selected],
  )
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q
      ? NODES.filter((n) => n.title.toLowerCase().includes(q) || n.label.toLowerCase() === q).slice(0, 6)
      : []
  }, [query])
  const node = selected ? NODE_BY_ID.get(selected) : undefined
  const open = (id: string) => void navigate({ to: '/theory/$chapterId', params: { chapterId: id } })
  const pick = (id: string) => {
    choose(id)
    setQuery('')
  }
  const read = NODES.filter((n) => stateOf(n.id) !== 'unread').length

  const search = (id: string) => (
    <div className="relative w-[280px]">
      <label htmlFor={id} className="sr-only">
        Find a chapter
      </label>
      <input
        id={id}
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
  )
  const partChips = (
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
  )

  return (
    <div className="mx-auto flex max-w-[1360px] flex-col gap-5 px-10 pt-2 pb-12">
      <PageHeader
        eyebrow="Deep Theory"
        title="Map of ideas"
        intro={`${NODES.length} chapters and how they lead into each other. Each dot is a chapter and each line says "read this first". Click one to see what it is, where you hear it in real music, and what it builds on and leads to. You have read ${read}.`}
        aside={
          <div className="flex gap-2">
            <Button variant="primary" icon="map" onClick={() => setFull(true)}>
              Open the full canvas
            </Button>
            <Button variant="ghost" icon="chevronLeft" onClick={() => void navigate({ to: '/theory' })}>
              All of Theory
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        {search('map-find')}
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

      {partChips}

      <div className={cn('grid gap-5', node ? 'grid-cols-[minmax(0,1fr)_380px]' : 'grid-cols-1')}>
        <TheoryMap
          place={place}
          visible={visible}
          selected={selected}
          onSelect={choose}
          stateOf={stateOf}
          local={local && Boolean(selected)}
        />
        {node && (
          <ChapterCard
            node={node}
            read={stateOf(node.id) !== 'unread'}
            local={local}
            onSelect={choose}
            onOpen={open}
            onToggleLocal={() => setLocal(!local)}
          />
        )}
      </div>
      <p className="m-0 text-body-sm text-ink-muted">
        Solid dots are chapters you have read, outlines are not read yet, and bigger dots are chapters more
        others connect to. Drag to move, scroll to zoom.
      </p>
      {full && (
        <FullScreen
          title="Map of ideas"
          onClose={() => setFull(false)}
          toolbar={
            <>
              {search('map-find-full')}
              {partChips}
            </>
          }
          sidebar={
            node ? (
              <ChapterCard
                full
                node={node}
                read={stateOf(node.id) !== 'unread'}
                local={false}
                onSelect={choose}
                onOpen={open}
                onToggleLocal={() => undefined}
                onBack={trail.length ? back : undefined}
              />
            ) : (
              <p className="m-0 p-6 text-body text-ink-muted">
                Choose a chapter to see what it is, where you hear it in real music and what it links to. Then
                follow its links to the next one: the canvas glides there.
              </p>
            )
          }
        >
          <TheoryMap
            full
            place={spread}
            visible={fullVisible}
            selected={selected}
            onSelect={choose}
            stateOf={stateOf}
          />
        </FullScreen>
      )}
    </div>
  )
}
