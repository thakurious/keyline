import type { Snapshot } from '@shared/progress'

/** How many crowns the player has earned (section C of docs/08). Filled in with the Skill Tree. */
export function crownCounts(_snapshot: Snapshot): { nodes: number; branches: number } {
  return { nodes: 0, branches: 0 }
}
