import { useEffect, useRef } from 'react'
import { useMotion } from '@/lib/motion'

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void

/** A colour token's value, read when an effect starts, so the canvas uses the same colours as the rest of the stage. */
function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || 'currentColor'
}

interface Dot {
  x: number
  y: number
  r: number
  a: number
  vx: number
  vy: number
  p: number
}

/** A small deterministic scatter, so the same stage looks the same each time. */
function scatter(
  n: number,
  seed: number,
  speed: number,
  size: [number, number],
  alpha: [number, number],
): Dot[] {
  let s = seed
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
  return Array.from({ length: n }, () => ({
    x: rnd(),
    y: rnd(),
    r: size[0] + rnd() * (size[1] - size[0]),
    a: alpha[0] + rnd() * (alpha[1] - alpha[0]),
    vx: (rnd() - 0.4) * speed,
    vy: -(0.3 + rnd()) * speed,
    p: rnd() * Math.PI * 2,
  }))
}

const wrap = (v: number) => ((v % 1) + 1) % 1

function drifting(dots: Dot[], colour: string, glow: boolean): Draw {
  return (ctx, w, h, t) => {
    for (const d of dots) {
      const x = wrap(d.x + d.vx * t * 0.00002) * w
      const y = wrap(d.y + d.vy * t * 0.00002) * h
      ctx.globalAlpha = d.a * (0.7 + 0.3 * Math.sin(t * 0.001 + d.p))
      ctx.fillStyle = colour
      if (glow) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, d.r * 5)
        g.addColorStop(0, colour)
        g.addColorStop(1, 'transparent')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(x, y, d.r * 5, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.beginPath()
        ctx.arc(x, y, d.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1
  }
}

const EFFECTS: Record<string, () => Draw> = {
  dust: () => drifting(scatter(46, 11, 6, [0.6, 1.7], [0.08, 0.32]), token('--color-key-ivory'), false),
  motes: () => drifting(scatter(26, 23, 4, [0.8, 1.8], [0.1, 0.35]), token('--color-brass-bright'), true),
  stars: () => {
    const dots = scatter(90, 37, 0, [0.5, 1.5], [0.2, 0.9])
    const ink = token('--color-ink')
    return (ctx, w, h, t) => {
      for (const d of dots) {
        ctx.globalAlpha = d.a * (0.55 + 0.45 * Math.sin(t * 0.0015 + d.p * 3))
        ctx.fillStyle = ink
        ctx.beginPath()
        ctx.arc(d.x * w, d.y * h * 0.8, d.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
  },
  dawn: () => {
    const dust = drifting(scatter(24, 53, 3, [0.6, 1.4], [0.06, 0.22]), token('--color-brass-bright'), false)
    return (ctx, w, h, t) => {
      for (const [i, x0] of [0.2, 0.5, 0.78].entries()) {
        const x = (x0 + 0.03 * Math.sin(t * 0.00018 + i)) * w
        const g = ctx.createLinearGradient(x, 0, x + w * 0.12, h)
        g.addColorStop(0, 'rgba(255, 220, 150, 0.12)')
        g.addColorStop(1, 'rgba(255, 220, 150, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x + w * 0.06, 0)
        ctx.lineTo(x + w * 0.18, h)
        ctx.lineTo(x + w * 0.04, h)
        ctx.closePath()
        ctx.fill()
      }
      dust(ctx, w, h, t)
    }
  },
  // Slow washes of light in the stage's own family (brass, sky and a cool blue between), not a teal-to-purple glow.
  aurora: () => (ctx, w, h, t) => {
    for (const [i, hue] of [36, 218, 200].entries()) {
      const x = (0.5 + 0.35 * Math.sin(t * 0.00012 + i * 2)) * w
      const y = (0.25 + 0.12 * Math.sin(t * 0.00017 + i)) * h
      const g = ctx.createRadialGradient(x, y, 0, x, y, w * 0.5)
      g.addColorStop(0, `hsla(${hue}, 70%, 62%, 0.12)`)
      g.addColorStop(1, 'transparent')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }
  },
}

/** What the player sees behind the lane: slow particles or light, for the stage they wear. Nothing moves in Reduced or Minimal motion. */
export function StageFx({ effect, className }: { effect?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const motion = useMotion()

  useEffect(() => {
    const canvas = ref.current
    const make = effect ? EFFECTS[effect] : undefined
    if (!canvas || !make || motion !== 'full') return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const draw = make()
    let raf = 0
    let last = 0
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr))
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr))
    }
    size()
    const observer = new ResizeObserver(size)
    observer.observe(canvas)
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      // Thirty frames a second is plenty for a backdrop, and nothing is drawn while the window is hidden.
      if (document.hidden || now - last < 33) return
      last = now
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      draw(ctx, canvas.width, canvas.height, now)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [effect, motion])

  if (!effect || !EFFECTS[effect]) return null
  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className ?? 'pointer-events-none absolute inset-0 z-behind size-full'}
    />
  )
}
