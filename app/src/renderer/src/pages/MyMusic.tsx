import type { PieceSummary } from '@shared/progress'
import { useNavigate } from '@tanstack/react-router'
import { type DragEvent, useMemo, useRef, useState } from 'react'
import { Term } from '@/components/theory/Term'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { IdleNotes } from '@/components/ui/IdleNotes'
import { FieldLabel, SegmentedControl } from '@/components/ui/inputs'
import { Eyebrow } from '@/components/ui/Panel'
import { ProgressBar } from '@/components/ui/Progress'
import { spellIn } from '@/engine/generators/passage'
import {
  fitText,
  type Hand,
  type MidiPiece,
  type Piece,
  pieceFromSmf,
  piecePasses,
  pieceProgress,
  progressionSession,
  sectionSession,
  splitSections,
} from '@/engine/library/piece'
import { parseProgressionText } from '@/engine/library/progressionText'
import { keyName, parseKey } from '@/engine/theory/key'
import { noteName } from '@/lib/music'
import { readSmf, SmfError } from '@/midi/smf'
import { keyCount } from '@/stores/device'
import { useProgress } from '@/stores/progress'
import { useSession } from '@/stores/session'
import { useSettings } from '@/stores/settings'
import { PageHeader } from './PageHeader'

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']

function words(n: number): string {
  return NUMBER_WORDS[n] ?? String(n)
}

function useRange(): [number, number] {
  const calibration = useSettings((s) => s.calibration)
  return calibration ? [calibration.low, calibration.high] : [48, 72]
}

function midiMeta(piece: MidiPiece): string {
  const parts = piece.chosen.length
  return [
    'MIDI',
    piece.key ? keyName(parseKey(piece.key)) : undefined,
    `${words(parts)} ${parts === 1 ? 'part' : 'parts'}`,
    `${piece.bars} bars`,
  ]
    .filter(Boolean)
    .join(' · ')
}

/** My music: the player's own MIDI files and progressions, practised like any other lesson. */
export function MyMusic() {
  const navigate = useNavigate()
  const range = useRange()
  const pieces = useProgress((s) => s.snapshot.pieces)
  const [draft, setDraft] = useState<MidiPiece>()
  const [importError, setImportError] = useState<string>()

  const play = (piece: Piece, id: string | undefined, section = 0) => {
    const config =
      piece.kind === 'midi' ? sectionSession(piece, id, section, range) : progressionSession(piece, id)
    useSession.getState().start(config, range)
    void navigate({ to: '/play' })
  }

  const readFile = async (file: File | undefined) => {
    if (!file) return
    setImportError(undefined)
    if (!/\.midi?$/i.test(file.name)) {
      setImportError(`“${file.name}” isn’t a MIDI file. Export a .mid from your DAW and drop that here.`)
      return
    }
    try {
      const piece = pieceFromSmf(readSmf(new Uint8Array(await file.arrayBuffer())), file.name)
      if (!piece.parts.length) {
        setImportError(
          'That file has no notes Keyline can play. Drum tracks are left out, so a file of drums alone comes in empty.',
        )
        return
      }
      setDraft(piece)
    } catch (err) {
      setImportError(
        err instanceof SmfError
          ? err.message
          : 'Keyline couldn’t read that file. It may be damaged or not a MIDI file.',
      )
    }
  }

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader
        title="My music"
        intro="Bring in your own music to practise. That might be a MIDI file from a sketch you are working on, or just a chord progression you want under your fingers. Keyline finds the key, splits the music into parts your keyboard can manage, and turns it into practice like any other lesson."
      />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(340px,1fr))] gap-5">
        <DropZone onFile={readFile} error={importError} />
        <ProgressionInput
          onSave={async (piece, start) => {
            const id = await useProgress.getState().savePiece({
              name: piece.name,
              source: 'progression',
              meta: `Progression · ${words(piece.steps.length)} chords`,
              units: 1,
              data: piece as unknown as Record<string, unknown>,
            })
            if (start) play(piece, id)
          }}
        />
      </div>

      {draft && (
        <ImportReview
          key={draft.name}
          piece={draft}
          range={range}
          onChange={setDraft}
          onDiscard={() => setDraft(undefined)}
          onSave={async (start) => {
            const id = await useProgress.getState().savePiece({
              name: draft.name,
              source: 'midi',
              meta: midiMeta(draft),
              units: draft.sections.length,
              data: draft as unknown as Record<string, unknown>,
            })
            setDraft(undefined)
            if (start) play(draft, id, 0)
          }}
        />
      )}

      <Library pieces={pieces} onPlay={play} />
    </div>
  )
}

