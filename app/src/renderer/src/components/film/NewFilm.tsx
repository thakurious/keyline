import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/inputs'
import { Panel } from '@/components/ui/Panel'
import { filmTitle } from '@/engine/compose/compose'
import { MOODS, type Mood } from '@/engine/compose/fantasy'
import { pitchName } from '@/engine/compose/harmony'
import { cn } from '@/lib/cn'

export interface NewFilmChoice {
  title: string
  mood: Mood
  tonic: number
  reels: 3 | 4 | 5
  seed: number
}

const newSeed = () => Math.floor(Math.random() * 1_000_000) + 1

/** The choices for a generated film: genre, mood, key, length. The title and seed can be left to chance. */
export function NewFilm({
  onCreate,
  onCancel,
}: {
  onCreate: (c: NewFilmChoice) => void
  onCancel: () => void
}) {
  const [mood, setMood] = useState<Mood>('wonder')
  const [tonic, setTonic] = useState(2)
  const [reels, setReels] = useState<'3' | '4' | '5'>('4')
  const [seed, setSeed] = useState(newSeed)
  const [title, setTitle] = useState('')
  const key = (t: number) => `${pitchName(t, t)}${mood === 'dark' ? ' minor' : ' major'}`
  return (
    <Panel eyebrow="New film" title="Score a film in a genre">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <span className="text-label font-semibold text-ink-muted uppercase">Genre</span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-brass/60 bg-brass/8 px-3 py-1 text-body-sm">
              Fantasy
            </span>
            <span className="text-body-sm text-ink-faint">More genres to come.</span>
          </div>
        </div>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 text-label font-semibold text-ink-muted uppercase">Mood</legend>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
            {MOODS.map((m) => (
              <label
                key={m.id}
                className={cn(
                  'flex cursor-pointer flex-col gap-1 rounded-md border p-3',
                  mood === m.id ? 'border-brass/60 bg-brass/8' : 'border-line bg-stage-100',
                )}
              >
                <input
                  type="radio"
                  name="mood"
                  checked={mood === m.id}
                  onChange={() => setMood(m.id)}
                  className="sr-only"
                />
                <strong className="font-semibold">{m.label}</strong>
                <span className="text-body-sm text-ink-muted">{m.blurb}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-end gap-6">
          <label className="flex flex-col gap-2 text-label font-semibold text-ink-muted uppercase">
            Key
            <select
              value={tonic}
              onChange={(e) => setTonic(Number(e.target.value))}
              className="h-10 rounded-sm border border-line-control bg-stage-200 px-2 text-[15px] font-medium text-ink normal-case"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((t) => (
                <option key={t} value={t}>
                  {key(t)}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-col gap-2">
            <span className="text-label font-semibold text-ink-muted uppercase">Reels</span>
            <SegmentedControl<'3' | '4' | '5'>
              label="Reels"
              options={[
                { value: '3', label: '3' },
                { value: '4', label: '4' },
                { value: '5', label: '5' },
              ]}
              value={reels}
              onChange={setReels}
            />
          </div>
          <label className="flex flex-col gap-2 text-label font-semibold text-ink-muted uppercase">
            Title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={filmTitle(seed)}
              className="h-10 w-[260px] rounded-sm border border-line-control bg-stage-200 px-3 text-[15px] text-ink normal-case outline-none focus-visible:border-sky"
            />
          </label>
          <Button size="sm" onClick={() => setSeed(newSeed())}>
            Surprise me
          </Button>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            onClick={() =>
              onCreate({
                title: title.trim() || filmTitle(seed),
                mood,
                tonic,
                reels: Number(reels) as 3 | 4 | 5,
                seed,
              })
            }
          >
            Compose the film
          </Button>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    </Panel>
  )
}
