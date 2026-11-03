import type { FilmTake } from '@shared/progress'
import { generateLayer, LAYERS, type LayerDef, playedBeats, reelPasses, takeFor } from '@/engine/film'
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
