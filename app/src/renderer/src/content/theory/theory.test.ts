import { describe, expect, it } from 'vitest'
import { parseChordSymbol } from '@/engine/theory/chord'
import { parseNote } from '@/engine/theory/note'
import { figureView } from './figures'
import { GLOSSARY } from './glossary'
import { CRASH, chapterHead, DEEP, loadChapter, missionsUnlockedBy } from './index'
import { parseChapter, sentenceCase, smartQuotes } from './parse'
import { lookupTerm } from './terms'
import type { Block, Chapter } from './types'

function walk(blocks: Block[], visit: (b: Block) => void) {
  for (const b of blocks) {
    visit(b)
    if (b.type === 'callout') walk(b.blocks, visit)
  }
}

function texts(b: Block): string[] {
  switch (b.type) {
    case 'h2':
    case 'h3':
    case 'p':
    case 'quote':
      return [b.text]
    case 'list':
      return b.items
    case 'table':
      return [...b.head, ...b.rows.flat()]
    case 'callout':
      return b.title ? [b.title] : []
    default:
      return []
  }
}

async function allChapters(): Promise<Chapter[]> {
  const deep = await Promise.all(DEEP.flatMap((p) => p.chapters).map((c) => loadChapter(c.id)))
  return [...CRASH, ...deep.filter((c): c is Chapter => Boolean(c))]
}

describe('chapter Markdown', () => {
  it('reads headings, paragraphs, lists, tables, callouts, figures and questions', () => {
    const parsed = parseChapter(
      [
        '---',
        'id: cc.1',
        '---',
        '# Title',
        'One line',
        'continues here.',
        '',
        '## Section',
        '- a',
        '- b',
        '',
        '| A | B |',
        '|---|---|',
        '| `C` | D |',
        '',
        '> [!keys] At the keyboard',
        '> Play **C**.',
        '',
        '::figure chord="Dm7" title="Dm7"',
        '```questions',
        '[{"kind":"choice","prompt":"?","options":["a","b"],"answer":1,"explain":"b"}]',
        '```',
      ].join('\n'),
    )
    expect(parsed.meta.id).toBe('cc.1')
    expect(parsed.title).toBe('Title')
    expect(parsed.blocks.map((b) => b.type)).toEqual(['p', 'h2', 'list', 'table', 'callout', 'figure'])
    expect(parsed.blocks[0]).toEqual({ type: 'p', text: 'One line continues here.' })
    expect(parsed.questions).toHaveLength(1)
  })

  it('reads a chapter file: its frontmatter, chapter links, figures and callout kinds', () => {
    const parsed = parseChapter(
      [
        '---',
        'id: dt.v1-04.01',
        'buildsOn: dt.v1-02.02, dt.v1-02.03',
        'later: dt.v1-04.02',
        '---',
        '',
        '# Chords',
        '',
        'See [Triads](ch:dt.v1-04.02).',
        '::figure scale="C"',
        '',
        '> [!keys]',
        '> Play it.',
        '',
        '> [!example] In the score',
        '> Strings.',
      ].join('\n'),
    )
    expect(parsed.title).toBe('Chords')
    expect(parsed.meta).toMatchObject({
      id: 'dt.v1-04.01',
      buildsOn: 'dt.v1-02.02, dt.v1-02.03',
      later: 'dt.v1-04.02',
    })
    expect(parsed.blocks.map((b) => b.type)).toEqual(['p', 'figure', 'callout', 'callout'])
    expect(parsed.blocks[0]).toEqual({ type: 'p', text: 'See [Triads](ch:dt.v1-04.02).' })
  })
})

