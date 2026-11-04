import { ACHIEVEMENTS } from '@shared/achievements'
import type { TheoryOutcome } from '@shared/progress'
import { Link, useNavigate } from '@tanstack/react-router'
import { Fragment, useEffect, useRef, useState } from 'react'
import { ChapterBody } from '@/components/theory/ChapterBody'
import { Question } from '@/components/theory/Question'
import { ChapterOutline, ChapterPager } from '@/components/theory/reading'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { chapterHead, crashNumber, DEEP, loadChapter, missionsUnlockedBy, neighbours } from '@/content/theory'
import type { Chapter } from '@/content/theory/types'
import { useProgress } from '@/stores/progress'

/** Share of check questions to answer correctly to pass a Crash Course chapter. */
const PASS = 0.75

function chapterRef(id: string): string {
  const head = chapterHead(id)
  if (!head) return id
  return head.course === 'crash' ? `${head.title} (${head.label.toLowerCase()})` : head.title
}

function BuildsOn({ ids }: { ids: string[] }) {
  if (!ids.length) return null
  return (
    <p className="m-0 text-[15px]/6 text-ink-muted">
      This chapter builds on{' '}
      {ids.map((id, i) => (
        <Fragment key={id}>
          {i > 0 && (i === ids.length - 1 ? ' and ' : ', ')}
          <Link to="/theory/$chapterId" params={{ chapterId: id }} className="text-sky">
            {chapterRef(id)}
          </Link>
        </Fragment>
      ))}
      . If {ids.length > 1 ? 'any of those still feel' : 'that still feels'} shaky, read{' '}
      {ids.length > 1 ? 'them' : 'it'} again first.
    </p>
  )
}

function Check({ chapter, onDone }: { chapter: Chapter; onDone: (score: number) => void }) {
  const [round, setRound] = useState(0)
  const [answers, setAnswers] = useState<Record<number, boolean>>({})
  const total = chapter.questions.length
  const done = Object.keys(answers).length === total
  const right = Object.values(answers).filter(Boolean).length
  const reported = useRef(false)
  const firstPendingPlay = chapter.questions.findIndex((q, i) => q.kind === 'play' && !(i in answers))

  useEffect(() => {
    if (done && !reported.current) {
      reported.current = true
      onDone(right / total)
    }
  }, [done, right, total, onDone])

  return (
    <section id="check" className="flex scroll-mt-6 flex-col gap-4">
      <h2 className="m-0 mt-4 font-display text-display-sm font-medium">Check your understanding</h2>
      <p className="m-0 text-[17px]/[28px]">
        {total} short questions.{' '}
        {chapter.questions.some((q) => q.kind === 'play')
          ? 'Some of them ask you to answer on the keyboard. '
          : ''}
        Take your time; nothing here is timed.
      </p>
      {chapter.questions.map((q, i) => (
        <Question
          listening={i === firstPendingPlay}
          // A new round remounts every question so they can be answered again.
          key={`${round}-${q.prompt}`}
          question={q}
          count={`${i + 1} of ${total}`}
          onAnswer={(correct) => setAnswers((a) => (i in a ? a : { ...a, [i]: correct }))}
        />
      ))}
      {done && right / total < PASS && (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            icon="restart"
            onClick={() => {
              reported.current = false
              setAnswers({})
              setRound(round + 1)
            }}
          >
            Try the questions again
          </Button>
        </div>
      )}
    </section>
  )
}

function Reward({ outcome, text }: { outcome?: TheoryOutcome; text: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-md border border-[color-mix(in_oklab,var(--color-brass)_35%,var(--color-line))] bg-stage-100 px-5 py-4">
      <Icon name="check" size={18} className="text-brass" />
      <span className="flex-1 text-[15px]/6">{text}</span>
      {outcome && outcome.xpGained > 0 && (
        <span className="font-mono text-[15px] text-brass">+{outcome.xpGained} XP</span>
      )}
      {outcome?.achievements.map((a) => (
        <Badge key={a} tone="brass" icon="trophy">
          {ACHIEVEMENTS.find((x) => x.id === a)?.title ?? a}
        </Badge>
      ))}
    </div>
  )
}

/** The reading view for one chapter: text, live figures, check questions, and the way to the next one. */
/** A thin line along the top of the page that fills as the chapter is read. */
function ReadingBar() {
  const [fraction, setFraction] = useState(0)
  useEffect(() => {
    const main = document.querySelector('main')
    if (!main) return
    const update = () => {
      const room = main.scrollHeight - main.clientHeight
      setFraction(room > 0 ? Math.min(1, main.scrollTop / room) : 0)
    }
    update()
    main.addEventListener('scroll', update, { passive: true })
    return () => main.removeEventListener('scroll', update)
  }, [])
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed top-0 right-0 left-[232px] z-30 h-[2px] bg-transparent"
    >
      <div
        className="h-full origin-left bg-brass transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${fraction})` }}
      />
    </div>
  )
}

