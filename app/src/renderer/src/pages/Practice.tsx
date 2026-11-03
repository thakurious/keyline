import { useNavigate } from '@tanstack/react-router'
import { type ReactNode, useMemo, useState } from 'react'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { useNaming } from '@/components/music/useNaming'
import { Term } from '@/components/theory/Term'
import { Button } from '@/components/ui/Button'
import {
  FieldLabel,
  type Option,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  TextField,
} from '@/components/ui/inputs'
import { Panel } from '@/components/ui/Panel'
import { generate } from '@/engine/generators'
import {
  buildDrill,
  type ChordSet,
  DIFFICULTY_TEXT,
  type Difficulty,
  type DrillConfig,
  type DrillKind,
  describeDrill,
  drillMeta,
  drillProblem,
  PRACTICE_SCALES,
  PROGRESSIONS,
  prettyNumerals,
  surpriseDrill,
  usesDifficulty,
} from '@/engine/practice'
import { splitSkill } from '@/engine/review'
import { CIRCLE } from '@/engine/theory/key'
import { noteText, parseNote } from '@/engine/theory/note'
import { SCALE_LABEL } from '@/engine/theory/scale'
import { completeDrill, usePractice } from '@/stores/practice'
import { useProgress } from '@/stores/progress'
import { useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

const KINDS: Option<DrillKind>[] = [
  { value: 'chords', label: 'Chords' },
  { value: 'scales', label: 'Scales' },
  { value: 'progressions', label: 'Progressions' },
  { value: 'ear', label: 'Ear to keys' },
  { value: 'melody', label: 'Melody' },
]

const CHORD_SETS: Option<ChordSet>[] = [
  { value: 'triads', label: 'The seven triads of each key' },
  { value: 'primary', label: 'I, IV and V only' },
  { value: 'sevenths', label: 'Seventh chords' },
  { value: 'borrowed', label: 'Borrowed chords (♭III, iv, ♭VI, ♭VII)' },
]

const LEVELS: Option<Difficulty>[] = [
  { value: 'gentle', label: 'Gentle' },
  { value: 'steady', label: 'Steady' },
  { value: 'demanding', label: 'Demanding' },
  { value: 'expert', label: 'Expert' },
]

const LENGTH_UNIT: Record<DrillKind, [string, string]> = {
  chords: ['chord', 'chords'],
  scales: ['scale', 'scales'],
  progressions: ['progression', 'progressions'],
  ear: ['phrase', 'phrases'],
  melody: ['melody', 'melodies'],
}

const LENGTH_RANGE: Record<DrillKind, [number, number, number]> = {
  chords: [5, 60, 5],
  scales: [1, 24, 1],
  progressions: [1, 16, 1],
  ear: [3, 20, 1],
  melody: [2, 12, 1],
}

function shortKey(id: string): string {
  const minor = id.endsWith('m')
  return `${noteText(parseNote(minor ? id.slice(0, -1) : id))}${minor ? 'm' : ''}`
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className="h-8 min-w-11 rounded-sm border border-line-control bg-stage-0 px-3 font-mono text-[13px] text-ink-muted hover:text-ink aria-pressed:border-brass aria-pressed:bg-[color-mix(in_oklab,var(--color-brass)_18%,var(--color-stage-0))] aria-pressed:text-ink"
    >
      {children}
    </button>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel>{label}</FieldLabel>
      {children}
    </div>
  )
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
}

