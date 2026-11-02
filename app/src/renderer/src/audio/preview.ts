import { audio } from './engine'

/** Plays a chord on an instrument without changing the one the player chose, then goes back to theirs. */
export async function hearInstrument(id: string, current: string): Promise<void> {
  await audio.setInstrument(id)
  audio.playChord([60, 64, 67, 72], 1.8)
  window.setTimeout(() => void audio.setInstrument(current), 2300)
}
