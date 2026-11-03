import type { Snapshot } from '@shared/progress'
import { MISSIONS } from '@/content'

/** The room the music is heard in, and where the microphone stands in it (docs/04 §4.3, Studio upgrades). */
export interface Room {
  id: string
  label: string
  blurb: string
  cost: number
  /** Length of the reverb tail in seconds; zero is a dry sound. */
  seconds: number
  /** How quickly the tail dies away (higher is faster). */
  decay: number
  /** How much of the sound goes to the room, before the microphone position scales it. */
  wet: number
}

export interface Mic {
  id: string
  label: string
  blurb: string
  cost: number
  /** Scales the room's share of the sound. */
  wetScale: number
  /** The direct sound's level. */
  dry: number
  /** The top of the sound, in Hz, as it falls off with distance. */
  brightness: number
}

export const ROOMS: Room[] = [
  {
    id: 'dry',
    label: 'Dry booth',
    blurb: 'No room at all. Every note exactly as played.',
    cost: 0,
    seconds: 0,
    decay: 1,
    wet: 0,
  },
  {
    id: 'studio',
    label: 'Studio room',
    blurb: 'A small, warm room: a little air around each note.',
    cost: 2,
    seconds: 0.7,
    decay: 3.2,
    wet: 0.22,
  },
  {
    id: 'hall',
    label: 'Concert hall',
    blurb: 'A long, even tail that lets chords bloom.',
    cost: 5,
    seconds: 2.2,
    decay: 2.6,
    wet: 0.3,
  },
  {
    id: 'cathedral',
    label: 'Cathedral',
    blurb: 'A vast space. Slow music glows; fast music blurs.',
    cost: 9,
    seconds: 4.6,
    decay: 2,
    wet: 0.34,
  },
]

export const MICS: Mic[] = [
  {
    id: 'close',
    label: 'Close',
    blurb: 'The microphone is at the instrument: clear and direct.',
    cost: 0,
    wetScale: 0.6,
    dry: 1,
    brightness: 20000,
  },
  {
    id: 'stage',
    label: 'Stage',
    blurb: 'A few metres back: the instrument and the room in balance.',
    cost: 3,
    wetScale: 1,
    dry: 0.95,
    brightness: 14000,
  },
  {
    id: 'balcony',
    label: 'Balcony',
    blurb: 'Far back, like a seat in the hall: distant, soft and wide.',
    cost: 6,
    wetScale: 1.6,
    dry: 0.75,
    brightness: 7500,
  },
]

export interface StudioState {
  room: string
  mic: string
  /** Upgrades bought, as `room:hall` or `mic:stage`. The free ones are always owned. */
  owned: string[]
}

export const DEFAULT_STUDIO: StudioState = { room: 'dry', mic: 'close', owned: [] }

export const roomById = (id: string): Room => ROOMS.find((r) => r.id === id) ?? (ROOMS[0] as Room)
export const micById = (id: string): Mic => MICS.find((m) => m.id === id) ?? (MICS[0] as Mic)

/** Studio credit earned: two for every star on a Cue. It is earned by playing, never bought. */
export function creditEarned(snapshot: Snapshot): number {
  let credit = 0
  for (const mission of MISSIONS) {
    if (mission.kind !== 'cue') continue
    credit += 2 * (snapshot.missions[mission.id]?.stars ?? 0)
  }
  return credit
}

const costOf = (key: string): number => {
  const [group, id] = key.split(':')
  return (group === 'room' ? ROOMS.find((r) => r.id === id) : MICS.find((m) => m.id === id))?.cost ?? 0
}

export const creditSpent = (studio: StudioState): number =>
  studio.owned.reduce((sum, key) => sum + costOf(key), 0)

export const creditBalance = (snapshot: Snapshot, studio: StudioState): number =>
  creditEarned(snapshot) - creditSpent(studio)

export function isOwned(studio: StudioState, group: 'room' | 'mic', id: string): boolean {
  const item = group === 'room' ? roomById(id) : micById(id)
  return item.cost === 0 || studio.owned.includes(`${group}:${id}`)
}

/** Buys an upgrade if there is the credit for it; returns the new state, or the same one if not. */
export function buy(snapshot: Snapshot, studio: StudioState, group: 'room' | 'mic', id: string): StudioState {
  const item = group === 'room' ? ROOMS.find((r) => r.id === id) : MICS.find((m) => m.id === id)
  if (!item || isOwned(studio, group, id) || creditBalance(snapshot, studio) < item.cost) return studio
  return { ...studio, owned: [...studio.owned, `${group}:${id}`] }
}
