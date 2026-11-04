import { tierRank } from '@shared/rules'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useCampaign } from '@/app/useProgressView'
import { FullScreen } from '@/components/canvas/FullScreen'
import { Constellation } from '@/components/skills/Constellation'
import { NodePanel } from '@/components/skills/NodePanel'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/inputs'
import { conceptById } from '@/engine/concepts'
import { dueSkills } from '@/engine/review'
import { branchStates, FAMILY_LABEL, NODE_BY_ID, NODES, treeState } from '@/engine/skilltree'
import { ALL_KEYS, keyName, parseKey, ringOf } from '@/engine/theory/key'
import { cn } from '@/lib/cn'
import { keyCount } from '@/stores/device'
import { useProgress } from '@/stores/progress'
import { useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

type Filter = 'all' | 'progress' | 'due'
type View = 'map' | 'list'

export function SkillTree() {
  const navigate = useNavigate()
  const snapshot = useProgress((s) => s.snapshot)
  const calibration = useSettings((s) => s.calibration)
  const { view: progressView } = useCampaign()
  const states = useMemo(() => treeState(snapshot), [snapshot])
  const branches = useMemo(() => branchStates(states), [states])
  const { focus } = useSearch({ strict: false }) as { focus?: string }
  const [selected, setSelected] = useState<string | undefined>(
    focus && NODE_BY_ID.has(focus) ? focus : undefined,
  )
  const [filter, setFilter] = useState<Filter>('all')
  const [mode, setMode] = useState<View>('map')
  const [full, setFull] = useState(false)
  // The skills you have come from, so the full canvas can step back along the path taken.
  const [trail, setTrail] = useState<string[]>([])
  const choose = (id: string) => {
    if (selected && selected !== id) setTrail((t) => [...t.slice(-30), selected])
    setSelected(id)
  }
  const back = () => {
    const last = trail.at(-1)
    if (!last) return
    setTrail(trail.slice(0, -1))
    setSelected(last)
  }

  // A skill that lights while the page is open flashes once.
  const lastLit = useRef<Set<string> | undefined>(undefined)
  const [fresh, setFresh] = useState<Set<string>>(new Set())
  useEffect(() => {
    const lit = new Set([...states].filter(([, s]) => s.started).map(([id]) => id))
    if (lastLit.current) {
      const gained = new Set([...lit].filter((id) => !lastLit.current?.has(id)))
      if (gained.size) {
        setFresh(gained)
        const t = window.setTimeout(() => setFresh(new Set()), 1400)
        return () => window.clearTimeout(t)
      }
    }
    lastLit.current = lit
  }, [states])

  const dueConcepts = useMemo(() => new Set(dueSkills(snapshot).map((id) => id.split('@')[0])), [snapshot])
  const dim = (id: string) => {
    const s = states.get(id)
    if (filter === 'progress') return !(s?.started && !s.solid)
    if (filter === 'due') return !dueConcepts.has(id)
    return false
  }

  const lit = [...states.values()].filter((s) => s.started).length
  const crowns = [...states.values()].filter((s) => s.crown).length
  const selectedNode = selected ? NODE_BY_ID.get(selected) : undefined
  const selectedState = selected ? states.get(selected) : undefined
  const size = keyCount(calibration?.low, calibration?.high)
  const blocked =
    selectedNode?.minKeys && size && size < selectedNode.minKeys
      ? `Needs a keyboard of ${selectedNode.minKeys}+ keys.`
      : undefined

  const drill = (id: string) => {
    const concept = conceptById(id)
    const node = NODE_BY_ID.get(id)
    if (!concept || !node) return
    const wanted = concept.modes
    const keys = ALL_KEYS.filter((k) => {
      if (concept.keying === 'none') return k === 'C'
      if (!wanted || wanted.length > 1) return true
      return wanted[0] === 'minor' ? k.endsWith('m') : !k.endsWith('m')
    }).filter((k) => concept.keying === 'none' || progressView.ringOpen(ringOf(k)))
    const key = keys.find((k) => tierRank(snapshot.skills[`${id}@${k}`]?.tier) < 2) ?? keys[0] ?? 'C'
    useSession.getState().start(
      {
        title: `${concept.label}${concept.keying === 'none' ? '' : ` in ${keyName(parseKey(key))}`}`,
        subtitle: 'Skill Tree drill',
        mode: 'wait',
        allowTempo: true,
        returnTo: '/skills',
        kind: 'practice',
        items: [0, 1, 2].map(() => ({ spec: concept.spec(key) })),
      },
      calibration ? [calibration.low, calibration.high] : [48, 72],
    )
    void navigate({ to: '/play' })
  }

  const crownable = branches.filter((b) => b.crownable)
  return (
    <div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        title="Skill Tree"
        intro={`${lit} of ${NODES.length} skills begun, ${crowns} crowned. Every skill grows from ones before it; a ring has a segment for each key and fills as you play. Click a skill to see where it comes from and drill it.`}
        aside={
          <Button variant="primary" icon="map" onClick={() => setFull(true)}>
            Open the full canvas
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-label font-semibold text-ink-muted uppercase">Branch crowns</span>
        {crownable.map((b) => (
          <Badge key={b.family} tone={b.crowned ? 'brass' : 'neutral'}>
            {b.crowned ? 'Crowned · ' : ''}
            {FAMILY_LABEL[b.family]} {b.solid}/{b.main.length}
          </Badge>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl<View>
          label="View"
          options={[
            { value: 'map', label: 'Map' },
            { value: 'list', label: 'List' },
          ]}
          value={mode}
          onChange={setMode}
        />
        <SegmentedControl<Filter>
          label="Show"
          options={[
            { value: 'all', label: 'All' },
            { value: 'progress', label: 'In progress' },
            { value: 'due', label: 'Due for review' },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </div>

      <div className={cn('grid gap-5', selected ? 'grid-cols-[minmax(0,1fr)_360px]' : 'grid-cols-1')}>
        {mode === 'map' ? (
          <Constellation
            states={states}
            branches={branches}
            selected={selected}
            onSelect={choose}
            fresh={fresh}
            dim={dim}
          />
        ) : (
          <SkillList states={states} selected={selected} onSelect={setSelected} dim={dim} />
        )}
        {selected && selectedState && (
          <NodePanel
            id={selected}
            state={selectedState}
            blocked={blocked}
            onSelect={choose}
            onDrill={drill}
          />
        )}
      </div>
      {full && (
        <FullScreen
          title="Skill Tree"
          onClose={() => setFull(false)}
          toolbar={
            <SegmentedControl<Filter>
              label="Show"
              options={[
                { value: 'all', label: 'All' },
                { value: 'progress', label: 'In progress' },
                { value: 'due', label: 'Due for review' },
              ]}
              value={filter}
              onChange={setFilter}
            />
          }
          sidebar={
            selected && selectedState ? (
              <NodePanel
                full
                id={selected}
                state={selectedState}
                blocked={blocked}
                onSelect={choose}
                onDrill={drill}
                onBack={trail.length ? back : undefined}
              />
            ) : (
              <p className="m-0 p-6 text-body text-ink-muted">
                Choose a skill to see what it needs, where it leads and the theory behind it. Follow its links
                to the next one: the canvas glides there.
              </p>
            )
          }
        >
          <Constellation
            full
            states={states}
            branches={branches}
            selected={selected}
            onSelect={choose}
            fresh={fresh}
            dim={dim}
          />
        </FullScreen>
      )}
    </div>
  )
}

/** The same skills as a plain list, grouped by family: the keyboard-and-screen-reader way round the tree. */
function SkillList({
  states,
  selected,
  onSelect,
  dim,
}: {
  states: ReturnType<typeof treeState>
  selected?: string
  onSelect: (id: string) => void
  dim: (id: string) => boolean
}) {
  const families = [...new Set(NODES.map((n) => n.family))]
  return (
    <div className="flex flex-col gap-5 rounded-md border border-line bg-stage-100 p-5">
      {families.map((family) => {
        const nodes = NODES.filter((n) => n.family === family && states.get(n.id)?.visibility !== 'hidden')
        if (!nodes.length) return null
        return (
          <section key={family} className="flex flex-col gap-1">
            <h3 className="m-0 text-heading font-semibold">{FAMILY_LABEL[family]}</h3>
            {nodes.map((n) => {
              const s = states.get(n.id)
              return (
                <button
                  key={n.id}
                  type="button"
                  aria-pressed={selected === n.id}
                  onClick={() => onSelect(n.id)}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-sm px-3 py-1.5 text-left hover:bg-stage-200 aria-pressed:bg-stage-200',
                    dim(n.id) && 'opacity-40',
                  )}
                >
                  <span className="text-body">{n.label}</span>
                  <span className="font-mono text-body-sm text-ink-muted">
                    {s?.visibility === 'lit'
                      ? `${s.counts.bronze}/${s.keys}${s.crown ? ' · crowned' : ''}`
                      : 'not started'}
                  </span>
                </button>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}
