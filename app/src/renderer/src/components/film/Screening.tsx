import { useEffect, useRef, useState } from 'react'
import { audio, type FilmSound } from '@/audio/engine'
import { INSTRUMENTS } from '@/audio/instruments'
import { useFocusTrap, useLayer } from '@/lib/layers'

export interface ScreeningReel {
  reel: { title: string; scene: string; mood: string }
  sounds: FilmSound[]
}

const sleep = (ms: number, cancelled: () => boolean) =>
  new Promise<void>((resolve) => {
    const start = performance.now()
    const tick = () => (cancelled() || performance.now() - start >= ms ? resolve() : setTimeout(tick, 80))
    tick()
  })

/**
 * The screening (docs/04 §5.3): every reel in turn, each opening on its title card, ending on the credits. Click or
 * press Escape to stop; focus goes back to the button that started it.
 */
export function Screening({
  reels,
  title,
  name,
  onClose,
}: {
  reels: ScreeningReel[]
  title: string
  name?: string
  onClose: () => void
}) {
  const [card, setCard] = useState<
    { title: string; scene: string; mood: string; n: string } | 'credits' | undefined
  >()
  const stopped = useRef(false)
  const box = useRef<HTMLDivElement>(null)
  const stop = useRef<HTMLButtonElement>(null)
  useLayer(onClose)
  useFocusTrap(box, stop)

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
    return () => {
      stopped.current = true
      audio.stopSounds()
    }
  }, [reels])

  const used = [...new Set(reels.flatMap((r) => r.sounds.map((s) => s.instrument)))].map(
    (id) => INSTRUMENTS.find((i) => i.id === id)?.label ?? id,
  )
  return (
    <div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label="The screening"
      className="fixed inset-0 z-scene grid place-items-center bg-stage-0 p-10 text-center"
    >
      <button
        ref={stop}
        type="button"
        aria-label="Stop the screening"
        className="absolute inset-0 cursor-pointer"
        onClick={onClose}
      />
      {card === 'credits' ? (
        <div key="credits" className="kl-rise pointer-events-none relative flex max-w-reading flex-col gap-5">
          <span className="text-body-lg font-medium text-brass">The end</span>
          <span className="font-display text-display-lg font-medium text-ink italic">{title}</span>
          <p className="m-0 text-prose text-ink-muted">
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
          className="kl-rise pointer-events-none relative flex max-w-reading flex-col gap-4"
        >
          <span className="text-body-lg font-medium text-brass">{card.n}</span>
          <span className="font-display text-display-lg font-medium text-ink italic">{card.title}</span>
          <p className="m-0 text-lede text-ink-muted text-pretty">{card.scene}</p>
          <span className="text-body-sm text-ink-faint">{card.mood}</span>
        </div>
      ) : null}
    </div>
  )
}
