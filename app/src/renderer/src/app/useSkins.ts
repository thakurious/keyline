import { useMemo } from 'react'
import { SKINS } from '@/content/skins'
import { type Skin, SLOTS, wornSkin } from '@/engine/skins'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'

/** The skin worn in each slot, from what the player chose and what they have earned. */
export function useWornSkins(): Skin[] {
  const equipped = useSettings((s) => s.equipped)
  const snapshot = useProgress((s) => s.snapshot)
  return useMemo(
    () => SLOTS.map((slot) => wornSkin(slot.id, equipped, SKINS, snapshot)),
    [equipped, snapshot],
  )
}