function DropZone({ onFile, error }: { onFile: (file: File | undefined) => void; error?: string }) {
  const [over, setOver] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const drop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    onFile(e.dataTransfer.files[0])
  }
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label
        htmlFor="midi-file"
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={`flex min-h-[150px] flex-1 cursor-pointer flex-col items-center justify-center gap-2.5 rounded-md border-[1.5px] border-dashed p-6 text-center transition-colors ${over ? 'border-brass bg-brass/8' : 'border-line-control bg-stage-100 hover:border-ink-muted'}`}
      >
        <Icon name="upload" size={26} className="text-brass" />
        <span className="font-semibold">Drop a MIDI file here, or choose one</span>
        <span className="text-body-sm text-ink-muted">
          Drag it straight out of your DAW. .mid files only.
        </span>
        <input
          ref={input}
          id="midi-file"
          type="file"
          accept=".mid,.midi,audio/midi"
          className="sr-only"
          onChange={(e) => {
            onFile(e.target.files?.[0])
            // Choosing the same file again should read it again.
            if (input.current) input.current.value = ''
          }}
        />
      </label>
      {error && (
        <p role="alert" className="m-0 text-body-sm text-warning">
          {error}
        </p>
      )}
    </div>
  )
}

function ProgressionInput({
  onSave,
}: {
  onSave: (piece: Extract<Piece, { kind: 'progression' }>, start: boolean) => Promise<void>
}) {
  const [text, setText] = useState('i ♭VI ♭III ♭VII in D minor')
  const parsed = useMemo(() => parseProgressionText(text), [text])
  const [saved, setSaved] = useState(false)

  const piece = parsed.ok
    ? {
        kind: 'progression' as const,
        name: parsed.name,
        key: parsed.key,
        steps: parsed.chords.map((c) => c.step),
        bpm: 80,
      }
    : undefined

  return (
    <div className="flex min-w-0 flex-col gap-2.5 rounded-md border border-line bg-stage-100 p-5">
      <FieldLabel htmlFor="progression">Or type a progression</FieldLabel>
      <input
        id="progression"
        type="text"
        value={text}
        spellCheck={false}
        onChange={(e) => {
          setText(e.target.value)
          setSaved(false)
        }}
        className="h-10 rounded-sm border border-line-control bg-stage-200 px-3 font-mono text-[15px] text-ink outline-none focus-visible:border-sky"
      />
      <span className="text-body-sm text-ink-muted">
        Use Roman numerals with a key, such as i ♭VI ♭III ♭VII in D minor, or chord names, such as Dm B♭ F C.
        You can type b for ♭.
      </span>
      {parsed.chords.length > 0 && (
        <div
          className="flex flex-wrap gap-1.5"
          data-parsed-chords={parsed.chords.map((c) => c.symbol).join(' ')}
        >
          {parsed.chords.map((c, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: a progression can repeat a chord
              key={i}
              className="flex min-w-16 flex-col gap-0.5 rounded-[6px] border border-line bg-stage-200 px-2.5 py-1.5"
            >
              <span className="font-display text-[17px]/5">
                <Term text={c.symbol} />
              </span>
              <span className="font-mono text-[11px] text-brass">
                <Term text={c.numeral} />
              </span>
            </span>
          ))}
        </div>
      )}
      <p className={`m-0 text-body-sm ${parsed.ok ? 'text-ink-muted' : 'text-warning'}`}>
        {parsed.ok
          ? parsed.keyGuessed
            ? `These chords sit most naturally in ${keyName(parseKey(parsed.key))}, so that is the key Keyline will use. To choose another, add it at the end, for example “in F major”.`
            : `${words(parsed.chords.length).replace(/^./, (c) => c.toUpperCase())} chords in ${keyName(parseKey(parsed.key))}. You will play them voice-led, each chord moving to the nearest notes of the next.`
          : parsed.error}
      </p>
      <div className="flex flex-wrap gap-2.5 pt-1">
        <Button
          variant="primary"
          icon="play"
          disabled={!piece}
          onClick={() => piece && void onSave(piece, true)}
        >
          Practise it
        </Button>
        <Button
          disabled={!piece || saved}
          onClick={async () => {
            if (!piece) return
            await onSave(piece, false)
            setSaved(true)
          }}
        >
          {saved ? 'Saved to your library' : 'Save for later'}
        </Button>
      </div>
    </div>
  )
}

