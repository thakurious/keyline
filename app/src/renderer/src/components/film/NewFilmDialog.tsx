import { useEffect, useMemo, useRef, useState } from 'react'
import { audio } from '@/audio/engine'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { SegmentedControl } from '@/components/ui/inputs'
import { canCarryTune, ENSEMBLE_CHOICES, PRESETS } from '@/content/instruments/ensembles'
import { PACKS } from '@/content/styles'
import { composeFilm, filmTitle } from '@/engine/compose/compose'
import { laneSounds } from '@/engine/film'
import { pitchName, SCALE_LABEL } from '@/engine/music/theory'
import { cn } from '@/lib/cn'

export interface NewFilmChoice {
  title: string
  genre: string
  mood: string
  tonic: number
  reels: 3 | 4 | 5
  seed: number
  /** The instruments to write for; absent means the style's own band. */
  ensemble?: string[]
}

const newSeed = () => Math.floor(Math.random() * 1_000_000) + 1

const Card = ({
  on,
  onPick,
  title,
  blurb,
  name,
}: {
  on: boolean
  onPick: () => void
  title: string
  blurb: string
  name: string
}) => (
  <label
    className={cn(
      'flex cursor-pointer flex-col gap-1 rounded-md border p-3',
      on ? 'border-brass/60 bg-brass/8' : 'border-line bg-stage-0 hover:bg-stage-200',
    )}
  >
    <input type="radio" name={name} checked={on} onChange={onPick} className="sr-only" />
    <strong className="font-semibold">{title}</strong>
    <span className="text-body-sm text-ink-muted">{blurb}</span>
  </label>
)

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="text-label font-semibold text-ink-muted uppercase">{children}</span>
)

/**
 * Everything a film is made from: the style, the mood, the key, how long, the instruments to write for, and a title. It can
 * play a short sketch first, so the choices can be heard before the film is made.
 */