describe('theory content', () => {
  it('has twelve Crash Course chapters with check questions', () => {
    expect(CRASH.map((c) => c.id)).toEqual(Array.from({ length: 12 }, (_, i) => `cc.${i + 1}`))
    for (const c of CRASH) expect(c.questions.length, c.id).toBeGreaterThanOrEqual(4)
  })

  it('has the ten Deep Theory parts', () => {
    expect(DEEP.map((p) => p.n)).toEqual(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'])
    for (const p of DEEP) expect(p.chapters.length, p.title).toBeGreaterThan(0)
  })

  it('draws every figure and resolves every link', async () => {
    for (const chapter of await allChapters()) {
      for (const id of [...chapter.buildsOn, ...chapter.later])
        expect(chapterHead(id), `${chapter.id} → ${id}`).toBeDefined()
      walk(chapter.blocks, (b) => {
        if (b.type === 'figure')
          expect(() => figureView(b.figure), `${chapter.id} ${JSON.stringify(b.figure)}`).not.toThrow()
        for (const t of texts(b)) {
          for (const m of t.matchAll(/\]\(ch:([^)]+)\)/g))
            expect(chapterHead(m[1] ?? ''), `${chapter.id} → ${m[1]}`).toBeDefined()
        }
      })
    }
  })

  it('asks questions that can be answered', () => {
    for (const c of CRASH) {
      for (const q of c.questions) {
        if (q.kind === 'choice') {
          expect(q.answer, q.prompt).toBeGreaterThanOrEqual(0)
          expect(q.answer, q.prompt).toBeLessThan(q.options.length)
        } else {
          for (const n of [...q.notes, ...(q.bass ? [q.bass] : [])])
            expect(() => parseNote(n), q.prompt).not.toThrow()
        }
        expect(q.explain.length, q.prompt).toBeGreaterThan(20)
      }
    }
  })

  it('links the Crash Course to the missions it opens', () => {
    // 5.8, Shaping a phrase, comes back to touch and so reads chapter 1 again.
    expect(missionsUnlockedBy(1)).toEqual(['1.1', '1.2', '1.3', '1.4', '5.8'])
    expect(missionsUnlockedBy(9)).toContain('2.4')
  })
})

