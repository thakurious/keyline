import { useEffect, useRef, useState } from 'react'
import { audio, type FilmSound } from '@/audio/engine'
import { INSTRUMENTS } from '@/audio/instruments'
import type { Reel } from '@/content/film'
import { FILM_TITLE } from '@/content/film'

export interface ScreeningReel {
  reel: Reel
  sounds: FilmSound[]
}

const sleep = (ms: number, cancelled: () => boolean) =>
  new Promise<void>((resolve) => {
    const start = performance.now()
    const tick = () => (cancelled() || performance.now() - start >= ms ? resolve() : setTimeout(tick, 80))
    tick()
  })

/**
 * The Screening (docs/04 §5.3): every reel in turn, each opening on its title card, ending on the credits. Click or
 * press Escape to stop.
 */
export function Screening({
  reels,
  name,
  onClose,
}: {
  reels: ScreeningReel[]
  name?: string
  onClose: () => void
}) {
  const [card, setCard] = useState<
    { title: string; scene: string; mood: string; n: string } | 'credits' | undefined
  >()
  const stopped = useRef(false)

  useEffect(() => {
    stopped.current = false
    const cancelled = () => stopped.current
    void (async () => {
      for (const [i, { reel, sounds }] of reels.entries()) {
        if (cancelled()) return
        setCard({
          title: reel.title,
          scene: reel.scene,
          mood: reel.mood,
          n: `Reel ${i + 1} of ${reels.length}`,
        })
        await sleep(2800, cancelled)
        if (cancelled()) return
        const playing = await audio.playSounds(sounds)
        await sleep(playing.seconds * 1000, cancelled)
        playing.stop()
      }
      if (!cancelled()) setCard('credits')
    })()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      stopped.current = true
      audio.stopSounds()
      window.removeEventListener('keydown', onKey)
    }
  }, [reels, onClose])

  const used = [...new Set(reels.flatMap((r) => r.sounds.map((s) => s.instrument)))].map(
    (id) => INSTRUMENTS.find((i) => i.id === id)?.label ?? id,
  )
  return (
    <div
      role="dialog"
      aria-label="The Screening"
      className="fixed inset-0 z-40 grid place-items-center bg-[#05060a] p-10 text-center"
    >
      <button
        type="button"
        aria-label="Stop the Screening"
        className="absolute inset-0 cursor-pointer"
        onClick={onClose}
      />
      {card === 'credits' ? (
        <div key="credits" className="kl-rise pointer-events-none relative flex max-w-[640px] flex-col gap-5">
          <span className="text-label font-semibold tracking-[0.3em] text-brass uppercase">The end</span>
          <span className="font-display text-[52px]/[58px] font-medium text-ink italic">{FILM_TITLE}</span>
          <p className="m-0 text-[17px]/[28px] text-ink-muted">
            Music performed by {name || 'you'}
            <br />
            Instruments: {used.join(', ')}
            <br />
            {new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      ) : card ? (
        <div
          key={card.title}
          className="kl-rise pointer-events-none relative flex max-w-[680px] flex-col gap-4"
        >
          <span className="text-label font-semibold tracking-[0.3em] text-brass uppercase">{card.n}</span>
          <span className="font-display text-[56px]/[62px] font-medium text-ink italic">{card.title}</span>
          <p className="m-0 text-[18px]/[28px] text-ink-muted">{card.scene}</p>
          <span className="text-body-sm text-ink-faint">{card.mood}</span>
        </div>
      ) : null}
    </div>
  )
}
