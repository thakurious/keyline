import { territoryCount } from '@shared/territory'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { audio } from '@/audio/engine'
import { INSTRUMENTS } from '@/audio/instruments'
import { isUnlocked, unlockStatus } from '@/audio/unlocks'
import { LaneRoll } from '@/components/film/LaneRoll'
import { Screening } from '@/components/film/Screening'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { FILM_TITLE, REELS, type Reel } from '@/content/film'
import { layerSession } from '@/content/filmSession'
import { hookSession } from '@/content/hook'
import {
  LAYERS,
  laneSounds,
  playedBeats,
  type ReelLane,
  reelLanes,
  reelToMidi,
  soundsLength,
  takeFor,
} from '@/engine/film'
import { localDate } from '@/lib/dates'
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

export function Film() {
  const navigate = useNavigate()
  const takes = useFilm((s) => s.takes)
  const snapshot = useProgress((s) => s.snapshot)
  const name = useSettings((s) => s.playerName)
  const calibration = useSettings((s) => s.calibration)
  const [selected, setSelected] = useState('1')
  const [playing, setPlaying] = useState<string>()
  const [screening, setScreening] = useState(false)
  const [note, setNote] = useState<string>()
  const stop = useRef<() => void>(() => {})
  useEffect(() => () => audio.stopSounds(), [])

  const open = (id: string) => isUnlocked(id, snapshot)
  const how = (id: string) => unlockStatus(id, snapshot).how
  const claimedAll = territoryCount(snapshot.skills) >= 24
  const reels = REELS.map((reel) => {
    const lanes = reelLanes(reel, { takes, open, how })
    const hasMusic = reel.cue ? lanes.some((l) => l.kind !== 'layer' && l.state === 'played') : claimedAll
    return { reel, lanes, hasMusic, locked: reel.id === 'M' && !claimedAll }
  })
  const current = reels.find((r) => r.reel.id === selected) ?? (reels[0] as (typeof reels)[number])
  const range: [number, number] = calibration ? [calibration.low, calibration.high] : [48, 72]
  const played = reels.filter((r) => r.reel.id !== 'M' && r.hasMusic).length
  const screenable = reels
    .filter((r) => r.hasMusic)
    .map((r) => ({ reel: r.reel, sounds: laneSounds(r.lanes) }))

  const toggle = async (id: string, lanes: ReelLane[]) => {
    stop.current()
    if (playing === id) return setPlaying(undefined)
    const sounds = laneSounds(lanes)
    setPlaying(id)
    const run = await audio.playSounds(sounds)
    stop.current = () => run.stop()
    window.setTimeout(() => setPlaying((p) => (p === id ? undefined : p)), run.seconds * 1000)
  }

  const exportMidi = async (reel: Reel, lanes: ReelLane[]) => {
    const bytes = reelToMidi(reel, lanes)
    if (!bytes) return
    const r = await window.keyline?.files.saveMidi(bytes, `${FILM_TITLE} reel ${reel.id} ${reel.title}`)
    if (r?.saved) setNote(`Saved ${r.path}`)
  }
  const exportAudio = async (reel: Reel, lanes: ReelLane[]) => {
    setNote('Rendering the reel…')
    try {
      const bytes = await audio.renderSounds(laneSounds(lanes))
      const r = await window.keyline?.files.saveAudio(bytes, `${FILM_TITLE} reel ${reel.id} ${reel.title}`)
      setNote(r?.saved ? `Saved ${r.path}` : undefined)
    } catch {
      setNote('The reel could not be rendered.')
    }
  }

  const addLayer = (reel: Reel, layer: (typeof LAYERS)[number]['id']) => {
    useSession.getState().start(layerSession(reel, layer, takes), range)
    void navigate({ to: '/play' })
  }
  const playOpeningAgain = () => {
    useSession.getState().start({ ...hookSession(), returnTo: '/film' }, range)
    void navigate({ to: '/play' })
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

  const length = playedBeats(takes, current.reel.id)
  const sounds = laneSounds(current.lanes)
  const seconds = soundsLength(sounds)

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-10 pt-2 pb-12">
      <PageHeader
        title={FILM_TITLE}
        intro={`Your film, scored one reel at a time with your own playing. Each Cue you clear fills a reel; instruments you earn add layers. ${played} of 5 reels have music so far.`}
      />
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
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
        {reels.map(({ reel, lanes, hasMusic, locked }) => (
          <button
            key={reel.id}
            type="button"
            onClick={() => setSelected(reel.id)}
            aria-pressed={selected === reel.id}
            className={`flex flex-col gap-1 rounded-md border p-4 text-left ${selected === reel.id ? 'border-brass/60 bg-brass/8' : 'border-line bg-stage-100'} ${locked ? 'opacity-70' : ''}`}
          >
            <span className="font-mono text-[12px] text-ink-muted">Reel {reel.id}</span>
            <span className="font-display text-[20px]/6 font-medium">{reel.title}</span>
            <span className="text-body-sm text-ink-muted">
              {locked
                ? 'Claim all 24 keys to open'
                : hasMusic
                  ? `${lanes.filter((l) => l.state === 'played' || l.state === 'generated').length} of ${lanes.length} lanes`
                  : 'Waiting for the Cue'}
            </span>
          </button>
        ))}
      </div>

      <Panel eyebrow={`Reel ${current.reel.id} · ${current.reel.mood}`} title={current.reel.title}>
        <p className="m-0 font-display text-[19px] text-ink-muted italic">{current.reel.scene}</p>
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
            {current.reel.cue && (
              <>
                :{' '}
                <Link to="/mission/$missionId" params={{ missionId: current.reel.cue }} className="text-sky">
                  {current.reel.title}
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
                icon={playing === current.reel.id ? 'pause' : 'play'}
                onClick={() => void toggle(current.reel.id, current.lanes)}
              >
                {playing === current.reel.id ? 'Stop' : 'Play the reel'}
              </Button>
              <Button size="sm" icon="download" onClick={() => void exportMidi(current.reel, current.lanes)}>
                MIDI
              </Button>
              <Button size="sm" icon="download" onClick={() => void exportAudio(current.reel, current.lanes)}>
                Audio (WAV)
              </Button>
              <span className="text-body-sm text-ink-muted">{Math.round(seconds)} seconds</span>
              {note && <span className="text-body-sm text-ink-muted">{note}</span>}
            </div>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {current.lanes.map((lane) => {
                const layer = LAYERS.find((l) => `layer:${l.id}` === lane.id)
                const label = INSTRUMENTS.find((i) => i.id === lane.instrument)?.label ?? lane.instrument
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
                      beats={Math.max(length, 16)}
                      tone={lane.kind === 'layer' ? 'var(--color-brass)' : 'var(--color-sky)'}
                    />
                    <div className="flex gap-2">
                      {lane.state === 'locked' && <Badge>Locked</Badge>}
                      {layer && lane.state !== 'locked' && (
                        <Button size="sm" onClick={() => addLayer(current.reel, layer.id)}>
                          {lane.state === 'played' ? 'Play it again' : 'Play it yourself'}
                        </Button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </Panel>

      {first && best && selected === '1' && (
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
            <Button size="sm" onClick={playOpeningAgain}>
              Play the opening again
            </Button>
          </div>
        </Panel>
      )}

      {screening && <Screening reels={screenable} name={name} onClose={() => setScreening(false)} />}
      <p className="m-0 text-body-sm text-ink-faint">
        Instruments played here are the ones you have earned; a part waits on the piano until its instrument
        is yours. {localDate()}
      </p>
    </div>
  )
}
