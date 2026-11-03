import { useSettings } from '@/stores/settings'

/** How the player wants notes named on a diagram: their DAW's middle C, and whether every key carries its name. */
export function useNaming() {
  const middleC = useSettings((s) => s.middleC)
  const names = useSettings((s) => s.keyLabels === 'all')
  return { middleC, names }
}
