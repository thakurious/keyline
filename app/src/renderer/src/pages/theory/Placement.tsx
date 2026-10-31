import { Link, useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { Question } from '@/components/theory/Question'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/Progress'
import { CRASH } from '@/content/theory'
import type { Question as QuestionData } from '@/content/theory/types'
import { cn } from '@/lib/cn'
import { useProgress } from '@/stores/progress'

const SECTIONS: { name: string; chapters: number[] }[] = [
  { name: 'The keyboard and note names', chapters: [1, 2] },
  { name: 'Intervals', chapters: [3] },
  { name: 'Scales', chapters: [4, 5] },
  { name: 'Keys and the circle of fifths', chapters: [6] },
  { name: 'Chords and chord symbols', chapters: [7, 8] },
  { name: 'Roman numerals and function', chapters: [9, 10, 11] },
  { name: 'Rhythm', chapters: [12] },
]

/** Two questions from each chapter: one to play where there is one, and one to choose. */
function pickQuestions(): { chapter: number; question: QuestionData }[] {
  return CRASH.flatMap((c, i) => {
    const play = c.questions.filter((q) => q.kind === 'play')
    const choice = c.questions.filter((q) => q.kind === 'choice')
    const two = [play[0] ?? choice[1], choice[0]].filter((q): q is QuestionData => Boolean(q))
    return two.map((question) => ({ chapter: i + 1, question }))
  })
}

function chapterList(ns: number[]): string {
  if (!ns.length) return ''
  return ns.length === 1 ? `chapter ${ns[0]}` : `chapters ${ns.slice(0, -1).join(', ')} and ${ns.at(-1)}`
}

/**
 * The Crash Course placement test: a chapter is passed when both of its questions are answered correctly first time.
 * "I'm not sure" is always fine; it simply leaves that chapter to be read.
 */
export function Placement() {
  const navigate = useNavigate()
  const recordPlacement = useProgress((s) => s.recordPlacement)
  const questions = useMemo(pickQuestions, [])
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const [finished, setFinished] = useState<number[]>()
  const current = questions[index]
  const answered = results[index] !== undefined

  const passedChapters = (all: boolean[]) =>
    CRASH.map((_, i) => i + 1).filter((n) => {
      const mine = questions
        .map((q, j) => (q.chapter === n ? all[j] : undefined))
        .filter((r) => r !== undefined)
      return (
        mine.length > 0 &&
        mine.length === questions.filter((q) => q.chapter === n).length &&
        mine.every(Boolean)
      )
    })

  const sectionState = (s: (typeof SECTIONS)[number]) => {
    const qs = questions.map((q, j) => ({ ...q, j })).filter((q) => s.chapters.includes(q.chapter))
    const first = qs[0]?.j ?? 0
    const last = qs.at(-1)?.j ?? 0
    if (index < first && !finished) return 'Next'
    if (index <= last && !finished) return 'Now'
    const passed = passedChapters(results)
    return s.chapters.every((n) => passed.includes(n)) ? 'Passed' : 'Learn it'
  }

  const advance = async () => {
    if (index < questions.length - 1) {
      setIndex(index + 1)
      return
    }
    const passed = passedChapters(results)
    await recordPlacement(passed)
    setFinished(passed)
  }

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-10 pt-2 pb-12">
      <header className="flex flex-wrap items-center gap-4">
        <Link
          to="/theory"
          className="inline-flex items-center gap-1 text-body-sm text-ink-muted hover:text-ink"
        >
          <Icon name="chevronLeft" size={14} /> Leave
        </Link>
        <div className="flex flex-1 flex-col">
          <span className="font-mono text-[12px] text-ink-muted">Crash Course</span>
          <h1 className="m-0 font-display text-[32px]/10 font-medium">Placement test</h1>
        </div>
        <ProgressBar
          className="w-[220px]"
          value={finished ? questions.length : index}
          max={questions.length}
          showValue
          valueText={`${Math.min(index + 1, questions.length)} / ${questions.length}`}
          label="Question"
          tone="sky"
        />
      </header>

      <div className="flex flex-wrap items-start gap-8">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-4">
          {finished ? (
            <div className="flex flex-col gap-4 rounded-lg border border-line bg-stage-100 p-7">
              <h2 className="m-0 font-display text-display-sm font-medium">
                {finished.length === 12
                  ? 'You know the whole Crash Course'
                  : finished.length
                    ? 'Well done'
                    : 'Start from the beginning'}
              </h2>
              <p className="m-0 text-[16px]/[26px]">
                {finished.length === 12
                  ? 'Every chapter is marked as passed, and every mission that needed one of them is open. You can still read any chapter whenever you like.'
                  : finished.length
                    ? `You clearly know ${chapterList(finished)}, so ${finished.length === 1 ? 'it is' : 'they are'} marked as passed, along with the missions that needed ${finished.length === 1 ? 'it' : 'them'}. The rest are waiting for you in the Crash Course. They are short, and you will probably find you know more of them than the test showed.`
                    : 'That’s completely fine: it means the Crash Course was written for you. Start with chapter 1. Each chapter takes ten minutes or less.'}
              </p>
              <div>
                <Button variant="primary" onClick={() => void navigate({ to: '/theory' })}>
                  Back to Theory
                </Button>
              </div>
            </div>
          ) : (
            current && (
              <>
                {index === 0 && (
                  <div className="flex flex-col gap-1 rounded-md border border-line bg-stage-100 px-5 py-4">
                    <span className="font-semibold">A note before you go on</span>
                    <span className="text-[15px]/6 text-ink-muted">
                      Please don’t guess. If you aren’t sure of an answer, press “I’m not sure”. It costs you
                      nothing, and we would much rather teach you something you half know than let you skip
                      past it and get stuck later. There’s no time limit.
                    </span>
                  </div>
                )}
                <Question
                  key={index}
                  question={current.question}
                  eyebrow={`Chapter ${current.chapter}`}
                  count={`${index + 1} of ${questions.length}`}
                  allowUnsure
                  onAnswer={(correct) =>
                    setResults((r) => {
                      if (r[index] !== undefined) return r
                      const next = [...r]
                      next[index] = correct
                      return next
                    })
                  }
                />
                <div className="flex justify-end">
                  <Button variant="primary" disabled={!answered} onClick={() => void advance()}>
                    {index === questions.length - 1 ? 'Finish' : 'Next question'}
                  </Button>
                </div>
              </>
            )
          )}
        </div>

        <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-1 rounded-md border border-line bg-stage-100 p-5">
          <span className="mb-2 text-label font-semibold text-ink-muted uppercase">Sections</span>
          {SECTIONS.map((s) => {
            const state = sectionState(s)
            return (
              <div key={s.name} className="flex items-center gap-3 py-1.5">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={cn('text-[14px] font-semibold', state === 'Next' && 'text-ink-muted')}>
                    {s.name}
                  </span>
                  <span className="font-mono text-[11px] text-ink-faint">
                    Ch. {s.chapters.length > 1 ? `${s.chapters[0]}–${s.chapters.at(-1)}` : s.chapters[0]}
                  </span>
                </span>
                <span
                  className={cn(
                    'text-[12px] font-semibold',
                    state === 'Passed' && 'text-success',
                    state === 'Now' && 'text-sky',
                    state === 'Learn it' && 'text-brass',
                    state === 'Next' && 'text-ink-faint',
                  )}
                >
                  {state}
                </span>
              </div>
            )
          })}
        </aside>
      </div>
    </div>
  )
}