function ImportReview({
  piece,
  range,
  onChange,
  onDiscard,
  onSave,
}: {
  piece: MidiPiece
  range: [number, number]
  onChange: (piece: MidiPiece) => void
  onDiscard: () => void
  onSave: (start: boolean) => Promise<void>
}) {
  const middleC = useSettings((s) => s.middleC)
  const keys = keyCount(range[0], range[1]) ?? 25
  // Named the way the key spells them (B♭ in D minor, not A♯), with the octave numbering chosen in Settings.
  const key = piece.key ? parseKey(piece.key) : undefined
  const name = (midi: number) => `${spellIn(midi, key)}${noteName(midi, middleC).replace(/^[A-G][#♯]?/, '')}`
  const passes = piecePasses(piece, range)
  const chosenIds = new Set(piece.chosen.map((c) => c.part))
  const handOf = (id: string): Hand => piece.chosen.find((c) => c.part === id)?.hand ?? 'right'

  const update = (chosen: MidiPiece['chosen']) => {
    const next = { ...piece, chosen }
    onChange({ ...next, sections: splitSections(next) })
  }
  const toggle = (id: string) => {
    if (chosenIds.has(id)) update(piece.chosen.filter((c) => c.part !== id))
    else {
      // Keep the parts in the file's order.
      const hand = handOf(id)
      update(
        piece.parts
          .filter((p) => chosenIds.has(p.id) || p.id === id)
          .map((p) => ({ part: p.id, hand: p.id === id ? hand : handOf(p.id) })),
      )
    }
  }
  const setHand = (id: string, hand: Hand) =>
    update(piece.chosen.map((c) => (c.part === id ? { ...c, hand } : c)))

  const length = piece.sections[0] ? piece.sections[0].end - piece.sections[0].start : 0
  const first = passes[0]

  return (
    <section
      data-import-review=""
      className="flex flex-col gap-4 rounded-lg border border-line bg-stage-100 p-6"
      aria-label="Imported file"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Eyebrow>Just imported</Eyebrow>
          <h2 className="m-0 font-display text-[26px]/8 font-medium">{piece.name}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {piece.key && <Badge tone="brass">{keyName(parseKey(piece.key))}</Badge>}
          <Badge>{piece.bpm} BPM</Badge>
          <Badge>
            {piece.bars} bars · {piece.meter[0]}/{piece.meter[1]}
          </Badge>
        </div>
      </div>
      <p className="m-0 max-w-[72ch] text-[15px]/6">
        {passes.length > piece.chosen.length
          ? `Your file has ${words(piece.parts.length)} ${piece.parts.length === 1 ? 'part' : 'parts'}. Some of them are wider than your ${keys} keys can reach at once, so Keyline has turned them into passes, the same way the Cues work: you play one slice at a time, and everything else is drawn faintly behind it so you can see where your part sits. Start with the part you know best.`
          : `Your file has ${words(piece.parts.length)} ${piece.parts.length === 1 ? 'part' : 'parts'}, and each one fits your ${keys} keys, sometimes with an octave shift that Keyline makes for you. You play one part at a time, and the others are drawn faintly behind it so you can see where your part sits.`}{' '}
        Choose the parts you want to learn and which hand plays each. “Both” splits a piano part at middle C
        into a left-hand pass and a right-hand pass.
      </p>

      <div className="flex flex-col">
        {piece.parts.map((part) => {
          const on = chosenIds.has(part.id)
          const fit = fitText(part, handOf(part.id), range)
          return (
            <div
              key={part.id}
              data-part={part.name}
              className="grid grid-cols-[24px_minmax(0,1fr)_auto_auto_auto] items-center gap-3.5 border-b border-line-soft py-3"
            >
              <input
                type="checkbox"
                checked={on}
                onChange={() => toggle(part.id)}
                aria-label={`Practise ${part.name}`}
                className="size-4 accent-brass"
              />
              <span className="min-w-0">
                <span className="block font-semibold">{part.name}</span>
                <span className="text-body-sm text-ink-muted">{part.detail}</span>
              </span>
              <span className="font-mono text-[12px] text-ink-muted">
                {name(part.low)} – {name(part.high)}
              </span>
              <SegmentedControl<Hand>
                label={`Hand for ${part.name}`}
                value={handOf(part.id)}
                onChange={(h) => setHand(part.id, h)}
                options={[
                  { value: 'left', label: 'Left' },
                  { value: 'right', label: 'Right' },
                  { value: 'split', label: 'Both' },
                ]}
              />
              <Badge tone={on ? (fit.easy ? 'success' : 'warning') : 'neutral'}>
                {on ? fit.text : 'Left out'}
              </Badge>
            </div>
          )
        })}
      </div>

      <div className="flex flex-col gap-2">
        <FieldLabel>Practice sections</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {piece.sections.map((s) => (
            <span
              key={s.start}
              className="flex min-w-40 flex-col gap-0.5 rounded-sm border border-line bg-stage-200 px-3.5 py-2.5"
            >
              <span className="font-semibold">{s.name.split(',')[0]}</span>
              <span className="text-[12px] text-ink-muted">
                {s.name.includes(',') ? s.name.split(', ').slice(1).join(', ') : `${s.end - s.start} bars`}
              </span>
            </span>
          ))}
        </div>
        <span className="text-body-sm text-ink-muted">
          {piece.sections.length > 1
            ? `The music is split every ${length} bars, so each section is short enough to learn in one sitting. Where a section repeats an earlier one note for note, it says so, and you will find you already know it.`
            : 'The music is short enough to learn as one section.'}
        </span>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={onDiscard}>
          Discard
        </Button>
        <Button disabled={!piece.chosen.length} onClick={() => void onSave(false)}>
          Save to my music
        </Button>
        <Button variant="primary" size="lg" disabled={!first} onClick={() => void onSave(true)}>
          {first ? `Start with ${first.title}` : 'Choose a part first'}
        </Button>
      </div>
    </section>
  )
}

