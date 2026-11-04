import { useEffect, useMemo, useRef, useState } from 'react'
import { decodeWav, measure } from '@/audio/analysis'
import { audio, type FilmSound } from '@/audio/engine'
import { Button } from '@/components/ui/Button'
import { SegmentedControl, Select } from '@/components/ui/inputs'
import { CAPABILITIES } from '@/content/instruments/capabilities'
import { type ComposedFilm, composeFilm } from '@/engine/compose/compose'
import { MOODS, type Mood } from '@/engine/compose/fantasy'
import { composeFilmV1, withMix } from '@/engine/compose/v1'
import { laneSounds } from '@/engine/film'
import { pitchName } from '@/engine/music/theory'
import { PageHeader } from './PageHeader'

type Engine = 'new' | 'first'
type Verdict = 'good' | 'forgettable' | 'wrong'
type Prefer = 'new' | 'first' | 'neither'

interface Rating {
  verdict?: Verdict
  prefer?: Prefer
  note?: string
}
const STORE = 'keyline.lab.ratings'

const load = (): Record<string, Rating> => {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? '{}')
  } catch {
    return {}
  }
}

/**
 * Numbers for how the music sounds, for balancing it: each instrument playing the same phrase in its own comfortable range,
 * and each lane of a film rendered alone. Reached from outside as `window.keylineLab` (see e2e/).
 */
async function render(sounds: FilmSound[]) {
  const { channels, rate } = decodeWav(await audio.renderSounds(sounds))
  return measure(channels, rate)
}

const lab = {
  async instruments(ids?: string[]) {
    const out: Record<string, unknown>[] = []
    for (const id of ids ?? Object.keys(CAPABILITIES)) {
      const cap = CAPABILITIES[id]
      if (!cap) continue
      const [low, high] = cap.comfortable ?? cap.range
      const mid = Math.round((low + high) / 2)
      const notes = [0, 2, 4, 5, 7, 5, 4, 2].map((d, i) => ({
        midi: Math.max(cap.range[0], Math.min(cap.range[1], mid + d - 3)),
        start: i * 1.1,
        dur: 0.9,
        velocity: 80,
      }))
      out.push({ id, ...(await render([{ instrument: id, notes }])) })
    }
    return out
  },
  async film(params: Parameters<typeof composeFilm>[0], engine: Engine = 'new') {
    const film = engine === 'new' ? composeFilm(params) : withMix(composeFilmV1(params))
    const out: Record<string, unknown>[] = []
    for (const [i, reel] of film.reels.entries())
      for (const lane of reel.lanes) {
        const sounds = laneSounds([{ ...lane, tempo: reel.tempo } as never])
        out.push({
          reel: i + 1,
          role: reel.role,
          lane: lane.id,
          instrument: lane.instrument,
          ...(await render(sounds)),
        })
      }
    return out
  },
}

/** A film's reels as sounds on one timeline, each reel after the one before with a short gap. */
function filmSounds(film: ComposedFilm): FilmSound[] {
  const out: FilmSound[] = []
  let at = 0
  for (const reel of film.reels) {
    const sounds = laneSounds(reel.lanes.map((l) => ({ ...l, tempo: reel.tempo }) as never))
    let end = 0
    for (const s of sounds) {
      out.push({ instrument: s.instrument, notes: s.notes.map((n) => ({ ...n, start: n.start + at })) })
      end = Math.max(end, ...s.notes.map((n) => n.start + n.dur))
    }
    at += end + 1.2
  }
  return out
}

function reelSounds(film: ComposedFilm, index: number): FilmSound[] {
  const reel = film.reels[index]
  return reel ? laneSounds(reel.lanes.map((l) => ({ ...l, tempo: reel.tempo }) as never)) : []
}

/**
 * A listening room for the music engine: films from the new engine beside the first composer's for the same choices, to
 * play, compare and mark. Notes are kept on this computer and can be copied out to send back.
 */
