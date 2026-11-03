import { motion } from 'motion/react'
import { useEffect } from 'react'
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
  useEffect(() => {
    const timer = window.setTimeout(onDone, (level === 'full' ? CUE_LEAD : 1.2) * 1000)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onDone()
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [level, onDone])

  const bar = (from: string) =>
    level === 'full'
      ? { initial: { y: from }, animate: { y: '0%' }, exit: { y: from } }
      : { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
  const transition = level === 'full' ? { duration: 0.55, ease: MOTION.easeInOut } : { duration: MOTION.fast }

  return (
    <motion.div
      className="fixed inset-0 z-40 cursor-pointer"
      onClick={onDone}
      initial={{ backgroundColor: 'rgba(0,0,0,0)' }}
      animate={{ backgroundColor: 'rgba(5,6,10,0.82)' }}
      exit={{ backgroundColor: 'rgba(0,0,0,0)' }}
      transition={transition}
    >
      <motion.div
        className="absolute inset-x-0 top-0 h-[16vh] bg-[#05060a]"
        {...bar('-100%')}
        transition={transition}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 h-[16vh] bg-[#05060a]"
        {...bar('100%')}
        transition={transition}
      />
      <motion.div
        className="absolute inset-0 grid place-items-center text-center"
        initial={{ opacity: 0, y: level === 'full' ? 12 : 0 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ delay: level === 'full' ? 0.5 : 0, duration: 0.5, ease: MOTION.easeOut }}
      >
        <div className="flex flex-col items-center gap-3">
          <span className="text-label font-semibold tracking-[0.3em] text-brass uppercase">{label}</span>
          <span className="font-display text-[56px]/[62px] font-medium text-ink italic">{title}</span>
        </div>
      </motion.div>
    </motion.div>
  )
}
