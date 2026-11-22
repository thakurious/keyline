import { Link } from '@tanstack/react-router'
import { Fragment, type ReactNode } from 'react'
import { chapterHead } from '@/content/theory'
import { lookupTerm } from '@/content/theory/terms'
import { TheoryTerm } from './TheoryTerm'

/** "Crash Course 8 · Reading chord symbols", or "Deep Theory III.5 · Suspended Chords". */
export function chapterLabel(id: string): string | undefined {
  const head = chapterHead(id)
  if (!head) return undefined
  return head.course === 'crash'
    ? `Crash Course ${head.label.replace('Chapter ', '')} · ${head.title}`
    : `Deep Theory ${head.label} · ${head.title}`
}

/**
 * A chord symbol, numeral or term that explains itself on hover or focus. Anything the glossary can't explain is shown
 * as plain text, so this is safe to wrap around any label.
 */
export function Term({
  text,
  variant,
  children,
}: {
  text: string
  variant?: 'inline' | 'subtle'
  children?: ReactNode
}) {
  const info = lookupTerm(text)
  if (!info) return <>{children ?? text}</>
  const teaching = info.chapter ?? info.deep
  return (
    <TheoryTerm
      term={info.term}
      reads={info.reads}
      variant={variant}
      definition={<Prose text={info.text[0] ?? ''} plain />}
      keys={info.keys}
      low={info.low}
      high={info.high}
      chapter={
        teaching ? (
          <Link to="/theory/$chapterId" params={{ chapterId: teaching }} className="text-sky">
            {chapterLabel(teaching)}
          </Link>
        ) : undefined
      }
    >
      {children ?? text}
    </TheoryTerm>
  )
}

const TOKEN = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\(ch:[^)]+\))/g

/**
 * Renders the chapters' inline Markdown: **bold**, *italic*, `code` (a term, which explains itself) and chapter links.
 * `plain` turns terms into plain text, for text already inside a pop-up. Chord symbols and numerals are Hanken with
 * tabular figures (decisions.md 12).
 */
export function Prose({ text, plain = false }: { text: string; plain?: boolean }) {
  const parts = text.split(TOKEN)
  return (
    <>
      {parts.map((part, i) => {
        const key = `${i}-${part.slice(0, 12)}`
        if (part.startsWith('**') && part.endsWith('**'))
          return (
            <strong key={key} className="font-semibold text-ink">
              <Prose text={part.slice(2, -2)} plain={plain} />
            </strong>
          )
        if (part.startsWith('`') && part.endsWith('`')) {
          const inner = part.slice(1, -1)
          return plain ? (
            <code key={key} className="font-sans font-semibold text-ink tabular-nums">
              {inner}
            </code>
          ) : (
            <Term key={key} text={inner}>
              <code className="font-sans tabular-nums">{inner}</code>
            </Term>
          )
        }
        const link = /^\[([^\]]+)\]\(ch:([^)]+)\)$/.exec(part)
        if (link)
          return (
            <Link
              key={key}
              to="/theory/$chapterId"
              params={{ chapterId: link[2] ?? '' }}
              className="text-sky underline decoration-sky/40 underline-offset-2 hover:decoration-sky"
            >
              {link[1]}
            </Link>
          )
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2)
          return <em key={key}>{part.slice(1, -1)}</em>
        return <Fragment key={key}>{part}</Fragment>
      })}
    </>
  )
}
