// Builds the theory courses into JSON for the app.
//
//   pnpm theory                      (vaults in ~/Projects/music-theory-system/3-Obsidian-Vaults)
//   THEORY_VAULTS=/path pnpm theory
//
// The Crash Course is written in app/content/crash/*.md. Deep Theory is imported from the Obsidian vaults, which stay
// the editable source: re-run this after changing them. Output goes to src/renderer/src/content/theory/generated/.

import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseChapter } from '../src/renderer/src/content/theory/parse.ts'

const APP = join(dirname(fileURLToPath(import.meta.url)), '..')
const VAULTS = process.env.THEORY_VAULTS ?? join(homedir(), 'Projects/music-theory-system/3-Obsidian-Vaults')
const OUT = join(APP, 'src/renderer/src/content/theory/generated')
const OPENINGS = join(APP, 'content/deep')

const V1 = 'Vault-1-Music-Theory'
const V4 = 'Vault-4-The-Play-System'

/** Deep Theory parts and where each comes from (docs/01-product-scope.md §4b). */
const PARTS = [
  {
    n: 'I',
    title: 'Foundations',
    sources: [[V1, '02 Foundations']],
    description: 'Where musical sound comes from, and why some notes agree with each other.',
  },
  {
    n: 'II',
    title: 'Scales and Modes',
    sources: [[V1, '03 Scales and Modes']],
    description: 'Every scale and mode you are likely to need, and how to choose between them.',
  },
  {
    n: 'III',
    title: 'Chords',
    sources: [[V1, '04 Chords']],
    description: 'From triads to altered chords, and how to spread them so they sound good.',
  },
  {
    n: 'IV',
    title: 'Harmony',
    sources: [[V1, '05 Harmony']],
    description: 'How chords move: function, cadences, voice leading, borrowing and changing key.',
  },
  {
    n: 'V',
    title: 'Chord Roles',
    sources: [
      [V4, '05 Chord Roles'],
      [V4, '02 The System'],
    ],
    description: 'What each chord in a key is for, in major and in minor.',
  },
  {
    n: 'VI',
    title: 'The 24 Keys',
    sources: [
      [V4, '03 Major Keys'],
      [V4, '04 Minor Keys'],
    ],
    description: 'One chapter per key, with its scale, chords and the things to watch out for.',
  },
  {
    n: 'VII',
    title: 'Rhythm',
    sources: [[V1, '06 Rhythm']],
    description: 'Metre, syncopation, tuplets and groove.',
  },
  {
    n: 'VIII',
    title: 'Orchestration',
    sources: [[V1, '07 Orchestration']],
    description: 'The four families, their ranges, and how to spread a chord across an orchestra.',
  },
  {
    n: 'IX',
    title: 'Analysis',
    sources: [[V1, '09 Analysis']],
    description: 'Taking real music apart to see how it works, including the cinematic lift.',
  },
  {
    n: 'X',
    title: 'Reference',
    sources: [[V1, '10 Reference']],
    description: 'Tables of intervals, chords, scales and key signatures.',
  },
]

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return walk(path)
    return name.endsWith('.md') ? [path] : []
  })
}

