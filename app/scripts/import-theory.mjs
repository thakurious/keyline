// Builds the theory courses into JSON for the app.
//
//   pnpm theory
//
// Both courses are written in this repository, as Markdown: the Crash Course in content/crash/ and Deep Theory in
// content/deep-chapters/<part>/, one file per chapter. Output goes to src/renderer/src/content/theory/generated/.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseChapter } from '../src/renderer/src/content/theory/parse.ts'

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

function minutes(words) {
  return Math.max(2, Math.round(words / 180))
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
    const parsed = parseChapter(readFileSync(join(dir, file), 'utf8'))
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
      title: parsed.title ?? meta.title ?? basename(file, '.md'),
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
  index.push({ n: part.n, title: part.title, description: part.description, chapters: chapters.map(head) })
}
writeFileSync(join(OUT, 'deep-index.json'), JSON.stringify(index))

// ---------------------------------------------------------------- Crash Course

const crash = readdirSync(join(APP, 'content/crash'))
  .filter((f) => f.endsWith('.md'))
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  .map((file) => {
    const parsed = parseChapter(readFileSync(join(APP, 'content/crash', file), 'utf8'))
    const m = parsed.meta
    return {
      id: m.id,
      course: 'crash',
      label: `Chapter ${m.number}`,
      title: parsed.title ?? m.title,
      summary: m.summary,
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
