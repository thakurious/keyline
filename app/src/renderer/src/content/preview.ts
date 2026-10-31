import type { SessionConfig } from '@/stores/session'

/**
 * A stand-in for lesson 3.3 so the play view can be tried before the mission system exists (build step 5).
 * It follows the lesson described on the Today screen: first-inversion chords in D major.
 */
export const PREVIEW_LESSON: SessionConfig = {
  title: 'First inversion: smoother moves',
  subtitle: '3.3 · Diatonic Harmony · preview',
  mode: 'wait',
  allowTempo: true,
  returnTo: '/',
  items: [
    {
      spec: { kind: 'diatonic', key: 'D', degrees: [1, 4, 5], inversions: [0, 1], call: 'both' },
      instruction:
        'First, meet the shapes. Each chord comes twice: once with its root at the bottom, then turned over so its third is at the bottom. Notice how the turned-over shape feels more compact under your hand.',
    },
    {
      spec: { kind: 'progression', key: 'D', numerals: ['I', 'IV', 'V', 'I'], startInversion: 1, repeat: 2 },
      instruction:
        'Now move between them. Keep any note the two chords share held down, and move the others to the nearest key. If your hand jumps, you have probably picked the wrong shape.',
    },
    {
      spec: { kind: 'progression', key: 'D', numerals: ['I', 'vi', 'IV', 'V'], startInversion: 1, repeat: 2 },
      instruction:
        'One of the progressions you will use most as a producer. Play it slowly and listen to how little the sound jumps from chord to chord. That smoothness is what makes a string pad sound like a section rather than a keyboard.',
    },
  ],
}
