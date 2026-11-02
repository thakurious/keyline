import { animate, motion } from 'motion/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { MOTION, useMotion } from '@/lib/motion'
import { STAR_PATH } from './rewards'

/** Fades (and, on Full motion, rises) its children in after `delay` seconds. On Minimal motion it is just there. */
export function Reveal({
  delay = 0,
  className,
  children,
}: {
  delay?: number
  className?: string
  children: ReactNode
}) {
  const level = useMotion()
  if (level === 'minimal') return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: level === 'full' ? 10 : 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: level === 'full' ? delay : 0, duration: MOTION.base, ease: MOTION.easeOut }}
    >
      {children}
    </motion.div>
  )
}

/** A number that counts from `from` to `to` after `delay` seconds (Full motion only; otherwise it shows `to`). */
export function CountUp({
  from = 0,
  to,
  delay = 0,
  duration = 0.9,
  format = (n: number) => String(Math.round(n)),
}: {
  from?: number
  to: number
  delay?: number
  duration?: number
  format?: (n: number) => string
}) {
  const level = useMotion()
  const [value, setValue] = useState(level === 'full' ? from : to)
  useEffect(() => {
    if (level !== 'full') {
      setValue(to)
      return
    }
    const controls = animate(from, to, { delay, duration, ease: MOTION.easeOut, onUpdate: setValue })
    return () => controls.stop()
  }, [level, from, to, delay, duration])
  return <>{format(value)}</>
}

/** A number that counts from its last value to a new one when it changes; the first render just shows it. */
export function Tick({ value, duration = 0.6 }: { value: number; duration?: number }) {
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
  return <>{Math.round(shown)}</>
}

/** Stars that fill one after another, each with a small burst. Static when motion is reduced or minimal. */
export function StarsReveal({
  stars,
  max = 3,
  size = 40,
  start = 0.25,
  step = 0.4,
}: {
  stars: number
  max?: number
  size?: number
  start?: number
  step?: number
}) {
  const level = useMotion()
  return (
    <span className="inline-flex gap-1" role="img" aria-label={`${stars} of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => {
        const filled = i < stars
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: stars are a fixed row; position is their identity
            key={i}
            className="relative inline-grid place-items-center"
            style={{ width: size, height: size }}
          >
            {filled && level === 'full' && (
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-full border-2 border-brass"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: [0.6, 1.9], opacity: [0.8, 0] }}
                transition={{ delay: start + i * step + 0.12, duration: 0.7, ease: MOTION.easeOut }}
              />
            )}
            <motion.svg
              width={size}
              height={size}
              viewBox="0 0 24 24"
              aria-hidden
              initial={
                filled && level !== 'minimal' ? { scale: level === 'full' ? 0.3 : 1, opacity: 0 } : false
              }
              animate={{ scale: 1, opacity: 1 }}
              transition={
                level === 'full' ? { ...MOTION.spring, delay: start + i * step } : { duration: MOTION.fast }
              }
            >
              <path
                d={STAR_PATH}
                className={cn(
                  '[stroke-linejoin:round] [stroke-width:1.5]',
                  filled ? 'fill-brass stroke-brass' : 'fill-none stroke-line-control',
                )}
              />
            </motion.svg>
          </span>
        )
      })}
    </span>
  )
}
