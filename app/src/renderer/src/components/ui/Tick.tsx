import { animate } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { MOTION, useMotion } from '@/lib/motion'

/** A number that counts from its last value to a new one when it changes; the first render just shows it. */
export function Tick({
  value,
  duration = 0.6,
  format = (n: number) => String(Math.round(n)),
}: {
  value: number
  duration?: number
  format?: (n: number) => string
}) {
  const level = useMotion()
  const before = useRef(value)
  const [shown, setShown] = useState(value)
  useEffect(() => {
    const from = before.current
    before.current = value
    if (level !== 'full' || from === value) {
      setShown(value)
      return
    }
    const controls = animate(from, value, { duration, ease: MOTION.easeOut, onUpdate: setShown })
    return () => controls.stop()
  }, [value, level, duration])
  return <>{format(shown)}</>
}
