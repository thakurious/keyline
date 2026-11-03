import { Link, useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { Keyboard } from '@/components/music/Keyboard'
import { chapterLabel, Prose } from '@/components/theory/Term'
import { Icon } from '@/components/ui/Icon'
import { GLOSSARY, type GlossaryEntry } from '@/content/theory/glossary'
import { lookupTerm } from '@/content/theory/terms'
import { cn } from '@/lib/cn'
import { PageHeader } from '../PageHeader'

function sortKey(e: GlossaryEntry): string {
  return e.term.replace(/^[^A-Za-z]+/, '').toLowerCase() || e.id
}

const SORTED = [...GLOSSARY].sort((a, b) => sortKey(a).localeCompare(sortKey(b)))

function matches(e: GlossaryEntry, q: string): boolean {
  const query = q.trim().toLowerCase()
  if (!query) return true
  return [e.term, e.reads ?? '', ...(e.also ?? [])].some((t) => t.toLowerCase().includes(query))
}

/** Every term Keyline uses, searchable. Any chord symbol or numeral typed in the search is explained too. */
export function Glossary({ q = '' }: { q?: string }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState(q)
  const list = SORTED.filter((e) => matches(e, query))
  const [selected, setSelected] = useState<string | undefined>(list[0]?.id)
  // Something not in the glossary, like "F♯m7" or "♭VII", is explained by the term engine.
  const typed = useMemo(
    () => (query.trim() && !list.length ? lookupTerm(query) : undefined),
    [query, list.length],
  )
  const entry = list.find((e) => e.id === selected) ?? list[0]
  const info = typed ?? (entry ? lookupTerm(entry.term) : undefined)
  const shown = typed ? undefined : entry

  const letters = [...new Set(SORTED.map((e) => sortKey(e).charAt(0).toUpperCase()))]

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-10 pt-2 pb-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm text-ink-muted">
        <Link to="/theory" className="text-ink-muted hover:text-ink">
          Theory
        </Link>
        <Icon name="chevronRight" size={12} />
        <span>Glossary</span>
      </nav>
      <PageHeader
        title="Glossary"
        intro="Every symbol and word Keyline uses, explained properly. You will see the same explanations when you hover over a term anywhere else in the app. Type any chord symbol or numeral, such as F♯m7 or ♭VII, and it will be explained too."
      />
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex w-[300px] shrink-0 flex-col gap-3">
          <label className="flex h-10 items-center gap-2 rounded-sm border border-line-control bg-stage-0 px-3">
            <Icon name="search" size={16} className="text-ink-muted" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setSelected(undefined)
                void navigate({ to: '/theory/glossary', search: { q: e.target.value }, replace: true })
              }}
              placeholder="Search"
              aria-label="Search the glossary"
              className="flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-faint"
            />
          </label>
          {query.trim() && (
            <span className="text-body-sm text-ink-muted">
              {list.length
                ? `${list.length} ${list.length === 1 ? 'term matches' : 'terms match'} “${query.trim()}”`
                : typed
                  ? 'Not in the list, but here is what it means.'
                  : 'Nothing matches. Try a shorter word.'}
            </span>
          )}
          <div className="flex max-h-[60vh] flex-col overflow-y-auto rounded-md border border-line">
            {list.map((e) => (
              <button
                key={e.id}
                type="button"
                aria-pressed={e.id === entry?.id && !typed}
                onClick={() => setSelected(e.id)}
                className="flex items-baseline gap-2 border-b border-line-soft px-3.5 py-2 text-left last:border-0 hover:bg-stage-100 aria-pressed:bg-stage-200"
              >
                <span
                  className="min-w-0 max-w-[65%] shrink-0 truncate font-display text-[17px] text-ink"
                  title={e.term}
                >
                  {e.term}
                </span>
                {e.reads && <span className="truncate text-body-sm text-ink-muted">{e.reads}</span>}
              </button>
            ))}
          </div>
          {!query && (
            <div className="flex flex-wrap gap-1">
              {letters.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setSelected(SORTED.find((e) => sortKey(e).toUpperCase().startsWith(l))?.id)}
                  className="grid size-7 place-items-center rounded-[4px] font-mono text-[12px] text-ink-muted hover:bg-stage-200 hover:text-ink"
                >
                  {l}
                </button>
              ))}
            </div>
          )}
        </div>

        {info && (
          <article className="flex min-w-0 flex-[1_1_420px] flex-col gap-4 rounded-lg border border-line bg-stage-100 p-7">
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="m-0 font-display text-[40px]/none font-medium">{info.term}</h2>
              {info.reads && (
                <span className="font-display text-[18px] text-ink-muted italic">“{info.reads}”</span>
              )}
            </div>
            {info.text.map((t) => (
              <p key={t} className="m-0 max-w-[64ch] text-[17px]/[28px]">
                <Prose text={t} />
              </p>
            ))}
            {info.keys && (
              <Keyboard
                low={info.low ?? 60}
                high={info.high ?? 76}
                keys={info.keys}
                labels="active"
                height={96}
                className="overflow-hidden rounded-sm"
              />
            )}
            <dl className="m-0 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 border-t border-line-soft pt-4 text-[14px]">
              {shown?.also && shown.also.length > 0 && (
                <>
                  <dt className="text-label font-semibold text-ink-muted uppercase">Also written as</dt>
                  <dd className="m-0">{shown.also.join(' · ')}</dd>
                </>
              )}
              {(info.chapter || info.deep) && (
                <>
                  <dt className="text-label font-semibold text-ink-muted uppercase">Taught in</dt>
                  <dd className="m-0 flex flex-col gap-1">
                    {[info.chapter, info.deep]
                      .filter((x): x is string => Boolean(x))
                      .map((id) => (
                        <Link
                          key={id}
                          to="/theory/$chapterId"
                          params={{ chapterId: id }}
                          className="text-sky"
                        >
                          {chapterLabel(id)}
                        </Link>
                      ))}
                  </dd>
                </>
              )}
              {shown?.related && shown.related.length > 0 && (
                <>
                  <dt className="text-label font-semibold text-ink-muted uppercase">Related</dt>
                  <dd className="m-0 flex flex-wrap gap-1.5">
                    {shown.related.map((r) => {
                      const rel = GLOSSARY.find((e) => e.id === r)
                      return (
                        rel && (
                          <button
                            key={r}
                            type="button"
                            onClick={() => {
                              setQuery('')
                              setSelected(r)
                            }}
                            className={cn(
                              'rounded-sm border border-line-control bg-stage-0 px-2.5 py-1 text-[13px] text-ink hover:bg-stage-200',
                            )}
                          >
                            {rel.reads && rel.term.length <= 4 ? `${rel.term} · ${rel.reads}` : rel.term}
                          </button>
                        )
                      )
                    })}
                  </dd>
                </>
              )}
            </dl>
          </article>
        )}
      </div>
    </div>
  )
}