/** Practice: build a drill from anything the course teaches, or start a saved one. */
export function Practice() {
  const keyboardNaming = useNaming()
  const navigate = useNavigate()
  const draft = usePractice((s) => s.draft)
  const update = usePractice((s) => s.update)
  const replace = usePractice((s) => s.replace)
  const snapshot = useProgress((s) => s.snapshot)
  const savePreset = useProgress((s) => s.savePreset)
  const deletePreset = useProgress((s) => s.deletePreset)
  const calibration = useSettings((s) => s.calibration)
  const leftHand = useSettings((s) => s.leftHand)
  const range: [number, number] = calibration ? [calibration.low, calibration.high] : [48, 72]

  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1_000_000))
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState('')

  const knownKeys = useMemo(() => {
    const keys = new Set<string>()
    for (const [id, s] of Object.entries(snapshot.skills)) {
      const key = splitSkill(id).key
      if (key && s.tier) keys.add(key)
    }
    return keys
  }, [snapshot.skills])

  const problem = drillProblem(draft)
  const session = useMemo(() => (problem ? undefined : buildDrill(draft, seed)), [draft, seed, problem])

  // A glimpse of the drill: the first few steps, generated exactly as the drill will play them.
  const preview = useMemo(() => {
    if (!session) return { chips: [] as { name: string; sub: string }[], more: 0, first: undefined }
    const exercises = session.items
      .slice(0, 4)
      .map((item, i) => generate(item.spec, { range, seed: seed + i, leftHand }))
    const chips =
      draft.kind === 'chords'
        ? exercises.flatMap((ex) =>
            ex.targets.map((t) => ({
              name: t.chord?.symbol ?? t.prompt ?? '',
              sub: `${t.chord?.numeral ?? ''} in ${ex.keyId ? shortKey(ex.keyId) : ''}`,
            })),
          )
        : exercises.map((ex) => ({ name: ex.title, sub: '' }))
    const total = draft.kind === 'chords' ? draft.length : session.items.length
    const shown = chips.slice(0, draft.kind === 'chords' ? 5 : 3)
    const first = exercises[0]?.hidden ? undefined : exercises[0]?.targets[0]
    return { chips: shown, more: Math.max(0, total - shown.length), first }
  }, [session, draft, range, seed, leftHand])

  const firstKeys: Partial<Record<number, KeyState>> = {}
  for (const n of preview.first?.notes ?? []) firstKeys[n.midi] = { role: n.role ?? 'melody', label: n.label }

  const start = (drill: DrillConfig) => {
    if (drillProblem(drill)) return
    useSession.getState().start(buildDrill(drill, Math.floor(Math.random() * 1_000_000)), range)
    void navigate({ to: '/play' })
  }

  const minorChosen = draft.keys.some((k) => k.endsWith('m'))
  const [lenMin, lenMax, lenStep] = LENGTH_RANGE[draft.kind]
  const unit = LENGTH_UNIT[draft.kind]
  const keysLearned = draft.keys.filter((k) => knownKeys.has(k)).length

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        title="Practice"
        intro="Practice is where anything you have learned gets drilled until it is automatic. Build a drill from the settings below, or start one of your saved drills. A few minutes on a small, focused drill does more for you than half an hour of everything at once."
        aside={
          <Button
            icon="sparkle"
            onClick={() => {
              replace(surpriseDrill([...knownKeys], Math.floor(Math.random() * 1_000_000)))
              setSeed(Math.floor(Math.random() * 1_000_000))
            }}
          >
            Surprise me
          </Button>
        }
      />

      <div className="flex flex-wrap items-start gap-6">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex min-w-0 flex-[999_1_460px] flex-col gap-[22px] rounded-md border border-line bg-stage-100 p-6"
        >
          <Field label="What do you want to practise?">
            <SegmentedControl<DrillKind>
              label="Drill type"
              options={KINDS}
              value={draft.kind}
              onChange={(kind) => {
                const [min, max] = LENGTH_RANGE[kind]
                update({ kind, length: Math.min(max, Math.max(min, kind === 'chords' ? 20 : 6)) })
              }}
            />
          </Field>

          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-2 text-label font-semibold text-ink-muted uppercase">Keys</legend>
            {(['major', 'minor'] as const).map((mode) => (
              <div key={mode} className="flex flex-wrap gap-1.5">
                {CIRCLE.map((c) => c[mode]).map((k) => (
                  <Chip
                    key={k}
                    on={draft.keys.includes(k)}
                    onClick={() => update({ keys: toggle(draft.keys, k) })}
                  >
                    {shortKey(k)}
                  </Chip>
                ))}
              </div>
            ))}
            <span className="text-[13px] text-ink-muted">
              {draft.keys.length === 0
                ? 'Choose the keys to practise in.'
                : `${draft.keys.length} ${draft.keys.length === 1 ? 'key' : 'keys'} chosen${
                    keysLearned < draft.keys.length
                      ? `, ${draft.keys.length - keysLearned} of them new to you. Keys you haven’t met in the course yet are still open here; take them slowly.`
                      : '.'
                  }`}
            </span>
          </fieldset>

          {draft.kind === 'chords' && (
            <>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
                <Select<ChordSet>
                  label="Chords"
                  options={CHORD_SETS}
                  value={draft.chordSet}
                  onChange={(chordSet) => update({ chordSet })}
                />
                <Select<DrillConfig['call']>
                  label="Call each chord by"
                  options={[
                    { value: 'both', label: 'Numeral and name' },
                    { value: 'symbol', label: 'Name (Am, F/A)' },
                    { value: 'numeral', label: 'Numeral (vi, IV6)' },
                  ]}
                  value={draft.call}
                  onChange={(call) => update({ call })}
                />
              </div>
              {draft.chordSet !== 'borrowed' && (
                <Field label="Positions">
                  <Switch
                    label="Root position"
                    checked={draft.positions.includes(0)}
                    onChange={() => update({ positions: toggle(draft.positions, 0) })}
                  />
                  <Switch
                    label="First inversion"
                    checked={draft.positions.includes(1)}
                    onChange={() => update({ positions: toggle(draft.positions, 1) })}
                  />
                  <Switch
                    label="Second inversion"
                    checked={draft.positions.includes(2)}
                    onChange={() => update({ positions: toggle(draft.positions, 2) })}
                  />
                  {draft.chordSet === 'sevenths' && (
                    <Switch
                      label="Third inversion"
                      checked={draft.positions.includes(3)}
                      onChange={() => update({ positions: toggle(draft.positions, 3) })}
                    />
                  )}
                </Field>
              )}
              {minorChosen && draft.chordSet !== 'borrowed' && (
                <Switch
                  label="In minor keys, use the harmonic minor’s major V and vii°"
                  checked={draft.raisedSeventh}
                  onChange={(raisedSeventh) => update({ raisedSeventh })}
                />
              )}
            </>
          )}

          {draft.kind === 'scales' && (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
              <Select<DrillConfig['scale']>
                label="Scale"
                options={[
                  { value: 'own', label: 'The key’s own scale' },
                  ...PRACTICE_SCALES.map((s) => ({
                    value: s,
                    label: capitalise(SCALE_LABEL[s] ?? s),
                  })),
                ]}
                value={draft.scale}
                onChange={(scale) => update({ scale })}
              />
              <Select<DrillConfig['direction']>
                label="Direction"
                options={[
                  { value: 'updown', label: 'Up and back down' },
                  { value: 'up', label: 'Up only' },
                  { value: 'down', label: 'Down only' },
                ]}
                value={draft.direction}
                onChange={(direction) => update({ direction })}
              />
              <Field label="Octaves">
                <SegmentedControl<'1' | '2'>
                  label="Octaves"
                  options={[
                    { value: '1', label: 'One' },
                    { value: '2', label: 'Two' },
                  ]}
                  value={String(draft.octaves) as '1' | '2'}
                  onChange={(v) => update({ octaves: v === '2' ? 2 : 1 })}
                />
              </Field>
              <Field label="Hand">
                <SegmentedControl<DrillConfig['hand']>
                  label="Hand"
                  options={[
                    { value: 'right', label: 'Right' },
                    { value: 'left', label: 'Left' },
                  ]}
                  value={draft.hand}
                  onChange={(hand) => update({ hand })}
                />
              </Field>
            </div>
          )}

          {draft.kind === 'progressions' && (
            <>
              <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
                <legend className="mb-2 text-label font-semibold text-ink-muted uppercase">
                  Progressions
                </legend>
                {(['major', 'minor'] as const).map((mode) => (
                  <div key={mode} className="flex flex-wrap gap-1.5">
                    {PROGRESSIONS.filter((p) => p.mode === mode).map((p) => (
                      <Chip
                        key={p.id}
                        on={draft.progressions.includes(p.id)}
                        onClick={() => update({ progressions: toggle(draft.progressions, p.id) })}
                      >
                        <span title={p.name}>{prettyNumerals(p.id)}</span>
                      </Chip>
                    ))}
                  </div>
                ))}
                <span className="text-[13px] text-ink-muted">
                  Major-key progressions are played in the major keys you chose, and minor ones in the minor
                  keys.
                </span>
              </fieldset>
              <Field label="Voicing">
                <SegmentedControl<DrillConfig['voicing']>
                  label="Voicing"
                  options={[
                    { value: 'voiceLed', label: 'Voice-led' },
                    { value: 'block', label: 'Root position' },
                  ]}
                  value={draft.voicing}
                  onChange={(voicing) => update({ voicing })}
                />
              </Field>
            </>
          )}

          {(draft.kind === 'ear' || draft.kind === 'melody') && (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
              <Slider
                label={draft.kind === 'ear' ? 'Notes in each phrase' : 'Length of each melody'}
                min={3}
                max={6}
                value={draft.phraseLength}
                onChange={(phraseLength) => update({ phraseLength })}
                format={(v) => (draft.kind === 'ear' ? `${v} notes` : `${v * 2} notes`)}
              />
              <Switch
                label="Include leaps as well as steps"
                checked={draft.leaps}
                onChange={(leaps) => update({ leaps })}
              />
            </div>
          )}

          {(draft.kind === 'chords' || draft.kind === 'progressions') && draft.difficulty !== 'expert' && (
            <Switch
              label="The octave matters (play in the register shown)"
              checked={draft.exactOctave}
              onChange={(exactOctave) => update({ exactOctave })}
            />
          )}

          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
            {draft.kind !== 'ear' && (
              <Field label="Mode">
                <SegmentedControl<DrillConfig['mode']>
                  label="Mode"
                  options={[
                    { value: 'wait', label: 'Wait' },
                    { value: 'tempo', label: 'Tempo' },
                  ]}
                  value={draft.mode}
                  onChange={(mode) => update({ mode })}
                />
              </Field>
            )}
            {draft.kind !== 'ear' && draft.mode === 'tempo' && (
              <Slider
                label="Tempo"
                min={40}
                max={140}
                step={2}
                value={draft.tempo}
                onChange={(tempo) => update({ tempo })}
                format={(v) => `${v} BPM`}
              />
            )}
            {draft.kind !== 'chords' && (
              <Field label="Order of keys">
                <SegmentedControl<DrillConfig['order']>
                  label="Order of keys"
                  options={[
                    { value: 'random', label: 'Random' },
                    { value: 'circle', label: 'Circle of fifths' },
                  ]}
                  value={draft.order}
                  onChange={(order) => update({ order })}
                />
              </Field>
            )}
            {draft.kind === 'chords' && (
              <Select<DrillConfig['order']>
                label="Order of keys"
                options={[
                  { value: 'random', label: 'Random' },
                  { value: 'circle', label: 'Around the circle of fifths' },
                ]}
                value={draft.order}
                onChange={(order) => update({ order })}
              />
            )}
            <Slider
              label="Length"
              min={lenMin}
              max={lenMax}
              step={lenStep}
              value={Math.min(lenMax, Math.max(lenMin, draft.length))}
              onChange={(length) => update({ length })}
              format={(v) => `${v} ${v === 1 ? unit[0] : unit[1]}`}
            />
          </div>

          {usesDifficulty(draft.kind) && (
            <div className="flex flex-col gap-2 border-t border-line-soft pt-[18px]">
              <FieldLabel>Difficulty</FieldLabel>
              <SegmentedControl<Difficulty>
                label="Difficulty"
                options={LEVELS}
                value={draft.difficulty}
                onChange={(difficulty) => update({ difficulty })}
              />
              <p className="m-0 text-[14px]/[21px] text-ink-muted">
                <strong className="text-ink">
                  {LEVELS.find((l) => l.value === draft.difficulty)?.label}
                </strong>{' '}
                {DIFFICULTY_TEXT[draft.difficulty]}
              </p>
            </div>
          )}
        </form>

        <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-5">
          <div className="flex flex-col gap-4 rounded-lg border border-[color-mix(in_oklab,var(--color-brass)_35%,var(--color-line))] bg-[radial-gradient(120%_140%_at_100%_0%,color-mix(in_oklab,var(--color-brass)_12%,var(--color-stage-100))_0%,var(--color-stage-100)_55%)] p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="text-label font-semibold text-brass uppercase">Your drill</span>
              {!problem && (
                <Button size="sm" variant="ghost" icon="restart" onClick={() => setSeed(seed + 101)}>
                  Shuffle
                </Button>
              )}
            </div>
            {problem ? (
              <p className="m-0 text-[15px]/6">{problem}</p>
            ) : (
              <>
                <p className="m-0 text-[15px]/6">{describeDrill(draft)}</p>
                <div className="flex flex-wrap gap-1.5">
                  {preview.chips.map((c, i) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: preview chips can repeat and never reorder
                      key={i}
                      className="inline-flex flex-col gap-0.5 rounded-[6px] border border-line bg-stage-200 px-2.5 py-1.5"
                    >
                      <span className="font-display text-[16px]/5 font-medium">
                        {draft.kind === 'chords' ? <Term text={c.name} variant="subtle" /> : c.name}
                      </span>
                      {c.sub && <span className="font-mono text-[11px] text-brass">{c.sub}</span>}
                    </span>
                  ))}
                  {preview.more > 0 && (
                    <span className="self-center text-[13px] text-ink-faint">+{preview.more} more</span>
                  )}
                </div>
                {Object.keys(firstKeys).length > 0 && (
                  <Keyboard
                    low={range[0]}
                    high={range[1]}
                    keys={firstKeys}
                    labels="active"
                    {...keyboardNaming}
                    height={96}
                    className="overflow-hidden rounded-[6px]"
                  />
                )}
              </>
            )}
            {naming ? (
              <form
                className="flex flex-wrap items-end gap-2.5"
                onSubmit={async (e) => {
                  e.preventDefault()
                  await savePreset(name || drillMeta(draft).split(' · ').slice(0, 2).join(' · '), {
                    ...draft,
                  })
                  setNaming(false)
                  setName('')
                }}
              >
                <TextField
                  label="Name this drill"
                  value={name}
                  autoFocus
                  placeholder="Ten-minute key warm-up"
                  onChange={(e) => setName(e.target.value)}
                  className="min-w-[180px] flex-1"
                />
                <Button type="submit" variant="primary">
                  Save
                </Button>
                <Button variant="ghost" onClick={() => setNaming(false)}>
                  Cancel
                </Button>
              </form>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="primary"
                  size="lg"
                  icon="play"
                  disabled={Boolean(problem)}
                  className="flex-1"
                  onClick={() => start(draft)}
                >
                  Start drill
                </Button>
                <Button size="lg" disabled={Boolean(problem)} onClick={() => setNaming(true)}>
                  Save as preset
                </Button>
              </div>
            )}
          </div>

          <Panel eyebrow="Saved drills">
            {snapshot.presets.length ? (
              snapshot.presets.map((p) => {
                const drill = completeDrill(p.drill)
                return (
                  <div
                    key={p.id}
                    className="flex flex-col gap-2 border-b border-line-soft py-1 pb-3 last:border-0 last:pb-1"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold">{p.name}</div>
                      <div className="text-[13px] text-ink-muted">{drillMeta(drill)}</div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => void deletePreset(p.id)}>
                        Remove
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => replace(drill)}>
                        Edit
                      </Button>
                      <Button size="sm" onClick={() => start(drill)}>
                        Start
                      </Button>
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="m-0 text-ink-muted">
                When you find a drill that suits you, save it here and it will be one click away next time.
              </p>
            )}
          </Panel>
          <p className="m-0 text-body-sm text-ink-muted">
            Practice earns a little XP and counts towards your streak and your review schedule, but never uses
            up your daily time for new material, so you can practise as long as you like.
          </p>
        </aside>
      </div>
    </div>
  )
}
