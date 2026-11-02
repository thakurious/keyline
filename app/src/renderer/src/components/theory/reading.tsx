import { type ReactNode, useState } from 'react'
import { cn } from '@/lib/cn'
import { Keyboard, type KeyState } from '../music/Keyboard'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Icon, type IconName } from '../ui/Icon'
import { Eyebrow } from '../ui/Panel'
import { ProgressBar } from '../ui/Progress'

// ---------------------------------------------------------------- KeyboardFigure

interface KeyboardFigureProps {
  title?: string
  numeral?: string
  caption?: string
  keys: Partial<Record<number, KeyState>>
  low?: number
  high?: number
  height?: number
  /** Shows that the app is waiting for the player to play the chord. */
  listening?: boolean
  onHear?: () => void
}

/** A live keyboard diagram inside a chapter: it can be heard and played along with. */
export function KeyboardFigure({
  title,
  numeral,
  caption,
  keys,
  low,
  high,
  height = 110,
  listening,
  onHear,
}: KeyboardFigureProps) {
  return (
    <figure className="m-0 overflow-hidden rounded-md border border-line bg-stage-100">
      {(title || numeral) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            {title && <div className="font-display text-display-sm font-medium text-ink">{title}</div>}
            {numeral && (
              <div className="font-mono text-[15px]/[18px] font-semibold text-brass">{numeral}</div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {listening && (
              <Badge tone="sky" icon="piano">
                Play it on your keyboard
              </Badge>
            )}
            <Button size="sm" icon="volume" onClick={onHear}>
              Hear it
            </Button>
          </div>
        </div>
      )}
      <Keyboard low={low} high={high} keys={keys} labels="active" height={height} />
      {caption && (
        <figcaption className="border-t border-line-soft px-4 pt-2.5 pb-3 font-display text-[15px]/[22px] text-ink-muted italic">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

// ---------------------------------------------------------------- ChapterRow

export type ChapterState = 'unread' | 'reading' | 'read' | 'passed' | 'locked'

const CHAPTER_GLYPH: Record<ChapterState, IconName> = {
  unread: 'book',
  reading: 'book',
  read: 'check',
  passed: 'star',
  locked: 'lock',
}

interface ChapterRowProps {
  number: string
  title: string
  summary?: string
  minutes?: number
  quiz?: number
  unlocks?: string
  state?: ChapterState
  progress?: number
  onClick?: () => void
}

export function ChapterRow({
  number,
  title,
  summary,
  minutes,
  quiz,
  unlocks,
  state = 'unread',
  progress,
  onClick,
}: ChapterRowProps) {
  const done = state === 'read' || state === 'passed'
  return (
    <button
      type="button"
      disabled={state === 'locked'}
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-4 rounded-md border border-line p-4 text-left',
        state === 'locked' ? 'cursor-default bg-transparent' : 'bg-stage-100 hover:bg-stage-200',
        state === 'reading' &&
          'border-[color-mix(in_oklab,var(--color-sky)_55%,var(--color-line))] bg-stage-200',
      )}
    >
      <span
        className={cn(
          'w-[52px] shrink-0 text-center font-display text-[28px]/none font-medium',
          done ? 'text-brass' : state === 'reading' ? 'text-sky' : 'text-ink-faint',
        )}
      >
        {number}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <span
          className={cn('text-[15px]/5 font-semibold', state === 'locked' ? 'text-ink-muted' : 'text-ink')}
        >
          {title}
        </span>
        {summary && <span className="font-display text-[15px]/[21px] text-ink-muted italic">{summary}</span>}
        <span className="flex flex-wrap items-center gap-2 text-body-sm text-ink-muted">
          {minutes && (
            <span className="inline-flex items-center gap-1">
              <Icon name="clock" size={12} /> {minutes} min read
            </span>
          )}
          {quiz && <span>{quiz} check questions</span>}
          {unlocks && <Badge tone="brass">Unlocks {unlocks}</Badge>}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-3">
        {state === 'reading' && progress !== undefined && (
          <ProgressBar className="w-[72px]" value={progress} tone="sky" />
        )}
        <span className="sr-only">{state === 'locked' ? 'Locked' : done ? 'Done' : 'Not read yet'}</span>
        <span
          aria-hidden
          className={cn(
            'grid size-8 place-items-center rounded-full',
            state === 'passed' && 'bg-brass text-on-brass',
            state === 'read' && 'text-brass shadow-[inset_0_0_0_1.5px_var(--color-brass)]',
            !done && 'text-ink-muted shadow-[inset_0_0_0_1.5px_var(--color-line-control)]',
          )}
        >
          <Icon name={CHAPTER_GLYPH[state]} size={16} />
        </span>
      </span>
    </button>
  )
}

// ---------------------------------------------------------------- QuizCard

interface QuizCardProps {
  question: string
  options?: string[]
  answer?: number
  explanation?: string
  eyebrow?: string
  count?: string
  /** `play`: answered on the MIDI keyboard. */
  mode?: 'choice' | 'play'
  playPrompt?: string
  onAnswer?: (index: number, correct: boolean) => void
}

export function QuizCard({
  question,
  options = [],
  answer,
  explanation,
  eyebrow = 'Check',
  count,
  mode = 'choice',
  playPrompt,
  onAnswer,
}: QuizCardProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const answered = selected !== null
  const right = selected === answer

  const pick = (i: number) => {
    setSelected(i)
    onAnswer?.(i, i === answer)
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-line bg-stage-100 p-6">
      <div className="flex items-baseline justify-between">
        <Eyebrow className="text-brass">{eyebrow}</Eyebrow>
        {count && <span className="font-mono text-[12px] text-ink-muted">{count}</span>}
      </div>
      <div className="font-display text-[22px]/[30px] font-medium text-balance text-ink">{question}</div>
      {mode === 'play' ? (
        <div className="flex items-center gap-3 rounded-sm border border-dashed border-sky/60 px-4 py-3.5 font-semibold text-sky">
          <Icon name="piano" size={18} />
          {playPrompt ?? 'Play your answer on the keyboard'}
        </div>
      ) : (
        <fieldset className="m-0 grid min-w-0 grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2 border-0 p-0">
          <legend className="sr-only">{question}</legend>
          {options.map((o, i) => {
            const isSel = selected === i
            const isRight = i === answer
            return (
              <button
                key={o}
                type="button"
                aria-pressed={isSel}
                disabled={answered}
                onClick={() => pick(i)}
                className={cn(
                  'flex min-h-12 items-center gap-3 rounded-sm border border-line-control bg-stage-200 py-2 pr-3.5 pl-2 text-left text-[14px]/5 font-medium text-ink',
                  !answered && 'hover:bg-stage-300',
                  answered &&
                    isRight &&
                    'border-success bg-[color-mix(in_oklab,var(--color-success)_12%,var(--color-stage-200))]',
                  answered &&
                    isSel &&
                    !isRight &&
                    'border-danger bg-[color-mix(in_oklab,var(--color-danger)_12%,var(--color-stage-200))]',
                  answered && isSel && !isRight && 'kl-miss',
                  answered && isSel && isRight && 'kl-glow',
                  answered && !isSel && !isRight && 'opacity-55',
                )}
              >
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-[4px] bg-stage-0 font-mono text-[12px] font-semibold text-ink-muted',
                    answered && isRight && 'bg-success text-on-brass',
                    answered && isSel && !isRight && 'bg-danger text-on-brass',
                  )}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{o}</span>
                {answered && isRight && <Icon name="check" size={16} className="kl-pop text-success" />}
              </button>
            )
          })}
        </fieldset>
      )}
      {answered && explanation && (
        <div className="kl-rise border-t border-line-soft pt-3 text-[14px]/[21px] text-ink-muted">
          <strong className={right ? 'text-success' : 'text-danger'}>
            {right ? 'Correct. ' : 'Not quite. '}
          </strong>
          {explanation}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- ChapterOutline + ChapterPager

interface OutlineSection {
  id: string
  label: string
  done?: boolean
}

export function ChapterOutline({
  sections,
  current,
  progress,
}: {
  sections: OutlineSection[]
  current?: number
  progress?: number
}) {
  return (
    <nav aria-label="On this page" className="flex w-[220px] flex-col gap-0.5">
      <Eyebrow className="mb-2">On this page</Eyebrow>
      {sections.map((s, i) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          // The app routes by hash, so in-page links scroll instead of navigating.
          onClick={(e) => {
            e.preventDefault()
            document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }}
          className={cn(
            'block border-l-2 px-3 py-1.5 text-body-sm no-underline hover:text-ink',
            i === current
              ? 'border-sky font-semibold text-ink'
              : s.done
                ? 'border-[color-mix(in_oklab,var(--color-sky)_45%,var(--color-line))] text-ink-muted'
                : 'border-line text-ink-muted',
          )}
        >
          {s.label}
        </a>
      ))}
      {progress !== undefined && (
        <ProgressBar className="mt-4" value={progress} tone="sky" label="Read" showValue />
      )}
    </nav>
  )
}

export function ChapterPager({
  prev,
  next,
  onPrev,
  onNext,
}: {
  prev?: ReactNode
  next?: ReactNode
  onPrev?: () => void
  onNext?: () => void
}) {
  const box =
    'flex flex-col gap-1 rounded-md border border-line bg-stage-100 p-4 text-left hover:bg-stage-200'
  return (
    <div className="grid grid-cols-2 gap-3">
      {prev ? (
        <button type="button" onClick={onPrev} className={box}>
          <Eyebrow>Previous</Eyebrow>
          <span className="font-display text-[19px]/6 font-medium text-ink">{prev}</span>
        </button>
      ) : (
        <span />
      )}
      {next && (
        <button type="button" onClick={onNext} className={cn(box, 'items-end text-right')}>
          <Eyebrow>Next</Eyebrow>
          <span className="font-display text-[19px]/6 font-medium text-ink">{next}</span>
        </button>
      )}
    </div>
  )
}
