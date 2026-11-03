import type { PassageNote } from '@/engine/generators/spec'
import type { SessionConfig } from '@/stores/session'

export const HOOK_TITLE = 'The opening of your film'
export const HOOK_TEMPO = 72

/** Four notes over two bars, every one a note of the chord beneath it: C major, then F major. */
const MELODY: PassageNote[] = [
  { midi: 64, start: 0, dur: 2 }, // E
  { midi: 67, start: 2, dur: 2 }, // G
  { midi: 69, start: 4, dur: 2 }, // A
  { midi: 72, start: 6, dur: 2 }, // C
]

/** A warm chord under each bar. In wait mode it sounds as the player strikes each note. */
const BACKING: PassageNote[] = [
  ...[48, 55, 60].map((midi) => ({ midi, start: 0, dur: 4 })),
  ...[41, 53, 57].map((midi) => ({ midi, start: 4, dur: 4 })),
]

/** The first thing a new player does: play four notes, with no setup and no marks. */
export function hookSession(): SessionConfig {
  return {
    title: HOOK_TITLE,
    subtitle: 'Your first notes',
    mode: 'wait',
    allowTempo: false,
    kind: 'setup',
    returnTo: '/welcome',
    hook: true,
    hints: 'all',
    items: [
      {
        spec: {
          kind: 'passage',
          title: HOOK_TITLE,
          key: 'C',
          notes: MELODY,
          ghosts: BACKING,
          beatsPerBar: 4,
          tempo: HOOK_TEMPO,
          hand: 'right',
          keepRegister: true,
        },
        instruction: 'Play the four notes as they reach the line. The music underneath follows you.',
        accompany: true,
      },
    ],
  }
}
