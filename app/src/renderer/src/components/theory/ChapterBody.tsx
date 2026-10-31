import type { Block } from '@/content/theory/types'
import { Callout } from './Callout'
import { LiveFigure } from './LiveFigure'
import { Prose } from './Term'

/** A chapter's text, figures and callouts, in the reading column. */
export function ChapterBody({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        // Blocks are static content and never reorder, so their position is a stable key.
        const key = i
        switch (b.type) {
          case 'h2':
            return (
              <h2
                key={key}
                id={b.id}
                className="m-0 mt-4 scroll-mt-6 font-display text-display-sm font-medium"
              >
                <Prose text={b.text} />
              </h2>
            )
          case 'h3':
            return (
              <h3 key={key} id={b.id} className="m-0 mt-2 scroll-mt-6 text-heading font-semibold">
                <Prose text={b.text} />
              </h3>
            )
          case 'p':
            return (
              <p key={key} className="m-0 text-[17px]/[28px] text-ink">
                <Prose text={b.text} />
              </p>
            )
          case 'quote':
            return (
              <blockquote
                key={key}
                className="m-0 border-l-2 border-line-control pl-4 font-display text-[17px]/[27px] text-ink-muted italic whitespace-pre-line"
              >
                <Prose text={b.text} />
              </blockquote>
            )
          case 'list': {
            const List = b.ordered ? 'ol' : 'ul'
            return (
              <List key={key} className="m-0 flex flex-col gap-1.5 pl-6 text-[17px]/[27px] text-ink">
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
                <table className="w-full border-collapse text-[15px]/[22px]">
                  <thead>
                    <tr className="bg-stage-100">
                      {b.head.map((h, j) => (
                        <th
                          // biome-ignore lint/suspicious/noArrayIndexKey: static table cells
                          key={j}
                          className="border-b border-line px-3.5 py-2.5 text-left text-label font-semibold text-ink-muted uppercase"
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
                          <td key={k} className="px-3.5 py-2.5 align-top">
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
                  <ChapterBody blocks={b.blocks} />
                </div>
              </Callout>
            )
          case 'figure':
            return <LiveFigure key={key} figure={b.figure} title={b.title} caption={b.caption} />
          default:
            return null
        }
      })}
    </>
  )
}
