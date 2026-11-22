// Builds the theory courses into JSON for the app.
//
//   pnpm theory
//
// Both courses are written in this repository, as Markdown: the Crash Course in content/crash/ and Deep Theory in
// content/deep-chapters/<part>/, one file per chapter. Output goes to src/renderer/src/content/theory/generated/.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseChapter, sentenceCase, smartQuotes, typeset } from '../src/renderer/src/content/theory/parse.ts'

const APP = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(APP, 'src/renderer/src/content/theory/generated')

/** Deep Theory parts (docs/01-product-scope.md §4b); each part's chapters are the files in content/deep-chapters/<n>/. */
const PARTS = [
  {
    n: 'I',
    title: 'Foundations',
    description: 'Where musical sound comes from, and why some notes agree with each other.',
  },
  {
    n: 'II',
    title: 'Scales and Modes',
    description: 'Every scale and mode you are likely to need, and how to choose between them.',
  },
  {
    n: 'III',
    title: 'Chords',
    description: 'From triads to altered chords, and how to spread them so they sound good.',
  },
  {
    n: 'IV',
    title: 'Harmony',
    description: 'How chords move: function, cadences, voice leading, borrowing and changing key.',
  },
  {
    n: 'V',
    title: 'Chord Roles',
    description: 'What each chord in a key is for, in major and in minor.',
  },
  {
    n: 'VI',
    title: 'The 24 Keys',
    description: 'One chapter per key, with its scale, chords and the things to watch out for.',
  },
  {
    n: 'VII',
    title: 'Rhythm',
    description: 'Metre, syncopation, tuplets and groove.',
  },
  {
    n: 'VIII',
    title: 'Orchestration',
    description: 'The four families, their ranges, and how to spread a chord across an orchestra.',
  },
  {
    n: 'IX',
    title: 'Analysis',
    description: 'Taking real music apart to see how it works, including the cinematic lift.',
  },
  {
    n: 'X',
    title: 'Reference',
    description: 'Tables of intervals, chords, scales and key signatures.',
  },
]

// Titles are in sentence case and text has curly quotes, whatever the Markdown says (decisions.md 10; audit S41, S42).
// Proper nouns are kept by an allow-list in parse.ts.
function typesetChapter(parsed) {
  parsed.blocks = typeset(parsed.blocks)
  parsed.questions = typeset(parsed.questions)
  if (parsed.title) parsed.title = smartQuotes(sentenceCase(parsed.title))
  return parsed
}

function minutes(words) {
  return Math.max(2, Math.round(words / 180))
}

/** Plain text from the inline Markdown a block holds: no emphasis marks, no link syntax. */
function plain(text) {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** At most `max` characters, cut at the end of a sentence if one fits, otherwise at a word. */
function clip(text, max) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '))
  if (stop > max * 0.5) return cut.slice(0, stop + 1)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

const firstText = (block) =>
  block?.type === 'p' ? block.text : block?.type === 'list' ? block.items[0] : undefined

const REAL_WORLD =
  /^(where (you|it|they)|songs that live here|in the orchestra|uses|how to use it|where it is used|why this matters in practice)/i

/** The chapter's own account of where the idea turns up in real music: a section that says so, or an example callout. */
function usesOf(blocks) {
  for (const [i, b] of blocks.entries()) {
    if (b.type !== 'h2' || !REAL_WORLD.test(b.text)) continue
    const text = firstText(blocks.slice(i + 1).find((n) => firstText(n)))
    if (text) return { label: b.text, text: clip(plain(text), 220) }
  }
  for (const b of blocks) {
    if (b.type !== 'callout' || (b.kind !== 'example' && b.kind !== 'orchestra')) continue
    const text = firstText(b.blocks.find((n) => firstText(n)))
    if (text)
      return {
        label: b.title ?? (b.kind === 'orchestra' ? 'In the orchestra' : 'Example'),
        text: clip(plain(text), 220),
      }
  }
  return undefined
}

function head(chapter) {
  const { blocks, questions, ...rest } = chapter
  return { ...rest, questionCount: questions.length }
}

// ---------------------------------------------------------------- Deep Theory

const stats = { chapters: 0, words: 0, figures: 0 }
rmSync(OUT, { recursive: true, force: true })
mkdirSync(join(OUT, 'deep'), { recursive: true })
const index = []

const list = (text) =>
  (text ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

for (const part of PARTS) {
  const dir = join(APP, 'content/deep-chapters', part.n)
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const chapters = []
  for (const file of files) {
    const parsed = typesetChapter(parseChapter(readFileSync(join(dir, file), 'utf8')))
    const meta = parsed.meta
    if (!parsed.blocks.length) continue
    const figures = JSON.stringify(parsed.blocks).split('"type":"figure"').length - 1
    stats.chapters++
    stats.words += parsed.words
    stats.figures += figures
    chapters.push({
      id: meta.id,
      course: 'deep',
      label: `${part.n}.${chapters.length + 1}`,
      title: smartQuotes(sentenceCase(parsed.title ?? meta.title ?? basename(file, '.md'))),
      summary: clip(plain(firstText(parsed.blocks.find((b) => b.type === 'p')) ?? ''), 200) || undefined,
      uses: usesOf(parsed.blocks),
      minutes: minutes(parsed.words),
      buildsOn: [...new Set(list(meta.buildsOn))],
      later: [...new Set(list(meta.later))],
      part: part.n,
      blocks: parsed.blocks,
      questions: parsed.questions,
      source: `content/deep-chapters/${part.n}/${file}`,
    })
  }
  writeFileSync(join(OUT, 'deep', `${part.n}.json`), JSON.stringify(chapters))
  index.push({
    n: part.n,
    title: sentenceCase(part.title),
    description: smartQuotes(part.description),
    chapters: chapters.map(head),
  })
}
writeFileSync(join(OUT, 'deep-index.json'), JSON.stringify(index))

// ---------------------------------------------------------------- Crash Course

const crash = readdirSync(join(APP, 'content/crash'))
  .filter((f) => f.endsWith('.md'))
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  .map((file) => {
    const parsed = typesetChapter(parseChapter(readFileSync(join(APP, 'content/crash', file), 'utf8')))
    const m = parsed.meta
    return {
      id: m.id,
      course: 'crash',
      label: `Chapter ${m.number}`,
      title: smartQuotes(sentenceCase(parsed.title ?? m.title)),
      summary: m.summary ? smartQuotes(m.summary) : m.summary,
      minutes: Number(m.minutes) || minutes(parsed.words),
      buildsOn: (m.buildsOn ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      later: [],
      unlocks: m.unlocks,
      blocks: parsed.blocks,
      questions: parsed.questions,
    }
  })
writeFileSync(join(OUT, 'crash.json'), JSON.stringify(crash))

console.log(
  `Crash Course: ${crash.length} chapters, ${crash.reduce((a, c) => a + c.questions.length, 0)} questions.\n` +
    `Deep Theory: ${stats.chapters} chapters in ${index.length} parts, ${stats.words.toLocaleString('en')} words, ` +
    `${stats.figures} live figures.`,
)