function Library({
  pieces,
  onPlay,
}: {
  pieces: PieceSummary[]
  onPlay: (piece: Piece, id: string, section?: number) => void
}) {
  const [open, setOpen] = useState<{ id: string; piece: MidiPiece }>()
  const [confirm, setConfirm] = useState<string>()

  const practise = async (summary: PieceSummary) => {
    const data = (await useProgress.getState().loadPiece(summary.id)) as unknown as Piece | null
    if (!data) return
    if (data.kind === 'midi' && data.sections.length > 1) setOpen({ id: summary.id, piece: data })
    else onPlay(data, summary.id, 0)
  }

  return (
    <section className="flex flex-col gap-2.5" aria-label="Your library">
      <h2 className="m-0 text-heading font-semibold">Your library</h2>
      {pieces.length === 0 && (
        <p className="m-0 flex items-center gap-3 text-ink-muted">
          <IdleNotes />
          Nothing here yet. Import a MIDI file or type a progression above, and it will wait here for you to
          come back to.
        </p>
      )}
      {pieces.map((p) => {
        const pct = Math.round(pieceProgress(p.best, p.units) * 100)
        return (
          <div
            key={p.id}
            data-piece={p.name}
            className="flex flex-col gap-3 rounded-md border border-line bg-stage-100 px-4 py-3.5"
          >
            <div className="flex flex-wrap items-center gap-3.5">
              <Icon name={p.source === 'midi' ? 'upload' : 'note'} size={18} className="text-ink-muted" />
              <span className="min-w-[200px] flex-1">
                <span className="block font-semibold">{p.name}</span>
                <span className="text-body-sm text-ink-muted">{p.meta}</span>
              </span>
              <ProgressBar
                value={pct}
                tone="sky"
                className="w-[140px]"
                label={p.units > 1 ? 'Sections learned' : 'Learned'}
                showValue
                valueText={`${pct}%`}
              />
              {confirm === p.id ? (
                <>
                  <span className="text-body-sm text-ink-muted">Remove it from your library?</span>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => void useProgress.getState().deletePiece(p.id)}
                  >
                    Remove
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirm(undefined)}>
                    Keep it
                  </Button>
                </>
              ) : (
                <>
                  <Button size="sm" onClick={() => void practise(p)}>
                    Practise
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirm(p.id)}>
                    Remove
                  </Button>
                </>
              )}
            </div>
            {open?.id === p.id && (
              <div className="flex flex-col gap-2 border-t border-line-soft pt-3">
                <span className="text-body-sm text-ink-muted">
                  Which section would you like to work on? Learn them one at a time; once each is clean at 90%
                  or more, it counts as learned.
                </span>
                <div className="flex flex-wrap gap-2">
                  {open.piece.sections.map((s, i) => {
                    const best = p.best[`s${i}`]
                    return (
                      <button
                        key={s.start}
                        type="button"
                        data-section={i}
                        onClick={() => onPlay(open.piece, p.id, i)}
                        className="flex min-w-40 flex-col gap-0.5 rounded-sm border border-line bg-stage-200 px-3.5 py-2.5 text-left hover:border-brass/60"
                      >
                        <span className="flex items-center gap-1.5 font-semibold">
                          {best !== undefined && best >= 0.9 && (
                            <Icon name="check" size={14} className="text-success" />
                          )}
                          {s.name.split(',')[0]}
                        </span>
                        <span className="font-mono text-[12px] text-ink-muted">
                          {best === undefined ? 'Not played yet' : `Best ${Math.round(best * 100)}%`}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}
