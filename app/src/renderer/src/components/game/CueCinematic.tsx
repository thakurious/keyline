import { motion } from 'motion/react'
import { useEffect } from 'react'
import { useLayer } from '@/lib/layers'
import { MOTION, useMotion } from '@/lib/motion'

/** How long the cinematic holds before the results begin, in seconds: the results wait this long on Full motion. */
export const CUE_LEAD = 2.4

/**
 * A cleared Cue plays like the end of a scene: black bars close in from the top and bottom of the window, the Cue's
 * title holds in the middle, and the bars open on the results. Click or press Escape to skip it.
 */
export function CueCinematic({
  title,
  label = 'Cue complete',
  onDone,
}: {
  title: string
  label?: string
  onDone: () => void
}) {
  const level = useMotion()
  useLayer(onDone)
  useEffect(() => {
    const timer = window.setTimeout(onDone, (level === 'full' ? CUE_LEAD : 1.2) * 1000)
    return () => window.clearTimeout(timer)
  }, [level, onDone])

  const bar = (from: string) =>
    level === 'full'
      ? { initial: { y: from }, animate: { y: '0%' }, exit: { y: from } }
      : { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
  const transition = level === 'full' ? { duration: 0.55, ease: MOTION.easeInOut } : { duration: MOTION.fade }

  return (
    <div className="fixed inset-0 z-scene">
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-stage-0/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={transition}
      />
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0 h-[16vh] bg-stage-0"
        {...bar('-100%')}
        transition={transition}
      />
      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[16vh] bg-stage-0"
        {...bar('100%')}
        transition={transition}
      />
      <motion.div
        className="pointer-events-none absolute inset-0 grid place-items-center text-center"
        initial={{ opacity: 0, y: level === 'full' ? 12 : 0 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ delay: level === 'full' ? 0.5 : 0, duration: 0.5, ease: MOTION.easeOut }}
      >
        <div className="flex flex-col items-center gap-3">
          <span className="text-body-lg font-medium text-brass">{label}</span>
          <span className="font-display text-display-lg font-medium text-ink italic">{title}</span>
        </div>
      </motion.div>
      {/* A click anywhere skips the scene; Escape does the same. */}
      <button
        type="button"
        aria-label="Skip the scene"
        className="absolute inset-0 cursor-pointer focus-visible:-outline-offset-4"
        onClick={onDone}
      />
    </div>
  )
}
