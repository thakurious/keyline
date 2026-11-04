import type { FilmTake } from '@shared/progress'
import type { ComposedReel } from '@/engine/compose/compose'
import {
  composedLanes,
  generateLayer,
  LAYERS,
  type LayerDef,
  laneSlot,
  playedBeats,
  reelKey,
  reelPasses,
  takeFor,
} from '@/engine/film'
import type { PassageNote } from '@/engine/generators/spec'
import type { SessionConfig } from '@/stores/session'
import type { Reel } from './film'

/**
 * "Add this layer" (docs/04 §5.3): the player plays a layer of a reel themselves, with the rest of the reel sounding
 * underneath, and the take replaces the layer the engine wrote.
 */
export function layerSession(reel: Reel, layer: LayerDef['id'], takes: FilmTake[]): SessionConfig {
  const def = LAYERS.find((l) => l.id === layer) as LayerDef
  const notes: PassageNote[] = generateLayer(reel, layer, playedBeats(takes, reel.id)).map((n) => ({
    midi: n.midi,
    start: n.start,
    dur: n.dur,
  }))
  // What the player has already played in this reel sounds underneath, on the instrument they are using.
  const ghosts: PassageNote[] = reelPasses(reel).flatMap((pass) =>
    (takeFor(takes, reel.id, pass.slot)?.notes ?? []).map((n) => ({
      midi: n.midi,
      start: n.start,
      dur: n.dur,
    })),
  )
  return {
    title: `${def.label}: ${reel.title}`,
    subtitle: `Reel ${reel.id} · your film`,
    mode: 'wait',
    allowTempo: false,
    kind: 'practice',
    returnTo: '/film',
    film: { reel: reel.id, slot: `layer:${layer}` },
    hints: 'all',
    items: [
      {
        spec: {
          kind: 'passage',
          title: def.label,
          key: reel.key.includes(':') ? undefined : reel.key,
          notes,
          ghosts,
          beatsPerBar: 4,
          tempo: reel.tempo,
        },
        instruction: `${def.adds} Play each part as it reaches the line; what you have already played in this reel sounds underneath.`,
        accompany: true,
      },
    ],
  }
}

const HINT: Record<string, string> = {
  melody: 'Play the tune as it reaches the line.',
  counter: 'Play the second line as it reaches the line.',
  pad: 'Play each chord as it arrives, all its notes together.',
  bass: 'Play the bass notes as they arrive: low and steady.',
  ostinato: 'Play the pattern as it reaches the line.',
  colour: 'Play these notes as they arrive.',
  hit: 'Play each hit as it arrives.',
}

/**
 * "Play this part yourself" in a generated film: the part is played one note or chord at a time as it reaches the line, with
 * every other part sounding underneath on its own instrument (including parts the player has already recorded), and the take
 * replaces the part the engine wrote. Playing the parts one after another builds the film up in layers, as in a recording studio.
 */
export function partSession(
  filmId: string,
  reel: ComposedReel,
  laneId: string,
  takes: FilmTake[],
): SessionConfig {
  const lane = reel.lanes.find((l) => l.id === laneId)
  const notes: PassageNote[] = (lane?.notes ?? []).map((n) => ({ midi: n.midi, start: n.start, dur: n.dur }))
  // What sounds underneath is what the film sounds like now: the engine's parts, with the player's own takes in their place.
  const ghosts: PassageNote[] = composedLanes(reel, filmId, takes)
    .filter((l) => l.id !== laneId && !(laneId === 'theme' && l.id === 'double'))
    .flatMap((l) =>
      l.notes.map((n) => ({
        midi: n.midi,
        start: n.start,
        dur: n.dur,
        velocity: n.velocity,
        instrument: l.instrument,
      })),
    )
  return {
    title: `${lane?.label ?? 'Part'}: ${reel.title}`,
    subtitle: 'Your film',
    mode: 'wait',
    allowTempo: false,
    kind: 'practice',
    returnTo: '/film',
    film: { reel: reelKey(filmId, reel.id), slot: laneSlot(laneId) },
    hints: 'all',
    items: [
      {
        spec: {
          kind: 'passage',
          title: lane?.label ?? 'Part',
          notes,
          ghosts,
          beatsPerBar: 4,
          tempo: reel.tempo,
        },
        instruction: `${HINT[lane?.role ?? 'melody']} The rest of the reel sounds underneath as you go.`,
        accompany: true,
      },
    ],
  }
}
