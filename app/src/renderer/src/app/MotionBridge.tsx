import { useLayoutEffect } from 'react'
import { useMotion } from '@/lib/motion'

/**
 * Tells the style sheet how much to move, on every screen (full-window ones such as the play view too). The level
 * already folds in the system's reduced-motion preference, so app.css reads only data-motion; it is set before the
 * first paint so nothing starts at the wrong level.
 */
export function MotionBridge() {
  const motion = useMotion()
  useLayoutEffect(() => {
    document.documentElement.dataset.motion = motion
  }, [motion])
  return null
}
