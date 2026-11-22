import { useEffect, useRef, useState } from 'react'
import { create } from 'zustand'
import { type MotionSetting, useSettings } from '@/stores/settings'

/**
 * Durations in seconds and easings, the same values as the CSS tokens in styles/app.css (duration-fast, -fade,
 * -control, -enter, -fill): `fast` for key colour and press feedback, `fade` for the quick fade that replaces movement
 * under Reduced motion, `control` for hover and state changes on controls, `enter` for something appearing because of
 * an action, `fill` for progress fills.
 */
export const MOTION = {
  fast: 0.08,
  fade: 0.12,
  control: 0.15,
  enter: 0.24,
  fill: 0.48,
  easeOut: [0.22, 1, 0.36, 1] as [number, number, number, number],
  easeInOut: [0.65, 0, 0.35, 1] as [number, number, number, number],
  spring: { type: 'spring', stiffness: 380, damping: 28, mass: 0.9 } as const,
}

/**
 * What to do with motion, given the player's setting and the system's: `full` plays everything, `reduced` swaps
 * movement for a quick fade, `minimal` shows end states at once. The system asking for less always wins over `full`.
 */
export function effectiveMotion(setting: MotionSetting, systemReduces: boolean): MotionSetting {
  if (setting === 'minimal') return 'minimal'
  return systemReduces ? 'reduced' : setting
}

function systemReduces(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * How to scroll for an in-page jump: glide only under Full motion. Reads the level MotionBridge puts on the root, so it
 * can be called from an event handler.
 */
export function scrollBehaviour(): ScrollBehavior {
  return typeof document !== 'undefined' && document.documentElement.dataset.motion === 'full'
    ? 'smooth'
    : 'auto'
}

/** A sequence the player has chosen to skip: everything shows its end state at once until it is cleared. */
export const useSkip = create<{ skipped: boolean; set: (skipped: boolean) => void }>((set) => ({
  skipped: false,
  set: (skipped) => set({ skipped }),
}))

/** The motion level to use now; follows both the Settings choice and the system preference. */
export function useMotion(): MotionSetting {
  const setting = useSettings((s) => s.motion)
  const skipped = useSkip((s) => s.skipped)
  const [reduces, setReduces] = useState(systemReduces)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduces(query.matches)
    query.addEventListener('change', on)
    return () => query.removeEventListener('change', on)
  }, [])
  return skipped ? 'minimal' : effectiveMotion(setting, reduces)
}

/** True for `ms` after `value` goes up (not on first render), e.g. to flash a bar that has just filled. */
export function useIncrease(value: number, ms = 1000): boolean {
  const before = useRef(value)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const rose = value > before.current
    before.current = value
    if (!rose) return
    setOn(true)
    const t = window.setTimeout(() => setOn(false), ms)
    return () => window.clearTimeout(t)
  }, [value, ms])
  return on
}

/** True for `ms` after `flag` turns from false to true (not on first render). */
export function useBecame(flag: boolean, ms = 1600): boolean {
  const before = useRef(flag)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const became = flag && !before.current
    before.current = flag
    if (!became) return
    setOn(true)
    const t = window.setTimeout(() => setOn(false), ms)
    return () => window.clearTimeout(t)
  }, [flag, ms])
  return on
}
