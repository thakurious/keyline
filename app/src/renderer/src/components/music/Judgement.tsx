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

/** The words a grade is read out as, for a screen's LiveRegion: "Good, +14 ms". */
export function judgementText(grade: Grade, detail?: string, word?: string): string {
  return [word ?? WORD[grade], detail].filter(Boolean).join(', ')
}

/**
 * Feedback on the last note or chord. Every grade has a word, so colour is never the only signal. It is only seen: it
 * remounts for every grade, and a live region inserted with its text is often skipped, so the screen reads grades out
 * through one LiveRegion that stays put (`judgementText` gives the words).
 */
export function Judgement({ grade, detail, word, className }: JudgementProps) {
  return (
    <div aria-hidden className={cn('kl-rise inline-flex flex-col items-end gap-0.5', className)}>
      <span
        className={cn(
          'font-display text-display-md font-semibold italic [text-shadow:0_0_22px_color-mix(in_oklab,var(--glow)_55%,transparent)]',
          TONE[grade],
        )}
      >
        {word ?? WORD[grade]}
      </span>
      {detail && <span className="font-mono text-caption font-medium text-ink-muted">{detail}</span>}
    </div>
  )
}
