import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { hearInstrument } from '@/audio/preview'
import { playUiSound, type UiSound } from '@/audio/ui-sounds'
import { Icon } from '@/components/ui/Icon'
import { MOTION, useMotion } from '@/lib/motion'
import { type CelebrationKind, useCelebrations } from '@/stores/celebrations'
import { useSettings } from '@/stores/settings'

const SOUND: Record<CelebrationKind, UiSound> = {
  xp: 'xp',
  star: 'star',
  tier: 'tier',
  level: 'level',
  achievement: 'achievement',
  codex: 'unlock',
  instrument: 'unlock',
  cosmetic: 'unlock',
  crown: 'achievement',
  streak: 'tick',
  weekly: 'achievement',
  'film-layer': 'unlock',
}

const SHOWN_MS = 3200

/**
 * Shows rewards one at a time in the corner: XP, stars, tiers, levels and unlocks. Pages push to the queue
 * (`useCelebrations`) rather than animating themselves, so a reward looks the same wherever it is earned. Click it, or
 * press Escape, to move on; the rest wait behind it.
 */
export function CelebrationLayer() {
  const queue = useCelebrations((s) => s.queue)
  const next = useCelebrations((s) => s.next)
  const clear = useCelebrations((s) => s.clear)
  const motionLevel = useMotion()
  const current = queue[0]
  const [hovered, setHovered] = useState(false)

  // One timer per event shown; a new head resets it.
  useEffect(() => {
    if (!current) return
    playUiSound(SOUND[current.kind])
    // A new instrument is heard the moment it arrives (with the small sounds on).
    const settings = useSettings.getState()
    if (current.kind === 'instrument' && current.key && settings.uiSounds)
      window.setTimeout(() => void hearInstrument(current.key as string, settings.instrument), 450)
  }, [current])

  // The timer runs only while the pointer is away, so a card can be read at leisure.
  useEffect(() => {
    if (!current || hovered) return
    const timer = window.setTimeout(next, motionLevel === 'full' ? SHOWN_MS : SHOWN_MS - 800)
    return () => window.clearTimeout(timer)
  }, [current, hovered, next, motionLevel])

  useEffect(() => {
    if (!current) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && clear()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, clear])

  const enter =
    motionLevel === 'full'
      ? {
          initial: { opacity: 0, x: 48, scale: 0.94 },
          animate: { opacity: 1, x: 0, scale: 1 },
          exit: { opacity: 0, x: 24 },
        }
      : motionLevel === 'reduced'
        ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
        : { initial: false, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0 } } }

  return (
    <div
      className="pointer-events-none fixed top-14 right-6 z-50 flex w-[340px] flex-col items-end gap-2"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        {current && (
          <motion.button
            key={`${current.kind}:${current.key ?? current.title}`}
            type="button"
            onClick={next}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            {...enter}
            transition={motionLevel === 'full' ? MOTION.spring : { duration: MOTION.fast }}
            className="pointer-events-auto flex w-full cursor-pointer items-center gap-4 rounded-md border border-brass/45 bg-stage-100 p-4 text-left shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
          >
            <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-stage-0 text-brass shadow-[inset_0_0_0_2px_var(--color-brass)]">
              {motionLevel === 'full' && (
                <motion.span
                  aria-hidden
                  className="absolute inset-0 rounded-full border border-brass"
                  initial={{ scale: 1, opacity: 0.7 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  transition={{ duration: 0.9, ease: MOTION.easeOut, delay: 0.1 }}
                />
              )}
              <Icon name={current.icon} size={22} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[15px]/5 font-semibold text-ink">{current.title}</span>
              {current.detail && <span className="text-body-sm text-ink-muted">{current.detail}</span>}
            </span>
            {queue.length > 1 && (
              <span className="shrink-0 font-mono text-[12px] text-ink-muted">+{queue.length - 1}</span>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