/** "A-flat-minor" → "Abm", "F-sharp-major" → "F#". */
function keyFrom(text) {
  const m = /^([A-G])(-flat|-sharp|b|#)?-(major|minor)$/.exec(text)
  if (!m) return undefined
  const acc = m[2] === '-flat' || m[2] === 'b' ? 'b' : m[2] ? '#' : ''
  return `${m[1]}${acc}${m[3] === 'minor' ? 'm' : ''}`
}

const SEVENTHS = {
  major: 'Imaj7-ii7-iii7-IVmaj7-V7-vi7-viiø7',
  minor: 'i7-iiø7-bIIImaj7-iv7-v7-bVImaj7-bVII7',
}
const TRIADS = { major: 'I-ii-iii-IV-V-vi-vii°', minor: 'i-ii°-bIII-iv-v-bVI-bVII' }
const WHITE_MODES = {
  ionian: ['C', 'major'],
  dorian: ['D', 'dorian'],
  phrygian: ['E', 'phrygian'],
  lydian: ['F', 'lydian'],
  mixolydian: ['G', 'mixolydian'],
  aeolian: ['A', 'naturalMinor'],
  locrian: ['B', 'locrian'],
}
const NOTE_FIGURES = {
  'scalekb-whole-tone': 'C D E F# G# A# C',
  'scalekb-octatonic': 'C D Eb F Gb Ab A B C',
  'scalekb-blues-scale': 'C Eb F F# G Bb C',
  'scalekb-phrygian-dominant': 'E F G# A B C D E',
  'scalekb-altered-scale': 'C Db Eb E Gb Ab Bb C',
  '05-chromatic': 'C C# D D# E F F# G G# A A# B C',
  'chordkb-quartal': 'D G C F',
}
const NAMED = {
  '09-c-major': { scale: 'C' },
  '13-a-minor': { scale: 'Am' },
  '41-fingering-c-major': { scale: 'C' },
  '09-harmonic-minor': { scale: 'Am', scaleName: 'harmonicMinor' },
  'scalekb-melodic-minor': { scale: 'Am', scaleName: 'melodicMinor' },
  '11-pentatonic': { scale: 'C', scaleName: 'majorPentatonic' },
  '62-black-key-pentatonic': { scale: 'Gb', scaleName: 'majorPentatonic' },
  '15-circle-of-fifths': { circle: true },
  '16-circle-modulation': { circle: true },
  '23-diatonic-chords': { progression: TRIADS.major, key: 'C' },
  '31-I-V-vi-IV': { progression: 'I-V-vi-IV', key: 'C' },
  '32-vi-IV-I-V': { progression: 'vi-IV-I-V', key: 'C' },
  '33-ii-V-I': { progression: 'ii7-V7-Imaj7', key: 'C' },
  '34-andalusian': { progression: 'i-bVII-bVI-V', key: 'Am' },
  '34-minor-pop-loop': { progression: 'i-bVI-bIII-bVII', key: 'Am' },
  '35-12-bar-blues': { progression: 'I7-IV7-I7-V7-IV7-I7', key: 'C' },
  '36-canon': { progression: 'I-V-vi-iii-IV-I-IV-V', key: 'D' },
  '31-borrowed-chords': { progression: 'I-bIII-iv-bVI-bVII', key: 'C' },
  '32-neapolitan': { progression: 'i-bII-V-i', key: 'Am' },
  '33-picardy': { progression: 'i-iv-V-I', key: 'Am' },
  '50-dict-major': { chord: 'C' },
  '51-dict-minor': { chord: 'Cm' },
  '52-dict-dom7': { chord: 'C7' },
  '53-dict-maj7': { chord: 'Cmaj7' },
  '54-dict-min7': { chord: 'Cm7' },
  '55-dict-sus4': { chord: 'Csus4' },
  '56-dict-dim': { chord: 'C°' },
  '57-dict-power': { chord: 'C5' },
  'chordkb-slash-chord': { chord: 'C/E' },
}

/** Vault images that show a keyboard become live figures; infographics and staff notation are left out. */
function resolveImage(file) {
  const name = file.replace(/\.png$/, '')
  if (NAMED[name]) return NAMED[name]
  if (NOTE_FIGURES[name]) return { notes: NOTE_FIGURES[name].split(' ') }
  const scale = /^scalekb-(.+)$/.exec(name)
  if (scale) {
    const key = keyFrom(scale[1])
    return key ? { scale: key } : undefined
  }
  const mode = /^modekb-(\w+)$/.exec(name)
  if (mode && WHITE_MODES[mode[1]])
    return { scale: WHITE_MODES[mode[1]][0], scaleName: WHITE_MODES[mode[1]][1] }
  const role = /^rolekb-The-(\w+?)-Chord(-minor)?$/.exec(name)
  if (role) {
    const numeral = role[1].replace('dim', '°')
    const minor = Boolean(role[2]) || /^(i|iv|bIII|bVI|bVII|ii°)$/.test(numeral)
    return { progression: numeral, key: minor ? 'Am' : 'C' }
  }
  const perKey = /^(.+-(?:major|minor))-(scale|chords|sevenths|pentatonic)$/.exec(name)
  if (perKey) {
    const key = keyFrom(perKey[1])
    if (!key) return undefined
    const mode = key.endsWith('m') ? 'minor' : 'major'
    if (perKey[2] === 'scale') return { scale: key }
    if (perKey[2] === 'pentatonic')
      return { scale: key, scaleName: mode === 'minor' ? 'minorPentatonic' : 'majorPentatonic' }
    return { progression: (perKey[2] === 'chords' ? TRIADS : SEVENTHS)[mode], key }
  }
  return undefined
}

function minutes(words) {
  return Math.max(2, Math.round(words / 180))
}

function head(chapter) {
  const { blocks, questions, ...rest } = chapter
  return { ...rest, questionCount: questions.length }
}

// ---------------------------------------------------------------- Deep Theory

/**
 * The teacher-voice editing pass on Deep Theory (docs/01 §4b point 3) so far lives beside the app: a file in
 * `content/deep/` named for the vault and the note's order (`v1-05.10.md`) replaces the vault's "In one line" abstract, which the
 * parser drops, with an opening that says where the chapter is going. The vault is not changed. Moving an opening into
 * its note (and deleting the file here) gives the same result.
 */
function withOpening(text, key) {
  let opening
  try {
    opening = readFileSync(join(OPENINGS, `${key}.md`), 'utf8').trim()
  } catch {
    opening = keyNoteOpening(text)
    if (!opening) return text
  }
  const abstract = /^> \[!abstract\][^\n]*\n(?:>[^\n]*\n)*/m
  if (abstract.test(text)) return text.replace(abstract, `${opening}\n\n`)
  return text.replace(/^(# [^\n]+\n)/m, `$1\n${opening}\n`)
}

/**
 * The notes on a single key (a hundred-odd lines of scale, chords and neighbours each, all from one template) get an
 * opening made from the note itself: the key's own summary line, then what the note holds, taken from its headings, so
 * the opening can never disagree with the note.
 */
function keyNoteOpening(text) {
  if (!/^\s*- (theory\/key|key\/major|key\/minor)\s*$/m.test(text.split('\n---')[0] ?? '')) return undefined
  const m = /^> \[!abstract\]\s*([^\n]*)\n((?:>[^\n]*\n)*)/m.exec(text)
  if (!m) return undefined
  const name = (m[1] ?? '').trim()
  const summary = (m[2] ?? '')
    .split('\n')
    .map((l) => l.replace(/^>\s?/, '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\*\*/g, '')
  const sections = [...text.matchAll(/^## (.+)$/gm)]
    .map((h) => (h[1] ?? '').trim())
    .filter((h) => !/^(links|related|see also)$/i.test(h))
    .map((h) => h.replace(/^\d+\.\s*/, '').toLowerCase())
  if (!name || !summary || sections.length < 2) return undefined
  // "F♯ · relative minor E minor · One sharp. Bright and ..." reads as prose: the sentence first, then the signature.
  const dotted = /^(.+?) · relative minor (.+?) · (.+)$/.exec(summary)
  const lead = dotted
    ? `${name}: ${dotted[3]} The key signature is ${dotted[1]}, and its relative minor is ${dotted[2]}.`
    : /^The relative (minor|major) of /.test(summary)
      ? `${name} is ${summary.charAt(0).toLowerCase()}${summary.slice(1)}`
      : summary
  const list = `${sections.slice(0, -1).join(', ')} and ${sections.at(-1)}`
  return `${lead}\n\nThis note is the reference for ${name}. It covers the following: ${list}. Dip into the part you need, and before you play anything in this key, play its scale once, hands separately, so that your hands learn where the black keys are for the next few minutes.`
}

const deepFiles = PARTS.map((part) => ({
  part,
  files: part.sources
    .flatMap(([vault, folder]) => {
      const dir = join(VAULTS, vault, folder)
      try {
        return walk(dir).map((path) => ({ vault, path }))
      } catch {
        console.warn(`  missing folder: ${vault}/${folder}`)
        return []
      }
    })
    .sort((a, b) => basename(a.path).localeCompare(basename(b.path), 'en', { numeric: true })),
}))

// Chapters written for Keyline itself, in the vault's dialect, join the part their number belongs to (`05.11.1 ...` goes
// with `05 Harmony`, after `05.11`). They are for topics the vaults do not cover yet; each has a note's name and
// frontmatter and takes part in wikilinks, ids and ordering like a vault note.
const NEW_CHAPTERS = join(APP, 'content/deep/new')
try {
  for (const file of readdirSync(NEW_CHAPTERS).filter((f) => f.endsWith('.md'))) {
    const order = /^(\d{2})\./.exec(file)?.[1]
    const target = deepFiles.find(({ part }) =>
      part.sources.some(([v, folder]) => v === V1 && folder.startsWith(`${order} `)),
    )
    if (!target) throw new Error(`No part for new chapter ${file}`)
    target.files.push({ vault: V1, path: join(NEW_CHAPTERS, file) })
    target.files.sort((a, b) => basename(a.path).localeCompare(basename(b.path), 'en', { numeric: true }))
  }
} catch (err) {
  if (err.code !== 'ENOENT') throw err
}

// Wikilinks resolve by note name within a vault.
const ids = new Map()
for (const { files } of deepFiles) {
  for (const { vault, path } of files) {
    const name = basename(path, '.md')
    const order = /^([\d.]+)/.exec(name)?.[1] ?? name
    ids.set(`${vault}/${name}`, `dt.${vault === V4 ? 'v4' : 'v1'}-${order.replace(/\.$/, '')}`)
  }
}

const stats = { chapters: 0, words: 0, figures: 0, dropped: 0 }
rmSync(OUT, { recursive: true, force: true })
mkdirSync(join(OUT, 'deep'), { recursive: true })
const index = []

for (const { part, files } of deepFiles) {
  const chapters = []
  for (const { vault, path } of files) {
    const name = basename(path, '.md')
    const parsed = parseChapter(
      withOpening(
        readFileSync(path, 'utf8'),
        `${vault === V4 ? 'v4' : 'v1'}-${/^([\d.]+)/.exec(name)?.[1]?.replace(/\.$/, '') ?? name}`,
      ),
      {
        vault: true,
        resolveLink: (target) => ids.get(`${vault}/${target}`),
        resolveImage,
      },
    )
    const blocks = parsed.blocks
    if (!blocks.length) continue
    const figures = JSON.stringify(blocks).split('"type":"figure"').length - 1
    stats.chapters++
    stats.words += parsed.words
    stats.figures += figures
    stats.dropped += parsed.droppedImages.length
    chapters.push({
      id: ids.get(`${vault}/${name}`),
      course: 'deep',
      label: `${part.n}.${chapters.length + 1}`,
      title: parsed.title ?? name.replace(/^[\d.]+\s*/, ''),
      minutes: minutes(parsed.words),
      buildsOn: [...new Set(parsed.buildsOn)],
      later: [...new Set(parsed.later)],
      part: part.n,
      blocks,
      questions: parsed.questions,
      source: path.startsWith(NEW_CHAPTERS) ? relative(APP, path) : relative(VAULTS, path),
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
    `${stats.figures} live figures (${stats.dropped} images left out).`,
)
