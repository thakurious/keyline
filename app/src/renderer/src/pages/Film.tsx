import { territoryCount } from '@shared/territory'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { audio } from '@/audio/engine'
import { INSTRUMENTS } from '@/audio/instruments'
import { isUnlocked, unlockStatus } from '@/audio/unlocks'
import { LaneRoll } from '@/components/film/LaneRoll'
import { type NewFilmChoice, NewFilmDialog } from '@/components/film/NewFilmDialog'
import { Screening } from '@/components/film/Screening'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { FILM_TITLE, REELS } from '@/content/film'
import { layerSession, partSession } from '@/content/filmSession'
import { hookSession } from '@/content/hook'
import { PACKS } from '@/content/styles'
import { type ComposedFilm, composeFilm, type FilmParams, isFilmParams } from '@/engine/compose/compose'
import { fitToRange } from '@/engine/exercise'
import {
  composedLanes,
  LAYERS,
  laneSounds,
  playedBeats,
  type ReelLane,
  reelLanes,
  reelToMidi,
  soundsLength,
  takeFor,
} from '@/engine/film'
import { SCALE_LABEL } from '@/engine/music/theory'
import { useFilm } from '@/stores/film'
import { useProgress } from '@/stores/progress'
import { useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

const STATE_LABEL: Record<ReelLane['state'], string> = {
  played: 'Your playing',
  generated: 'Written for you',
  empty: 'Waiting for the Cue',
  locked: 'Locked',
}

const CAMPAIGN = 'campaign'

/** "A jazz lounge", "An epic trailer". */
const article = (label: string) => `${/^[aeiou]/i.test(label) ? 'An' : 'A'} ${label.toLowerCase()}`

/** What the page shows of a reel, whichever film it belongs to. */
interface ReelView {
  id: string
  title: string
  scene: string
  mood: string
  tempo: number
  lanes: ReelLane[]
  hasMusic: boolean
  locked?: boolean
  /** The reel's key and chords, for a generated film. */
  detail?: string
  cue?: string
}

export function Film() {
  const navigate = useNavigate()
  const takes = useFilm((s) => s.takes)
  const projects = useFilm((s) => s.projects)
  const snapshot = useProgress((s) => s.snapshot)
  const name = useSettings((s) => s.playerName)
  const calibration = useSettings((s) => s.calibration)
  const filmId = useFilm((s) => s.filmId)
  const selected = useFilm((s) => s.reelId)
  const show = useFilm((s) => s.show)
  const [playing, setPlaying] = useState<string>()
  const [screening, setScreening] = useState(false)
  const [creating, setCreating] = useState(false)
  const [note, setNote] = useState<string>()
  const stop = useRef<() => void>(() => {})
  useEffect(() => () => audio.stopSounds(), [])

  const project = projects.find((p) => p.id === filmId)
  const composed: ComposedFilm | undefined = useMemo(
    () => (project && isFilmParams(project.params) ? composeFilm(project.params, project.title) : undefined),
    [project],
  )

  // A film whose saved choices are damaged cannot be composed; it is shown as such and can be deleted.
  const damaged = Boolean(project && !composed)
  // Only the instruments given a part are heard; the style has a fixed number of parts, so a large band is not all used.
  const usedCount = composed
    ? new Set(composed.reels.flatMap((r) => r.lanes.map((l) => l.instrument))).size
    : 0
  const open = (id: string) => isUnlocked(id, snapshot)
  const how = (id: string) => unlockStatus(id, snapshot).how
  const claimedAll = territoryCount(snapshot.skills) >= 24
  const title = composed?.title ?? FILM_TITLE

  const reels: ReelView[] = composed
    ? composed.reels.map((r) => {
        const lanes = composedLanes(r, filmId, takes)
        return {
          id: r.id,
          title: r.title,
          scene: r.scene,
          mood: `${composed.params.mood} · ${r.title}`,
          tempo: r.tempo,
          lanes,
          hasMusic: true,
          detail: `${SCALE_LABEL[r.mode]} · ${r.tempo} BPM · ${r.chords.slice(0, 8).join(' ')}${r.chords.length > 8 ? ' …' : ''}`,
        }
      })
    : REELS.map((reel) => {
        const lanes = reelLanes(reel, { takes, open, how })
        const hasMusic = reel.cue ? lanes.some((l) => l.kind !== 'layer' && l.state === 'played') : claimedAll
        return {
          id: reel.id,
          title: reel.title,
          scene: reel.scene,
          mood: reel.mood,
          tempo: reel.tempo,
          lanes,
          hasMusic,
          locked: reel.id === 'M' && !claimedAll,
          cue: reel.cue,
        }
      })
  const current = reels.find((r) => r.id === selected) ?? (reels[0] as ReelView)
  const range: [number, number] = calibration ? [calibration.low, calibration.high] : [48, 72]
  const played = reels.filter((r) => r.id !== 'M' && r.hasMusic).length
  const screenable = reels.filter((r) => r.hasMusic).map((r) => ({ reel: r, sounds: laneSounds(r.lanes) }))
  const playKey = `${filmId}:${current.id}`

  const switchFilm = (id: string) => {
    stop.current()
    audio.stopSounds()
    setPlaying(undefined)
    show(id)
    setNote(undefined)
    setCreating(false)
  }

  const toggle = async (key: string, lanes: ReelLane[]) => {
    stop.current()
    if (playing === key) return setPlaying(undefined)
    setPlaying(key)
    const run = await audio.playSounds(laneSounds(lanes))
    stop.current = () => run.stop()
    window.setTimeout(() => setPlaying((p) => (p === key ? undefined : p)), run.seconds * 1000)
  }

  const fileName = `${title} reel ${current.id} ${current.title}`
  const exportMidi = async () => {
    const bytes = reelToMidi(current, current.lanes)
    if (!bytes) return
    const r = await window.keyline?.files.saveMidi(bytes, fileName)
    if (r?.saved) setNote(`Saved ${r.path}`)
  }
  const exportAudio = async () => {
    setNote('Rendering the reel…')
    try {
      const bytes = await audio.renderSounds(laneSounds(current.lanes))
      const r = await window.keyline?.files.saveAudio(bytes, fileName)
      setNote(r?.saved ? `Saved ${r.path}` : undefined)
    } catch {
      setNote('The reel could not be rendered.')
    }
  }

  const playSession = (config: Parameters<ReturnType<typeof useSession.getState>['start']>[0]) => {
    useSession.getState().start(config, range)
    void navigate({ to: '/play' })
  }

  const compose = async (c: NewFilmChoice) => {
    const created = await useFilm.getState().createProject({
      title: c.title,
      params: {
        genre: c.genre,
        mood: c.mood,
        tonic: c.tonic,
        reels: c.reels,
        seed: c.seed,
        ...(c.ensemble ? { ensemble: c.ensemble } : {}),
      },
    })
    setCreating(false)
    if (created) switchFilm(created.id)
  }
  const another = async () => {
    if (!project) return
    const p = project.params as unknown as FilmParams
    await compose({
      title: '',
      genre: p.genre,
      mood: p.mood,
      tonic: p.tonic,
      reels: p.reels,
      seed: Math.floor(Math.random() * 1_000_000) + 1,
      ensemble: p.ensemble,
    })
  }
  const remove = async () => {
    if (!project) return
    switchFilm(CAMPAIGN)
    await useFilm.getState().deleteProject(project.id)
  }

  const first = takeFor(takes, '1', 'opening', 'first')
  const best = takeFor(takes, '1', 'opening')
  const hear = (take: typeof first) => {
    if (!take) return
    const beat = 60 / take.tempo
    void audio.playSounds([
      {
        instrument: 'piano',
        notes: take.notes.map((n) => ({
          midi: n.midi,
          start: n.start * beat,
          dur: n.dur * beat,
          velocity: n.velocity,
        })),
      },
    ])
  }
  const pct = (score: number) => `${Math.round(score * 100)}%`
  const length = playedBeats(takes, current.id)
  const seconds = soundsLength(laneSounds(current.lanes))

  if (damaged && project)
    return (
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
        <PageHeader
          title={project.title}
          intro="This film's saved choices are damaged, so it cannot be composed. Nothing else is affected."
        />
        <div className="flex items-center gap-3">
          <Button variant="primary" onClick={() => switchFilm(CAMPAIGN)}>
            Back to my films
          </Button>
          <Button variant="ghost" onClick={() => void remove()}>
            Delete this film
          </Button>
        </div>
      </div>
    )

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-10 pt-2 pb-12">
      <PageHeader
        title={title}
        intro={
          composed
            ? `${article(PACKS[composed.params.genre]?.label ?? 'generated')} film in the ${composed.params.mood} mood, ${composed.reels.length} reels long${composed.params.ensemble?.length ? `, played by ${usedCount} of the ${composed.params.ensemble.length} instruments you chose` : ''}. The same choices always give the same film. Play any part yourself, one at a time, to put your own playing in it.`
            : `Your film, scored one reel at a time with your own playing. Each Cue you clear fills a reel; instruments you earn add layers. ${played} of 5 reels have music so far.`
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {[{ id: CAMPAIGN, label: FILM_TITLE }, ...projects.map((p) => ({ id: p.id, label: p.title }))].map(
          (f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => switchFilm(f.id)}
              aria-pressed={filmId === f.id}
              className={`rounded-full border px-4 py-1.5 text-body-sm ${filmId === f.id ? 'border-brass/60 bg-brass/8 text-ink' : 'border-line text-ink-muted'}`}
            >
              {f.label}
            </button>
          ),
        )}
        <Button size="sm" onClick={() => setCreating(true)}>
          New film
        </Button>
      </div>

      {creating && <NewFilmDialog onClose={() => setCreating(false)} onCreate={(c) => void compose(c)} />}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          icon="play"
          disabled={!screenable.length}
          onClick={() => setScreening(true)}
        >
          Play the Screening
        </Button>
        <span className="text-body-sm text-ink-muted">
          Every reel in turn, with title cards and credits. Escape stops it.
        </span>
        {composed && (
          <>
            <Button size="sm" onClick={() => void another()}>
              Another film like this
            </Button>
            <Button size="sm" variant="ghost" onClick={() => void remove()}>
              Delete this film
            </Button>
          </>
        )}
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
        {reels.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => show(filmId, r.id)}
            aria-pressed={selected === r.id}
            className={`flex flex-col gap-1 rounded-md border p-4 text-left ${selected === r.id ? 'border-brass/60 bg-brass/8' : 'border-line bg-stage-100'} ${r.locked ? 'opacity-70' : ''}`}
          >
            <span className="font-mono text-[12px] text-ink-muted">Reel {r.id}</span>
            <span className="font-display text-[20px]/6 font-medium">{r.title}</span>
            <span className="text-body-sm text-ink-muted">
              {r.locked
                ? 'Claim all 24 keys to open'
                : r.hasMusic
                  ? `${r.lanes.filter((l) => l.state === 'played' || l.state === 'generated').length} of ${r.lanes.length} lanes`
                  : 'Waiting for the Cue'}
            </span>
          </button>
        ))}
      </div>

      <Panel eyebrow={`Reel ${current.id} · ${current.mood}`} title={current.title}>
        <p className="m-0 font-display text-[19px] text-ink-muted italic">{current.scene}</p>
        {current.detail && <p className="m-0 font-mono text-[13px] text-ink-muted">{current.detail}</p>}
        {current.locked ? (
          <p className="m-0 text-ink-muted">
            This reel opens when every key on the Key Map is claimed.{' '}
            <Link to="/course" className="text-sky">
              Open the map
            </Link>
          </p>
        ) : !current.hasMusic ? (
          <p className="m-0 text-ink-muted">
            This reel is empty until you clear its Cue
            {current.cue && (
              <>
                :{' '}
                <Link to="/mission/$missionId" params={{ missionId: current.cue }} className="text-sky">
                  {current.title}
                </Link>
              </>
            )}
            .
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                icon={playing === playKey ? 'pause' : 'play'}
                onClick={() => void toggle(playKey, current.lanes)}
              >
                {playing === playKey ? 'Stop' : 'Play the reel'}
              </Button>
              <Button size="sm" icon="download" onClick={() => void exportMidi()}>
                MIDI
              </Button>
              <Button size="sm" icon="download" onClick={() => void exportAudio()}>
                Audio (WAV)
              </Button>
              <span className="text-body-sm text-ink-muted">{Math.round(seconds)} seconds</span>
              {note && <span className="text-body-sm text-ink-muted">{note}</span>}
            </div>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {current.lanes.map((lane) => {
                const layer = LAYERS.find((l) => `layer:${l.id}` === lane.id)
                const label = INSTRUMENTS.find((i) => i.id === lane.instrument)?.label ?? lane.instrument
                const part = composed?.reels.find((r) => r.id === current.id)
                return (
                  <li key={lane.id} className="grid grid-cols-[200px_1fr_auto] items-center gap-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[14px] font-semibold">{lane.label}</span>
                      <span className="text-body-sm text-ink-muted">
                        {lane.state === 'locked' ? lane.how : `${label} · ${STATE_LABEL[lane.state]}`}
                      </span>
                    </div>
                    <LaneRoll
                      notes={lane.notes}
                      beats={Math.max(
                        length,
                        current.tempo
                          ? lane.notes.reduce((m, n) => Math.max(m, n.start + n.dur), 0) || 16
                          : 16,
                        16,
                      )}
                      tone={lane.kind === 'layer' ? 'var(--color-brass)' : 'var(--color-sky)'}
                    />
                    <div className="flex items-center gap-2">
                      {lane.state === 'locked' && <Badge>Locked</Badge>}
                      {layer && lane.state !== 'locked' && (
                        <Button
                          size="sm"
                          onClick={() =>
                            playSession(
                              layerSession(
                                REELS.find((r) => r.id === current.id) as (typeof REELS)[number],
                                layer.id,
                                takes,
                              ),
                            )
                          }
                        >
                          {lane.state === 'played' ? 'Play it again' : 'Play it yourself'}
                        </Button>
                      )}
                      {lane.playable && part && composed && project && (
                        <>
                          {lane.effort && lane.state !== 'played' && (
                            <Badge
                              tone={
                                lane.effort === 'easy'
                                  ? 'success'
                                  : lane.effort === 'medium'
                                    ? 'neutral'
                                    : 'warning'
                              }
                            >
                              {lane.effort}
                            </Badge>
                          )}
                          <Button
                            size="sm"
                            disabled={
                              !fitToRange(
                                lane.notes.map((n) => n.midi),
                                range,
                              ).fits
                            }
                            title={
                              fitToRange(
                                lane.notes.map((n) => n.midi),
                                range,
                              ).fits
                                ? undefined
                                : 'This part is wider than your keyboard'
                            }
                            onClick={() => playSession(partSession(project.id, part, lane.id, takes))}
                          >
                            {lane.state === 'played' ? 'Play it again' : 'Play this part'}
                          </Button>
                        </>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </Panel>

      {!composed && first && best && selected === '1' && (
        <Panel eyebrow="Then and now" title="Your opening, first and latest">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-body-sm text-ink-muted">
                Then · {new Date(first.at).toLocaleDateString()} · {pct(first.score)} right
              </span>
              <Button size="sm" icon="play" onClick={() => hear(first)}>
                Hear your first take
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-body-sm text-ink-muted">
                Now · {new Date(best.at).toLocaleDateString()} · {pct(best.score)} right
              </span>
              <Button size="sm" icon="play" onClick={() => hear(best)}>
                Hear your best take
              </Button>
            </div>
            <Button size="sm" onClick={() => playSession({ ...hookSession(), returnTo: '/film' })}>
              Play the opening again
            </Button>
          </div>
        </Panel>
      )}

      {screening && (
        <Screening reels={screenable} title={title} name={name} onClose={() => setScreening(false)} />
      )}
      <p className="m-0 text-body-sm text-ink-faint">
        {composed
          ? composed.params.ensemble?.length
            ? 'This film is written for the instruments you chose, and heard on them. An instrument the style has no part for stays silent.'
            : 'Generated films are heard with the whole orchestra, so you can hear what the instruments you have yet to earn will sound like.'
          : 'Instruments played here are the ones you have earned; a part waits on the piano until its instrument is yours.'}
      </p>
    </div>
  )
}
