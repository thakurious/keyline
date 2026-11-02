import type { Block, CalloutKind, FigureSpec, Question } from './types'

// This file runs in Node (scripts/import-theory.mjs strips its types) as well as in tests, so it has no runtime
// imports and uses only erasable TypeScript.

export interface Parsed {
  meta: Record<string, string>
  title?: string
  blocks: Block[]
  questions: Question[]
  words: number
}

export function slug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
}

function frontmatter(lines: string[]): { meta: Record<string, string>; rest: string[] } {
  const meta: Record<string, string> = {}
  if (lines[0]?.trim() !== '---') return { meta, rest: lines }
  const end = lines.indexOf('---', 1)
  if (end < 0) return { meta, rest: lines }
  for (const line of lines.slice(1, end)) {
    const m = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line)
    if (m?.[1]) meta[m[1]] = (m[2] ?? '').replace(/^["']|["']$/g, '').trim()
  }
  return { meta, rest: lines.slice(end + 1) }
}

function inline(text: string): string {
  return text.trim()
}

function parseAttrs(text: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  for (const m of text.matchAll(/(\w+)="([^"]*)"/g)) if (m[1]) attrs[m[1]] = m[2] ?? ''
  return attrs
}

function figureFromAttrs(attrs: Record<string, string>): FigureSpec | undefined {
  if (attrs.chord)
    return { chord: attrs.chord, inversion: attrs.inversion ? Number(attrs.inversion) : undefined }
  if (attrs.scale) return { scale: attrs.scale, scaleName: attrs.scaleName }
  if (attrs.progression && attrs.key) return { progression: attrs.progression, key: attrs.key }
  if (attrs.notes) return { notes: attrs.notes.split(/\s+/).filter(Boolean) }
  if (attrs.circle) return { circle: true }
  return undefined
}

/** Cells of a Markdown table row; escaped pipes (inside wikilinks) stay in their cell. */
function cells(row: string): string[] {
  const inner = row.trim().replace(/^\|/, '').replace(/\|$/, '')
  return inner
    .replace(/\\\|/g, '\uE000')
    .split('|')
    .map((c) => c.replace(/\uE000/g, '\\|').trim())
}

/**
 * Parses chapter Markdown into blocks. Handles the subset the courses use: headings, paragraphs, lists, tables,
 * callouts, block quotes, figures (`::figure chord="Dm7"`) and a ```questions block.
 */
export function parseChapter(source: string): Parsed {
  const all = source.replace(/\r\n/g, '\n').split('\n')
  const { meta, rest } = frontmatter(all)
  const result: Parsed = {
    meta,
    blocks: [],
    questions: [],
    words: 0,
  }
  result.blocks = parseBlocks(rest, result)
  result.words = countWords(result.blocks)
  return result
}

function countWords(blocks: Block[]): number {
  const words = (text: string) => text.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length
  return blocks.reduce((sum, b) => {
    switch (b.type) {
      case 'h2':
      case 'h3':
      case 'p':
      case 'quote':
        return sum + words(b.text)
      case 'list':
        return sum + b.items.reduce((a, t) => a + words(t), 0)
      case 'table':
        return sum + [b.head, ...b.rows].flat().reduce((a, t) => a + words(t), 0)
      case 'callout':
        return sum + countWords(b.blocks)
      default:
        return sum
    }
  }, 0)
}

function parseBlocks(lines: string[], result: Parsed): Block[] {
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i] ?? ''
    const trimmed = line.trim()

    if (!trimmed || trimmed === '---' || trimmed === '***') {
      i++
      continue
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed)
    if (heading) {
      const level = heading[1]?.length ?? 2
      const text = inline(heading[2] ?? '')
      i++
      if (level === 1) {
        result.title ??= text
        continue
      }
      blocks.push({ type: level === 2 ? 'h2' : 'h3', id: slug(text), text })
      continue
    }
    // Fenced code: ```questions holds the chapter's check questions as JSON; anything else becomes a quote.
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim()
      const end = lines.findIndex((l, j) => j > i && l.trim().startsWith('```'))
      const body = lines.slice(i + 1, end < 0 ? lines.length : end).join('\n')
      i = end < 0 ? lines.length : end + 1
      if (lang === 'questions') result.questions.push(...(JSON.parse(body) as Question[]))
      else if (body.trim()) blocks.push({ type: 'quote', text: body.trim() })
      continue
    }

    if (trimmed.startsWith('::figure')) {
      const attrs = parseAttrs(trimmed)
      const figure = figureFromAttrs(attrs)
      if (figure) blocks.push({ type: 'figure', figure, title: attrs.title, caption: attrs.caption })
      i++
      continue
    }

    if (trimmed.startsWith('>')) {
      const body: string[] = []
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('>')) {
        body.push((lines[i] ?? '').trim().replace(/^>\s?/, ''))
        i++
      }
      const head = /^\[!([a-z]+)\][-+]?\s*(.*)$/i.exec(body[0] ?? '')
      if (!head) {
        blocks.push({ type: 'quote', text: inline(body.join(' ')) })
        continue
      }
      const type = (head[1] ?? '').toLowerCase()
      const title = (head[2] ?? '').trim()
      const content = body.slice(1)
      blocks.push({
        type: 'callout',
        kind: type as CalloutKind,
        title: title ? inline(title) : undefined,
        blocks: parseBlocks(content, result),
      })
      continue
    }

    if (trimmed.startsWith('|')) {
      const rows: string[] = []
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('|')) {
        rows.push((lines[i] ?? '').trim())
        i++
      }
      const [head, separator, ...body] = rows
      if (head && separator && /^\|?\s*:?-/.test(separator)) {
        blocks.push({
          type: 'table',
          head: cells(head).map((c) => inline(c)),
          rows: body.map((r) => cells(r).map((c) => inline(c))),
        })
      }
      continue
    }

    const item = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/
    if (item.test(line)) {
      const ordered = /^\s*\d/.test(line)
      const items: string[] = []
      while (i < lines.length) {
        const l = lines[i] ?? ''
        const m = item.exec(l)
        if (m) items.push(m[3] ?? '')
        else if (l.trim() && /^\s{2,}/.test(l) && items.length) items[items.length - 1] += ` ${l.trim()}`
        else break
        i++
      }
      blocks.push({ type: 'list', ordered, items: items.map((t) => inline(t)) })
      continue
    }

    const para: string[] = []
    while (i < lines.length) {
      const l = (lines[i] ?? '').trim()
      if (!l || /^(#|>|\||```|::figure|!\[|---$)/.test(l) || item.test(lines[i] ?? '')) break
      para.push(l)
      i++
    }
    if (para.length) blocks.push({ type: 'p', text: inline(para.join(' ')) })
    else i++
  }
  return blocks
}
