import { useEffect, useRef, useState } from 'react'
import { Keyboard, type KeyState } from '@/components/music/Keyboard'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Eyebrow } from '@/components/ui/Panel'
import type { Question as QuestionData } from '@/content/theory/types'
import { mod12, parseNote, pc } from '@/engine/theory/note'
import { cn } from '@/lib/cn'
import { pressVirtual } from '@/midi/service'
import { useDevice } from '@/stores/device'
import { useSettings } from '@/stores/settings'
import { QuizCard } from './reading'
import { Prose } from './Term'

const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']

export interface QuestionProps {
  question: QuestionData
  eyebrow?: string
  count?: string
  /** Called once, with whether the first answer was right. `unsure` when the player said they didn't know. */
  onAnswer: (correct: boolean) => void
  /** Offers "I'm not sure", for the placement test. */
  allowUnsure?: boolean
  /**
   * Keyboard questions only: whether this one is listening. When a chapter has several, only the first unanswered one
   * listens, so playing one answer can't count for another.
   */
  listening?: boolean
}

/**
 * Judges a played answer: once every key has been let go, the notes that were held together are compared with the
 * answer, as pitch classes (and the lowest note, when the question is about the bass).
 */
function usePlayedAnswer(active: boolean, onChord: (midis: number[]) => void) {
  const held = useDevice((s) => s.held)
  const gesture = useRef<Set<number>>(new Set())
  const callback = useRef(onChord)
  callback.current = onChord
  useEffect(() => {
    if (!active) return
    if (held.length) {
      for (const n of held) gesture.current.add(n)
    } else if (gesture.current.size) {
      const notes = [...gesture.current].sort((a, b) => a - b)
      gesture.current = new Set()
      callback.current(notes)
    }
  }, [held, active])
  return held
}

function PlayQuestion({
  question,
  eyebrow,
  count,
  onAnswer,
  allowUnsure,
  listening = true,
}: QuestionProps & { question: Extract<QuestionData, { kind: 'play' }> }) {
  const calibration = useSettings((s) => s.calibration)
  const connected = useDevice((s) => s.connected)
  const [result, setResult] = useState<{ correct: boolean; notes: number[] }>()
  const [first, setFirst] = useState<boolean>()
  // Without a MIDI keyboard the answer is chosen on the on-screen keys, then checked (audit S34).
  const [picked, setPicked] = useState<number[]>([])
  const want = new Set(question.notes.map((n) => pc(parseNote(n))))

  const judge = (notes: number[]) => {
    const classes = new Set(notes.map(mod12))
    const bassOk = !question.bass || mod12(notes[0] ?? 0) === pc(parseNote(question.bass))
    const correct = classes.size === want.size && [...want].every((p) => classes.has(p)) && bassOk
    setResult({ correct, notes })
    setFirst(correct)
    onAnswer(correct)
  }

  // One answer, like a multiple-choice question: the first chord played is the one that counts.
  const active = listening && first === undefined
  const onScreen = active && !connected
  const held = usePlayedAnswer(active && connected, judge)

  const low = calibration?.low ?? 48
  const high = calibration?.high ?? 72
  const keys: Partial<Record<number, KeyState>> = {}
  if (active) for (const n of onScreen ? picked : held) keys[n] = { status: 'held', role: 'melody' }
  if (result && !held.length) {
    for (const n of result.notes)
      keys[n] = { status: want.has(mod12(n)) ? 'correct' : 'wrong', role: 'melody' }
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-line bg-stage-100 p-6">
      <div className="flex items-baseline justify-between">
        <Eyebrow>{eyebrow ?? 'Check'}</Eyebrow>
        {count && <span className="text-caption text-ink-muted tabular-nums">{count}</span>}
      </div>
      <div className="text-heading-lg font-semibold text-balance text-ink">
        <Prose text={question.prompt} />
      </div>
      <div
        role="status"
        className={cn(
          'flex items-center gap-3 rounded-sm border border-dashed px-4 py-3.5 font-semibold',
          result?.correct ? 'border-success/60 text-success' : 'border-sky/60 text-sky',
        )}
      >
        <Icon name={result?.correct ? 'check' : 'piano'} size={18} />
        {result?.correct
          ? 'That’s it.'
          : result
            ? `You played ${[...new Set(result.notes.map((n) => NAMES[mod12(n)]))].join(', ')}.`
            : first === false
              ? 'Skipped.'
              : onScreen
                ? 'No keyboard connected: choose the keys on screen, then check.'
                : active
                  ? 'Play your answer on the keyboard, then let go of the keys.'
                  : 'This one starts listening once you’ve answered the keyboard question above it.'}
      </div>
      <Keyboard
        low={low}
        high={high}
        keys={keys}
        labels="active"
        height={84}
        className="overflow-hidden rounded-sm"
        ariaLabel={onScreen ? 'Choose the keys of your answer' : undefined}
        onKey={
          onScreen
            ? (midi, down) => {
                // Heard as it is chosen; a second press takes it back out.
                pressVirtual(midi, down)
                if (down) setPicked((p) => (p.includes(midi) ? p.filter((n) => n !== midi) : [...p, midi]))
              }
            : undefined
        }
      />
      {onScreen && (
        <div className="flex flex-wrap items-center gap-3">
          <Button disabled={!picked.length} onClick={() => judge([...picked].sort((a, b) => a - b))}>
            Check my answer
          </Button>
          {picked.length > 0 && (
            <Button variant="ghost" onClick={() => setPicked([])}>
              Clear
            </Button>
          )}
        </div>
      )}
      {allowUnsure && first === undefined && (
        <div>
          <Button
            variant="ghost"
            onClick={() => {
              setFirst(false)
              onAnswer(false)
            }}
          >
            I’m not sure
          </Button>
        </div>
      )}
      {first !== undefined && (
        <div className="kl-rise border-t border-line-soft pt-3 text-body text-ink-muted">
          <Prose text={question.explain} />
        </div>
      )}
    </div>
  )
}

/** One check question, answered by choosing or by playing. */
export function Question(props: QuestionProps) {
  const { question, eyebrow, count, onAnswer, allowUnsure } = props
  // Hooks must run in the same order every time, so the choice state lives here even for keyboard questions.
  const [answered, setAnswered] = useState(false)
  if (question.kind === 'play') return <PlayQuestion {...props} question={question} />
  return (
    <div className="flex flex-col gap-2">
      <QuizCard
        question={question.prompt}
        options={question.options}
        answer={question.answer}
        explanation={question.explain}
        eyebrow={eyebrow}
        count={count}
        onAnswer={(_i, correct) => {
          setAnswered(true)
          onAnswer(correct)
        }}
      />
      {allowUnsure && !answered && (
        <div>
          <Button
            variant="ghost"
            onClick={() => {
              setAnswered(true)
              onAnswer(false)
            }}
          >
            I’m not sure
          </Button>
        </div>
      )}
    </div>
  )
}
