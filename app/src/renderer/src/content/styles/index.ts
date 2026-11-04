import { AMBIENT } from './ambient'
import { BALLAD } from './ballad'
import { CINEMATIC } from './cinematic'
import { JAZZ } from './jazz'
import { TRAILER } from './trailer'
import type { StylePack } from './types'

/** Every style the engine can write in, by the name a film or a set is made with. */
export const PACKS: Record<string, StylePack> = {
  fantasy: CINEMATIC,
  trailer: TRAILER,
  ballad: BALLAD,
  jazz: JAZZ,
  ambient: AMBIENT,
}

export const packFor = (genre: string): StylePack | undefined => PACKS[genre]
