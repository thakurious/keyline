import type { Snapshot } from '@shared/progress'
import { crownTotals } from './skilltree'

/** How many crowns the player has earned on the Skill Tree: one for each concept finished in every key, and one for each finished family. */
export function crownCounts(snapshot: Snapshot): { nodes: number; branches: number } {
  return crownTotals(snapshot)
}