export function NewFilmDialog({
  onCreate,
  onClose,
}: {
  onCreate: (c: NewFilmChoice) => void
  onClose: () => void
}) {
  const [genre, setGenre] = useState('fantasy')
  const pack = PACKS[genre] ?? (PACKS.fantasy as (typeof PACKS)[string])
  const [moodChoice, setMoodChoice] = useState(pack.moods[0]?.id as string)
  const mood = pack.moods.some((m) => m.id === moodChoice) ? moodChoice : (pack.moods[0]?.id as string)
  const [tonic, setTonic] = useState(2)
  const [reels, setReels] = useState<'3' | '4' | '5'>('4')
  const [preset, setPreset] = useState('own')
  const [custom, setCustom] = useState<string[]>([])
  const [seed, setSeed] = useState(newSeed)
  const [title, setTitle] = useState('')
  const [sketching, setSketching] = useState(false)
  const stop = useRef(() => {})
  useEffect(
    () => () => {
      stop.current()
      audio.stopSounds()
    },
    [],
  )

  const ensemble =
    preset === 'own'
      ? undefined
      : preset === 'custom'
        ? custom
        : PRESETS.find((p) => p.id === preset)?.instruments
  const cannot = ensemble !== undefined && !canCarryTune(ensemble)
  const scene = pack.arcs[mood]?.[Number(reels) as 3 | 4 | 5] ?? []
  const scale = pack.scaleFor[mood]?.[scene[0] ?? ''] ?? 'major'
  const arc = scene.map((s) => pack.sceneLabel[s] ?? s).join(' → ')
  const choice = useMemo(
    () => ({ genre, mood, tonic, reels: Number(reels) as 3 | 4 | 5, seed, ensemble }),
    [genre, mood, tonic, reels, seed, ensemble],
  )

  const sketch = async () => {
    stop.current()
    if (sketching) {
      audio.stopSounds()
      return setSketching(false)
    }
    const film = composeFilm({ ...choice, reels: 3 })
    const reel = film.reels[Math.min(1, film.reels.length - 1)]
    if (!reel) return
    setSketching(true)
    const run = await audio.playSounds(
      laneSounds(reel.lanes.map((l) => ({ ...l, tempo: reel.tempo })) as never),
    )
    stop.current = () => run.stop()
    window.setTimeout(() => setSketching(false), run.seconds * 1000)
  }

  const toggle = (id: string) => {
    setPreset('custom')
    setCustom((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))
  }
  const pick = (id: string) => {
    if (id === 'custom') setCustom(preset === 'own' ? [] : (ensemble ?? []))
    setPreset(id)
  }
  const groups = [...new Set(ENSEMBLE_CHOICES.map((c) => c.group))]

  return (
    <Dialog
      eyebrow="New film"
      title="Score a film"
      onClose={onClose}
      footer={
        <>
          <Button
            variant="primary"
            disabled={cannot}
            onClick={() => onCreate({ ...choice, title: title.trim() || filmTitle(seed) })}
          >
            Compose the film
          </Button>
          <Button icon={sketching ? 'pause' : 'play'} disabled={cannot} onClick={() => void sketch()}>
            {sketching ? 'Stop the sketch' : 'Hear a sketch'}
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <span className="ml-auto text-body-sm text-ink-muted">
            The same choices always give the same film. Play any part yourself to put your own playing in it.
          </span>
        </>
      }
    >
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2">
          <Label>Style</Label>
        </legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
          {Object.entries(PACKS).map(([id, p]) => (
            <Card
              key={id}
              name="genre"
              on={genre === id}
              onPick={() => setGenre(id)}
              title={p.label}
              blurb={p.blurb}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2">
          <Label>Mood</Label>
        </legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
          {pack.moods.map((m) => (
            <Card
              key={m.id}
              name="mood"
              on={mood === m.id}
              onPick={() => setMoodChoice(m.id)}
              title={m.label}
              blurb={m.blurb}
            />
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-end gap-6">
        <label className="flex flex-col gap-2">
          <Label>Key</Label>
          <select
            value={tonic}
            onChange={(e) => setTonic(Number(e.target.value))}
            className="h-10 rounded-sm border border-line-control bg-stage-200 px-2 text-[15px] font-medium text-ink"
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((t) => (
              <option key={t} value={t}>
                {pitchName(t, t, scale)} {SCALE_LABEL[scale]}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-col gap-2">
          <Label>Length</Label>
          <SegmentedControl<'3' | '4' | '5'>
            label="Length in reels"
            options={[
              { value: '3', label: '3 reels' },
              { value: '4', label: '4 reels' },
              { value: '5', label: '5 reels' },
            ]}
            value={reels}
            onChange={setReels}
          />
        </div>
        <span className="pb-2 text-body-sm text-ink-muted">{arc}</span>
      </div>

      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="mb-1">
          <Label>Instruments</Label>
        </legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2">
          {PRESETS.map((p) => (
            <Card
              key={p.id}
              name="preset"
              on={preset === p.id}
              onPick={() => pick(p.id)}
              title={p.label}
              blurb={p.blurb}
            />
          ))}
        </div>
        {preset === 'custom' && (
          <div className="flex flex-col gap-3 rounded-md border border-line bg-stage-0 p-4">
            {groups.map((g) => (
              <div key={g} className="flex flex-col gap-1.5">
                <span className="text-body-sm font-semibold text-ink-muted">{g}</span>
                <div className="flex flex-wrap gap-2">
                  {ENSEMBLE_CHOICES.filter((c) => c.group === g).map((c) => (
                    <label
                      key={c.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-body-sm',
                        custom.includes(c.id)
                          ? 'border-brass/60 bg-brass/8 text-ink'
                          : 'border-line text-ink-muted',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={custom.includes(c.id)}
                        onChange={() => toggle(c.id)}
                        className="sr-only"
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        {cannot && (
          <p className="m-0 text-body-sm text-warning">
            None of these can carry a tune. Add a string, a wind, a brass instrument, a keyboard or a mallet
            instrument.
          </p>
        )}
        {ensemble && !cannot && (
          <p className="m-0 text-body-sm text-ink-muted">
            Each part of the style goes to the instrument here that suits it best; a part none of them can
            play is left out. A style has only a few parts, so with a large band some instruments will not
            play.
          </p>
        )}
      </fieldset>

      <div className="flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-2">
          <Label>Title</Label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={filmTitle(seed)}
            className="h-10 w-[300px] rounded-sm border border-line-control bg-stage-200 px-3 text-[15px] text-ink outline-none focus-visible:border-sky"
          />
        </label>
        <Button size="sm" onClick={() => setSeed(newSeed())}>
          Surprise me
        </Button>
      </div>
    </Dialog>
  )
}