describe('glossary and terms', () => {
  it('only points at chapters and entries that exist', () => {
    const ids = new Set(GLOSSARY.map((e) => e.id))
    expect(ids.size).toBe(GLOSSARY.length)
    for (const e of GLOSSARY) {
      if (e.chapter) expect(chapterHead(e.chapter), e.id).toBeDefined()
      if (e.deep) expect(chapterHead(e.deep), `${e.id} → ${e.deep}`).toBeDefined()
      for (const r of e.related ?? []) expect(ids.has(r), `${e.id} → ${r}`).toBe(true)
      if (e.example && !e.example.startsWith('scale:'))
        expect(parseChordSymbol(e.example), e.id).toBeDefined()
    }
  })

  it('reads chord symbols', () => {
    expect(parseChordSymbol('Dm7')).toMatchObject({ root: { letter: 'D', acc: 0 }, quality: 'm7' })
    expect(parseChordSymbol('F♯°')).toMatchObject({ root: { letter: 'F', acc: 1 }, quality: 'dim' })
    expect(parseChordSymbol('B♭maj7')).toMatchObject({ root: { letter: 'B', acc: -1 }, quality: 'maj7' })
    expect(parseChordSymbol('Bbm7b5')).toMatchObject({ quality: 'm7b5' })
    expect(parseChordSymbol('C/E')).toMatchObject({ quality: 'major', bass: { letter: 'E' } })
    expect(parseChordSymbol('Csus')).toMatchObject({ quality: 'sus4' })
    expect(parseChordSymbol('Hm')).toBeUndefined()
    expect(parseChordSymbol('Cxyz')).toBeUndefined()
  })

  it('explains glossary terms, any chord symbol and any numeral', () => {
    expect(lookupTerm('sus4')?.entry?.id).toBe('sus4')
    expect(lookupTerm('Semitone')?.entry?.id).toBe('half-step')
    const dm7 = lookupTerm('Dm7')
    expect(dm7?.reads).toBe('D minor seven')
    expect(dm7?.text[0]).toBe('`Dm7` is a minor seventh chord on D: D, F, A and C.')
    expect(Object.keys(dm7?.keys ?? {})).toHaveLength(4)
    expect(lookupTerm('F/A')?.text[0]).toMatch(/A in the bass/)
    const vi = lookupTerm('vi')
    expect(vi?.text[0]).toBe(
      '`vi` is the minor chord built on the sixth note of the key. In C major it is `Am`.',
    )
    expect(lookupTerm('♭VI')?.text.join(' ')).toMatch(/borrowed/)
    expect(lookupTerm('V7')?.text[0]).toMatch(/dominant seventh chord built on the fifth/)
    expect(lookupTerm('I64')?.text.join(' ')).toMatch(/second inversion/)
    expect(lookupTerm('hello')).toBeUndefined()
  })

  it('is self-contained: every link and prerequisite points at a chapter in the app, and no vault syntax is left', async () => {
    const ids = new Set(DEEP.flatMap((p) => p.chapters.map((c) => c.id)))
    for (const part of DEEP) {
      for (const head of part.chapters) {
        const chapter = chapterHead(head.id)
        expect(chapter, head.id).toBeDefined()
        for (const id of [...head.buildsOn, ...head.later])
          expect(ids.has(id), `${head.id} → ${id}`).toBe(true)
      }
    }
    const text = JSON.stringify((await allChapters()).map((c) => c.blocks))
    expect(text).not.toMatch(/\[\[[A-Za-z0-9]|\[!\w+\]/)
    for (const m of text.matchAll(/\(ch:([^)]+)\)/g))
      expect(ids.has(m[1] ?? ''), `link to ${m[1]}`).toBe(true)
  })
})

describe('typesetting', () => {
  it('puts titles in sentence case and keeps proper nouns, numerals and abbreviations', () => {
    expect(sentenceCase('The Circle of Fifths')).toBe('The circle of fifths')
    expect(sentenceCase('Minor-Major Seventh')).toBe('Minor-major seventh')
    expect(sentenceCase('Octatonic (Diminished) Scale')).toBe('Octatonic (diminished) scale')
    expect(sentenceCase('Double Harmonic (Byzantine)')).toBe('Double harmonic (Byzantine)')
    expect(sentenceCase('The ♭VII Chord')).toBe('The ♭VII chord')
    expect(sentenceCase('The ii Chord (minor keys)')).toBe('The ii chord (minor keys)')
    expect(sentenceCase('Analysis — The 12-Bar Blues')).toBe('Analysis: the 12-bar blues')
    expect(sentenceCase("Analysis — Pachelbel's Canon")).toBe('Analysis: Pachelbel’s Canon')
    expect(sentenceCase('Reading MIDI Notes')).toBe('Reading MIDI notes')
  })

  it('is safe to run again on a title that is already right', () => {
    for (const t of [
      'Diatonic chords and Roman numerals',
      'Rhythm in the piano roll',
      'Keys and the circle of fifths',
    ])
      expect(sentenceCase(t)).toBe(t)
  })

  it('curls quotes outside code spans', () => {
    expect(smartQuotes('Don\'t call it "C4"')).toBe('Don’t call it “C4”')
    expect(smartQuotes("Your DAW calls middle C 'C3'.")).toBe('Your DAW calls middle C ‘C3’.')
    expect(smartQuotes('Play `Cmaj7\'` as **"one"** [x](ch:a\'b)')).toBe(
      "Play `Cmaj7'` as **“one”** [x](ch:a'b)",
    )
  })

  it('ships no straight quotes or title-case chapter titles', () => {
    for (const c of CRASH) {
      expect(c.title).toBe(sentenceCase(c.title))
      expect(c.title).not.toMatch(/['"]/)
    }
    for (const p of DEEP) {
      expect(p.title).toBe(sentenceCase(p.title))
      for (const c of p.chapters) expect(c.title).toBe(sentenceCase(c.title))
    }
  })
})
