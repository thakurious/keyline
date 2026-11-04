import { useEffect, useRef } from 'react'
import { rootStyle } from '@/engine/skins'
import { useSettings } from '@/stores/settings'
import { useWornSkins } from './useSkins'

/**
 * Applies the worn looks to the whole app: their tokens become custom properties on the root, and the effects look
 * becomes `data-fx`. The colour-blind note colours always win over a lane skin's own (see `rootStyle`).
 */
export function SkinBridge() {
  const worn = useWornSkins()
  const colourBlindNotes = useSettings((s) => s.colourBlindNotes)
  const set = useRef<string[]>([])

  useEffect(() => {
    const root = document.documentElement
    const { vars, fx } = rootStyle(worn, { colourBlindNotes })
    for (const name of set.current) if (!(name in vars)) root.style.removeProperty(name)
    for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value)
    set.current = Object.keys(vars)
    if (fx) root.dataset.fx = fx
    else delete root.dataset.fx
  }, [worn, colourBlindNotes])

  return null
}
