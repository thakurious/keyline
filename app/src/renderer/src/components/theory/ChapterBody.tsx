import type { Block } from '@/content/theory/types'
import { cn } from '@/lib/cn'
import { Callout } from './Callout'
import { LiveFigure } from './LiveFigure'
import { Prose } from './Term'

/**
 * A chapter's text, figures and callouts. At the top level it is set in the reading column's Prose style (`.kl-prose`:
 * 16/27 at about 68 characters, with real list markers), so no block sets its own size (audit S46). Inside a callout
 * (`nested`) the blocks take the callout's own size.
 */
export function ChapterBody({ blocks, nested = false }: { blocks: Block[]; nested?: boolean }) {
  const body = blocks.map((b, i) => {
    // Blocks are static content and never reorder, so their position is a stable key.
    const key = i
    switch (b.type) {
      case 'h2':
        return (
          <h2 key={key} id={b.id} className={cn('scroll-mt-6', nested && 'm-0 text-heading font-semibold')}>
            <Prose text={b.text} />
          </h2>
        )
      case 'h3':
        return (
          <h3 key={key} id={b.id} className={cn('scroll-mt-6', nested && 'm-0 text-heading font-semibold')}>
            <Prose text={b.text} />
          </h3>
        )
      case 'p':
        return (
          <p key={key} className={cn(nested && 'm-0')}>
            <Prose text={b.text} />
          </p>
        )
      case 'quote':
        return (
          <blockquote
            key={key}
            className={cn(
              'border-l-2 border-line-control pl-4 font-display text-ink-muted italic whitespace-pre-line',
              nested && 'm-0',
            )}
          >
            <Prose text={b.text} />
          </blockquote>
        )
      case 'list': {
        const List = b.ordered ? 'ol' : 'ul'
        return (
          <List
            key={key}
            className={cn(
              nested && cn('m-0 flex flex-col gap-1.5 pl-5', b.ordered ? 'list-decimal' : 'list-disc'),
            )}
          >
            {b.items.map((item, j) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static list items
              <li key={j}>
                <Prose text={item} />
              </li>
            ))}
          </List>
        )
      }
      case 'table':
        return (
          <div key={key} className="overflow-x-auto rounded-md border border-line">
            <table className="w-full border-collapse text-body tabular-nums">
              <thead>
                <tr>
                  {b.head.map((h, j) => (
                    <th
                      // biome-ignore lint/suspicious/noArrayIndexKey: static table cells
                      key={j}
                      className="border-b border-line bg-stage-100 px-3 py-2 text-left text-body-sm font-semibold text-ink-muted"
                    >
                      <Prose text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((row, j) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static table rows
                  <tr key={j} className="border-b border-line-soft last:border-0">
                    {row.map((cell, k) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: static table cells
                      <td key={k} className="px-3 py-2 align-top">
                        <Prose text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      case 'callout':
        return (
          <Callout key={key} kind={b.kind} title={b.title}>
            <div className="flex flex-col gap-3">
              <ChapterBody blocks={b.blocks} nested />
            </div>
          </Callout>
        )
      case 'figure':
        return <LiveFigure key={key} figure={b.figure} title={b.title} caption={b.caption} />
      default:
        return null
    }
  })
  return nested ? body : <div className="kl-prose">{body}</div>
}