export function ChapterPage({ chapterId }: { chapterId: string }) {
  const navigate = useNavigate()
  const [chapter, setChapter] = useState<Chapter | null | undefined>()
  const [outcome, setOutcome] = useState<TheoryOutcome>()
  const [score, setScore] = useState<number>()
  const progress = useProgress((s) => s.snapshot.theory[chapterId])
  const recordTheory = useProgress((s) => s.recordTheory)
  const top = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let live = true
    setChapter(undefined)
    setOutcome(undefined)
    setScore(undefined)
    void loadChapter(chapterId).then((c) => {
      if (live) setChapter(c ?? null)
    })
    top.current?.scrollIntoView()
    return () => {
      live = false
    }
  }, [chapterId])

  if (chapter === undefined) return <div ref={top} />
  if (chapter === null) {
    return (
      <div className="mx-auto max-w-[720px] px-10 pt-10">
        <p className="text-ink-muted">That chapter doesn’t exist.</p>
        <Link to="/theory">Back to Theory</Link>
      </div>
    )
  }

  const crash = chapter.course === 'crash'
  const part = DEEP.find((p) => p.n === chapter.part)
  const { prev, next } = neighbours(chapter.id)
  const n = crashNumber(chapter.id)
  const opens = n === undefined ? [] : missionsUnlockedBy(n)
  const sections = [
    ...chapter.blocks.flatMap((b) =>
      b.type === 'h2' ? [{ id: b.id, label: b.text.replace(/[*`]/g, '') }] : [],
    ),
    ...(chapter.questions.length ? [{ id: 'check', label: 'Check your understanding' }] : []),
  ]

  const finish = async (s: number) => {
    setScore(s)
    setOutcome(await recordTheory(chapter.id, s >= PASS ? 'passed' : 'read', s))
  }

  return (
    <div ref={top} className="mx-auto flex max-w-[1180px] gap-10 px-10 pt-2 pb-16">
      <ReadingBar />
      <article className="flex min-w-0 max-w-[720px] flex-1 flex-col gap-5">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-body-sm text-ink-muted"
        >
          <Link to="/theory" className="text-ink-muted hover:text-ink">
            Theory
          </Link>
          <Icon name="chevronRight" size={12} />
          {crash ? (
            <span>Crash Course</span>
          ) : (
            <Link
              to="/theory/deep/$part"
              params={{ part: chapter.part ?? 'I' }}
              className="text-ink-muted hover:text-ink"
            >
              Deep Theory · {part?.title}
            </Link>
          )}
          <Icon name="chevronRight" size={12} />
          <span>{chapter.label}</span>
        </nav>

        <div className="flex flex-col gap-2">
          <span className="font-mono text-[12px] text-ink-muted">
            {chapter.minutes} min read
            {chapter.questions.length ? ` · ${chapter.questions.length} questions` : ''}
            {progress ? ` · ${progress.state === 'passed' ? 'passed' : 'read'}` : ''}
          </span>
          <h1 className="m-0 font-display text-[40px]/[46px] font-medium tracking-[-0.01em]">
            {chapter.title}
          </h1>
        </div>
        <BuildsOn ids={chapter.buildsOn} />
        {chapter.course === 'deep' && (
          <div>
            <Link
              to="/theory/graph"
              search={{ focus: chapter.id }}
              className="text-body-sm text-sky hover:underline"
            >
              Show this chapter on the map of ideas
            </Link>
          </div>
        )}

        <ChapterBody blocks={chapter.blocks} />

        {chapter.later.length > 0 && (
          <p className="m-0 border-t border-line-soft pt-4 text-[14px]/[22px] text-ink-muted">
            This chapter mentions a few things that come later:{' '}
            {chapter.later.slice(0, 6).map((id, i) => (
              <Fragment key={id}>
                {i > 0 && ', '}
                <Link to="/theory/$chapterId" params={{ chapterId: id }} className="text-sky">
                  {chapterHead(id)?.title ?? id}
                </Link>
              </Fragment>
            ))}
            {chapter.later.length > 6 ? ' and more' : ''}. You don’t need them yet.
          </p>
        )}

        {chapter.questions.length > 0 && <Check chapter={chapter} onDone={(s) => void finish(s)} />}

        {score !== undefined &&
          (score >= PASS ? (
            <Reward
              outcome={outcome}
              text={`Chapter passed: ${Math.round(score * chapter.questions.length)} of ${chapter.questions.length} right.${
                opens.length ? ` Missions ${opens.join(', ')} are open to you now.` : ''
              }`}
            />
          ) : (
            <Reward
              outcome={outcome}
              text={`You got ${Math.round(score * chapter.questions.length)} of ${chapter.questions.length}. That counts as read${
                opens.length ? ', so its missions are open' : ''
              }, but have another look at the sections above and try the questions again when you’re ready.`}
            />
          ))}

        {!chapter.questions.length &&
          (progress || outcome ? (
            <Reward outcome={outcome} text="You’ve read this chapter." />
          ) : (
            <div className="flex flex-wrap items-center gap-3 border-t border-line-soft pt-5">
              <span className="flex-1 text-ink-muted">
                Finished reading? Mark it, and it will count towards Scholar.
              </span>
              <Button
                variant="primary"
                icon="check"
                onClick={async () => setOutcome(await recordTheory(chapter.id, 'read', null))}
              >
                I’ve read this
              </Button>
            </div>
          ))}

        <ChapterPager
          prev={prev?.title}
          next={next?.title}
          onPrev={() => prev && void navigate({ to: '/theory/$chapterId', params: { chapterId: prev.id } })}
          onNext={() => next && void navigate({ to: '/theory/$chapterId', params: { chapterId: next.id } })}
        />
      </article>

      {sections.length > 1 && (
        <aside className="sticky top-2 hidden h-fit shrink-0 lg:block">
          <ChapterOutline sections={sections} />
        </aside>
      )}
    </div>
  )
}
