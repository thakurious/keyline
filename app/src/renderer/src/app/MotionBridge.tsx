import { useEffect } from 'react'
import { useMotion } from '@/lib/motion'

/** Tells the style sheet how much to move, on every screen (full-window ones such as the play view too). */
export function MotionBridge() {
  const motion = useMotion()
  useEffect(() => {
    document.documentElement.dataset.motion = motion
  }, [motion])
  return null
}
