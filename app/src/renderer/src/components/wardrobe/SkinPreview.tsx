import { type CSSProperties, useEffect, useState } from 'react'
import { StageFx } from '@/components/game/StageFx'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { type LaneNote, NoteLane } from '@/components/music/NoteLane'
import { Button } from '@/components/ui/Button'
import { rootStyle, type Skin } from '@/engine/skins'
import { useMotion } from '@/lib/motion'
import { useSettings } from '@/stores/settings'

/** The CSS a set of skins applies: their tokens as inline custom properties, so a preview sets nothing outside its own frame. */
export function previewStyle(
  skins: Skin[],
  colourBlindNotes: boolean,
): { style: CSSProperties; fx?: string } {
  const { vars, fx } = rootStyle(skins, { colourBlindNotes })
  return { style: vars as CSSProperties, fx }
}

const LOW = 55
const HIGH = 76
const PERIOD = 8
/** The frame the preview rests on: the chord sounding, so a still preview still shows the look at work. */
const REST = 1.6
/** The phrase plays at two beats a second, so it lasts about four seconds, then rests. */
const BEATS_PER_SECOND = 2

/** A short phrase over a chord, falling onto the line. */
const PHRASE: LaneNote[] = [
  { midi: 60, start: 1, dur: 2, role: 'root', label: 'R' },
  { midi: 64, start: 1, dur: 2, role: 'third', label: '3' },
  { midi: 67, start: 1, dur: 2, role: 'fifth', label: '5' },
  { midi: 71, start: 3.5, dur: 1, role: 'seventh', label: '7' },
  { midi: 69, start: 5, dur: 1, role: 'melody' },
  { midi: 72, start: 6.5, dur: 1, role: 'root', label: 'R' },
]

function framed(at: number): { notes: LaneNote[]; keys: Record<number, KeyState> } {
  const notes: LaneNote[] = PHRASE.map((n) => ({
    ...n,
    state: at >= n.start + n.dur ? 'hit' : at >= n.start ? 'active' : 'upcoming',
  }))
  const keys: Record<number, KeyState> = {}
  for (const n of notes) if (n.state === 'active') keys[n.midi] = { status: 'correct', role: n.role }
  return { notes, keys }
}

/**
 * The whole look at work: the stage, the lane with falling notes, the keys and the hit effect, in a frame of its own.
 * The phrase plays once when the page opens and again whenever `replay` changes (a try-on) or the player asks for it,
 * then rests on a still frame. Under Reduced and Minimal motion it only ever shows the still frame.
 */
export function SkinStagePreview({ skins, replay = 0 }: { skins: Skin[]; replay?: number }) {
  const colourBlindNotes = useSettings((s) => s.colourBlindNotes)
  const motion = useMotion()
  const [at, setAt] = useState(motion === 'full' ? 0.4 : REST)
  const [again, setAgain] = useState(0)
  // The clock runs on the frame callback and only touches state for about thirty frames a second, for four seconds.
  // biome-ignore lint/correctness/useExhaustiveDependencies: replay and again are the signals to play the phrase once more
  useEffect(() => {
    if (motion !== 'full') {
      setAt(REST)
      return
    }
    const start = performance.now()
    let frame = 0
    let last = -1
    const tick = (now: number) => {
      const beat = 0.4 + ((now - start) / 1000) * BEATS_PER_SECOND
      if (beat >= PERIOD) {
        setAt(REST)
        return
      }
      if (now - last >= 33) {
        last = now
        setAt(beat)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [motion, replay, again])
  const { style, fx } = previewStyle(skins, colourBlindNotes)
  const stage = skins.find((s) => s.slot === 'stage')?.effect
  const { notes, keys } = framed(at)
  return (
    <div
      className="relative isolate overflow-hidden rounded-md border border-line"
      style={{ ...style, background: 'var(--stage-bg)' }}
      data-fx={fx}
    >
      <StageFx effect={stage} />
      <NoteLane
        low={LOW}
        high={HIGH}
        notes={notes}
        at={at}
        height={190}
        pxPerBeat={48}
        showBars={false}
        className="mx-4 mt-3"
      />
      <Keyboard low={LOW} high={HIGH} keys={keys} labels="c" names height={96} className="px-4" />
      {motion === 'full' && (
        <Button
          size="sm"
          icon="restart"
          label="Play the preview again"
          className="absolute top-3 right-3 z-raised"
          onClick={() => setAgain((n) => n + 1)}
        />
      )}
    </div>
  )
}

/** A still miniature of one skin, drawn with its own tokens, for the grid of looks. */
export function SkinThumb({ skin }: { skin: Skin }) {
  const colourBlindNotes = useSettings((s) => s.colourBlindNotes)
  const { style, fx } = previewStyle([skin], colourBlindNotes)
  switch (skin.slot) {
    case 'lane':
      return (
        <div style={style} className="overflow-hidden rounded-sm">
          <NoteLane
            low={57}
            high={72}
            notes={[
              { midi: 60, start: 0.4, dur: 1.2, role: 'root', state: 'upcoming' },
              { midi: 64, start: 0.4, dur: 1.2, role: 'third', state: 'upcoming' },
              { midi: 67, start: 2, dur: 1, role: 'fifth', state: 'active' },
              { midi: 71, start: 3, dur: 0.8, role: 'seventh', state: 'upcoming' },
            ]}
            at={0}
            height={76}
            pxPerBeat={26}
            showBars={false}
          />
        </div>
      )
    case 'keys':
      return (
        <div style={style} className="overflow-hidden rounded-sm bg-stage-0">
          <Keyboard
            low={60}
            high={72}
            keys={{ 64: { status: 'correct', role: 'third' } }}
            labels="none"
            height={64}
          />
        </div>
      )
    case 'stage':
      return (
        <div
          style={{ ...style, background: 'var(--stage-bg)' }}
          aria-hidden
          className="grid h-19 place-items-end rounded-sm border border-line p-2"
        />
      )
    case 'accent':
      return (
        <div
          style={style}
          className="flex h-19 items-center gap-3 rounded-sm border border-line bg-stage-100 px-3"
        >
          <span className="size-6 rounded-full bg-brass shadow-glow-brass" />
          <span className="rounded-sm bg-brass px-3 py-1.5 text-body-sm font-semibold text-on-brass">
            Open mission
          </span>
        </div>
      )
    case 'effects':
      return <FxDemo style={style} fx={fx} />
    case 'title':
      return (
        <div className="grid h-19 place-items-center rounded-sm border border-line bg-stage-100 text-center">
          <span className="text-heading-lg font-semibold text-ink">{skin.title}</span>
        </div>
      )
  }
}

/** A note hit once when it appears, to show what the effect does; it does not repeat. */
function FxDemo({ style, fx }: { style: CSSProperties; fx?: string }) {
  return (
    <div
      style={style}
      data-fx={fx}
      className="grid h-19 place-items-center rounded-sm border border-line bg-stage-0"
    >
      <div className="kl-hit h-9 w-16 rounded-xs bg-success" />
    </div>
  )
}
