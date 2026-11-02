import { cn } from '@/lib/cn'

export type Grade = 'perfect' | 'good' | 'early' | 'late' | 'soft' | 'hard' | 'miss' | 'wrong'

const WORD: Record<Grade, string> = {
  perfect: 'Perfect',
  good: 'Good',
  early: 'Early',
  late: 'Late',
  soft: 'Too soft',
  hard: 'Too hard',
  miss: 'Missed',
  wrong: 'Wrong note',
}

const TONE: Record<Grade, string> = {
  perfect: 'text-brass [--glow:var(--color-brass)]',
  good: 'text-success [--glow:var(--color-success)]',
  early: 'text-warning [--glow:var(--color-warning)]',
  late: 'text-warning [--glow:var(--color-warning)]',
  soft: 'text-warning [--glow:var(--color-warning)]',
  hard: 'text-warning [--glow:var(--color-warning)]',
  miss: 'text-danger [--glow:var(--color-danger)]',
  wrong: 'text-danger [--glow:var(--color-danger)]',
}

interface JudgementProps {
  grade: Grade
  detail?: string
  word?: string
  className?: string
}

/** Feedback on the last note or chord. Every grade has a word, so colour is never the only signal. */
export function Judgement({ grade, detail, word, className }: JudgementProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('kl-rise inline-flex flex-col items-end gap-0.5', className)}
    >
      <span
        className={cn(
          'font-display text-[30px]/[34px] font-semibold italic [text-shadow:0_0_22px_color-mix(in_oklab,var(--glow)_55%,transparent)]',
          TONE[grade],
        )}
      >
        {word ?? WORD[grade]}
      </span>
      {detail && <span className="font-mono text-[12px]/4 font-medium text-ink-muted">{detail}</span>}
    </div>
  )
}
