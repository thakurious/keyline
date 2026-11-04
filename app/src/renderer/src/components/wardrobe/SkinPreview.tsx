import { type CSSProperties, useEffect, useState } from 'react'
import { StageFx } from '@/components/game/StageFx'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { type LaneNote, NoteLane } from '@/components/music/NoteLane'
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

/** A short phrase over a chord, falling onto the line and looping. */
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

/** The whole look at work: the stage, the lane with falling notes, the keys and the hit effect, in a frame of its own. */
export function SkinStagePreview({ skins }: { skins: Skin[] }) {
  const colourBlindNotes = useSettings((s) => s.colourBlindNotes)
  const motion = useMotion()
  const [at, setAt] = useState(0.4)
  useEffect(() => {
    if (motion !== 'full') {
      setAt(1.6)
      return
    }
    const id = window.setInterval(() => setAt((a) => (a + 0.06) % PERIOD), 40)
    return () => window.clearInterval(id)
  }, [motion])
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
          className="grid h-[76px] place-items-end rounded-sm border border-line p-2 text-[11px] text-ink-muted"
        >
          {skin.effect ? `${skin.effect}` : 'quiet'}
        </div>
      )
    case 'accent':
      return (
        <div
          style={style}
          className="flex h-[76px] items-center gap-3 rounded-sm border border-line bg-stage-100 px-3"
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
        <div className="grid h-[76px] place-items-center rounded-sm border border-line bg-stage-100 text-center">
          <span className="font-display text-[20px] text-ink italic">{skin.title}</span>
        </div>
      )
  }
}

/** A note that is hit again and again, to show what the effect does. */
function FxDemo({ style, fx }: { style: CSSProperties; fx?: string }) {
  const [n, setN] = useState(0)
  const motion = useMotion()
  useEffect(() => {
    if (motion !== 'full') return
    const id = window.setInterval(() => setN((v) => v + 1), 1400)
    return () => window.clearInterval(id)
  }, [motion])
  return (
    <div
      style={style}
      data-fx={fx}
      className="grid h-[76px] place-items-center rounded-sm border border-line bg-stage-0"
    >
      <div key={n} className="kl-hit h-9 w-16 rounded-xs bg-success" />
    </div>
  )
}