export function Lab() {
  const [mood, setMood] = useState<Mood>('adventure')
  const [tonic, setTonic] = useState('2')
  const [first, setFirst] = useState(100)
  const [ratings, setRatings] = useState<Record<string, Rating>>(load)
  const [playing, setPlaying] = useState<string>()
  const stop = useRef(() => {})
  useEffect(() => {
    ;(window as unknown as { keylineLab: typeof lab }).keylineLab = lab
  }, [])
  useEffect(() => () => audio.stopSounds(), [])
  useEffect(() => localStorage.setItem(STORE, JSON.stringify(ratings)), [ratings])

  const films = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5]
        .map((i) => first + i)
        .map((seed) => {
          const params = { genre: 'fantasy' as const, mood, tonic: Number(tonic), reels: 5 as const, seed }
          return { seed, new: composeFilm(params), first: withMix(composeFilmV1(params)) }
        }),
    [first, mood, tonic],
  )

  const play = async (key: string, sounds: FilmSound[]) => {
    stop.current()
    if (playing === key) return setPlaying(undefined)
    setPlaying(key)
    const run = await audio.playSounds(sounds)
    stop.current = () => run.stop()
    window.setTimeout(() => setPlaying((p) => (p === key ? undefined : p)), run.seconds * 1000)
  }
  const rate = (key: string, patch: Rating) => setRatings((r) => ({ ...r, [key]: { ...r[key], ...patch } }))
  const marked = Object.values(ratings).filter((r) => r.verdict || r.prefer || r.note).length

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        eyebrow="Developer"
        title="Engine lab"
        intro="Films from the new music engine beside the first composer's, for the same choices. Listen to each, mark which you prefer and why, and say what is wrong with anything that sounds wrong. Your marks stay on this computer; copy them out when you are done."
        aside={
          <Button
            variant="secondary"
            onClick={() => void navigator.clipboard.writeText(JSON.stringify(ratings, null, 2))}
          >
            Copy my {marked} marks
          </Button>
        }
      />
      <div className="flex flex-wrap items-end gap-4">
        <SegmentedControl<Mood>
          label="Mood"
          options={MOODS.map((m) => ({ value: m.id, label: m.label }))}
          value={mood}
          onChange={setMood}
        />
        <Select
          label="Key"
          options={Array.from({ length: 12 }, (_, i) => ({ value: String(i), label: pitchName(i, i) }))}
          value={tonic}
          onChange={setTonic}
        />
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setFirst(first + 6)}>
            Next six films
          </Button>
          <Button variant="ghost" onClick={() => setFirst(Math.max(1, first - 6))}>
            Previous six
          </Button>
        </div>
      </div>

      {films.map(({ seed, ...pair }) => {
        const pref = ratings[`${mood}:${tonic}:${seed}:pair`]
        return (
          <section key={seed} className="flex flex-col gap-4 rounded-md border border-line bg-stage-100 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="m-0 font-display text-[22px] font-medium">Film {seed}</h2>
              <SegmentedControl<Prefer>
                label="Which do you prefer?"
                options={[
                  { value: 'new', label: 'New engine' },
                  { value: 'first', label: 'First composer' },
                  { value: 'neither', label: 'Neither' },
                ]}
                value={pref?.prefer ?? ('' as Prefer)}
                onChange={(v) => rate(`${mood}:${tonic}:${seed}:pair`, { prefer: v })}
              />
            </div>
            <div className="grid grid-cols-2 gap-5">
              {(['new', 'first'] as Engine[]).map((engine) => {
                const film = pair[engine]
                const key = `${mood}:${tonic}:${seed}:${engine}`
                const r = ratings[key]
                return (
                  <div key={engine} className="flex min-w-0 flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-label font-semibold text-ink-muted uppercase">
                        {engine === 'new' ? 'New engine' : 'First composer'}
                      </span>
                      <Button
                        variant="primary"
                        icon={playing === `${key}:all` ? 'pause' : 'play'}
                        onClick={() => void play(`${key}:all`, filmSounds(film))}
                      >
                        {playing === `${key}:all` ? 'Stop' : 'Play the film'}
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {film.reels.map((reel, i) => (
                        <Button
                          key={reel.id}
                          size="sm"
                          variant={playing === `${key}:${i}` ? 'primary' : 'secondary'}
                          onClick={() => void play(`${key}:${i}`, reelSounds(film, i))}
                        >
                          {reel.id} · {reel.role} · {reel.tempo}
                        </Button>
                      ))}
                    </div>
                    <p className="m-0 text-body-sm text-ink-muted">
                      {film.reels.map((r) => `${r.role}: ${r.chords.slice(0, 4).join(' ')}`).join(' · ')}
                    </p>
                    <SegmentedControl<Verdict>
                      label="How does it sound?"
                      options={[
                        { value: 'good', label: 'Good' },
                        { value: 'forgettable', label: 'Forgettable' },
                        { value: 'wrong', label: 'Something is wrong' },
                      ]}
                      value={r?.verdict ?? ('' as Verdict)}
                      onChange={(v) => rate(key, { verdict: v })}
                    />
                    <textarea
                      aria-label={`Notes on the ${engine === 'new' ? 'new engine' : 'first composer'}, film ${seed}`}
                      value={r?.note ?? ''}
                      onChange={(e) => rate(key, { note: e.target.value })}
                      placeholder="What do you hear? Which reel, which instrument, what is wrong or good?"
                      rows={2}
                      className="rounded-sm border border-line-control bg-stage-200 p-2 text-body-sm text-ink placeholder:text-ink-faint"
                    />
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
