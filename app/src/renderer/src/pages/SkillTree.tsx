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
import { Page } from '@/components/ui/Page'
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
        subtitle: 'Skill tree drill',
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
    <Page width="wide">
      <PageHeader
        title="Skill tree"
        intro={
          lit === 0
            ? 'Every skill grows from ones before it. Nothing is lit yet: play your first mission and the first skill starts to glow. Each ring has a segment for every key and fills as you play.'
            : `${lit} of ${NODES.length} skills begun, ${crowns} crowned. Every skill grows from ones before it; a ring has a segment for each key and fills as you play. Choose a skill to see where it comes from and drill it.`
        }
        aside={
          <Button icon="map" onClick={() => setFull(true)}>
            Open the full canvas
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="m-0 text-body-sm font-semibold text-ink-muted">Branch crowns</h2>
        <ul className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
          {crownable.map((b) => (
            <li key={b.family}>
              <Badge tone={b.crowned ? 'brass' : 'neutral'}>
                {b.crowned
                  ? `${FAMILY_LABEL[b.family]} crowned`
                  : `${FAMILY_LABEL[b.family]} ${b.solid} of ${b.main.length}`}
              </Badge>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl<View>
          label="View"
          labelHidden
          options={[
            { value: 'map', label: 'Map' },
            { value: 'list', label: 'List' },
          ]}
          value={mode}
          onChange={setMode}
        />
        <SegmentedControl<Filter>
          label="Show"
          labelHidden
          options={[
            { value: 'all', label: 'All' },
            { value: 'progress', label: 'In progress' },
            { value: 'due', label: 'Due for review' },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </div>

      <div
        className={cn(
          'grid grid-cols-1 items-start gap-5',
          selected && 'lg:grid-cols-[minmax(0,1fr)_var(--container-popover)]',
        )}
      >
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
          title="Skill tree"
          onClose={() => setFull(false)}
          toolbar={
            <SegmentedControl<Filter>
              label="Show"
              labelHidden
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
              <p className="m-0 p-panel text-body text-ink-muted">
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
    </Page>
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
    <div className="flex min-w-0 flex-col gap-section">
      {families.map((family) => {
        const nodes = NODES.filter((n) => n.family === family && states.get(n.id)?.visibility !== 'hidden')
        if (!nodes.length) return null
        return (
          <section key={family} className="flex flex-col gap-1">
            <h2 className="m-0 pb-1 text-heading-lg font-semibold">{FAMILY_LABEL[family]}</h2>
            {nodes.map((n) => {
              const s = states.get(n.id)
              return (
                <button
                  key={n.id}
                  type="button"
                  aria-pressed={selected === n.id}
                  onClick={() => onSelect(n.id)}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-sm px-3 py-1.5 text-left hover:bg-stage-200 aria-pressed:bg-selected',
                    dim(n.id) && 'opacity-40',
                  )}
                >
                  <span className="text-body">{n.label}</span>
                  <span className="text-body-sm text-ink-muted tabular-nums">
                    {s?.visibility === 'lit'
                      ? `${s.counts.bronze} of ${s.keys} started${s.crown ? ', crowned' : ''}`
                      : 'Not started'}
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
