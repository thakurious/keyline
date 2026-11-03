#!/usr/bin/env node
// Builds Keyline's instrument packs from CC0 sample libraries (VSCO 2 Community Edition as SFZ, VCSL as plain WAV folders).
//   node scripts/build-packs.mjs --all <vsco2-folder> <vcsl-folder>  builds every pack in PACKS and VCSL_PACKS below
//   node scripts/build-packs.mjs --extra <id> <folder> [--seconds 5] [--kbps 64]  builds one pack from a folder of WAVs named
//     with their note (Celesta_C4.wav) and adds it to the index, keeping every other pack. Used for the celesta and choir.
//   node scripts/build-packs.mjs <instrument.sfz> <out-dir> [--seconds 5] [--kbps 64]   builds one, to try it
// Per note it keeps the middle velocity layer and the first round-robin, trims, evens out the level between packs,
// mixes to mono and encodes Opus. Packs land in resources/packs/<id>/<midi>.ogg, and src/renderer/src/audio/packs.json
// lists them for the sampler. Needs ffmpeg with libopus.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const root = join(import.meta.dirname, '..')
const PACK_DIR = join(root, 'resources', 'packs')
const INDEX = join(root, 'src', 'renderer', 'src', 'audio', 'packs.json')
const TARGET_DB = -23 // mean level every pack is brought to, so instruments sit at similar loudness

// id, source file (without .sfz) and how long a note is kept, in seconds. Held sounds get longer than plucked and struck.
const SUSTAIN = 8
const SHORT = 3
export const PACKS = [
  ['violins', 'ViolinEnsSusVib', SUSTAIN],
  ['violas', 'ViolaEnsSusVib', SUSTAIN],
  ['cellos', 'CelloEnsSusVib', SUSTAIN],
  ['basses', 'ContrabassSusVB', SUSTAIN],
  ['solo-violin', 'SViolinVib', SUSTAIN],
  ['violins-pizz', 'ViolinEnsPizz', SHORT],
  ['violas-pizz', 'ViolaEnsPizz', SHORT],
  ['cellos-pizz', 'CelloEnsPizz', SHORT],
  ['basses-pizz', 'ContrabassPizz', SHORT],
  ['violins-trem', 'ViolinEnsTrem', SUSTAIN],
  ['violas-trem', 'ViolaEnsTrem', SUSTAIN],
  ['cellos-trem', 'CelloEnsTrem', SUSTAIN],
  ['basses-trem', 'ContrabassTrem', SUSTAIN],
  ['violins-spic', 'ViolinEnsSpic', SHORT],
  ['cellos-spic', 'CelloEnsSpic', SHORT],
  ['piccolo', 'PiccoloSus', SUSTAIN],
  ['flute-vsco', 'FluteSusVib', SUSTAIN],
  ['oboe', 'OboeSusVib', SUSTAIN],
  ['clarinet-vsco', 'ClarinetSus', SUSTAIN],
  ['bassoon', 'BassoonSus', SUSTAIN],
  ['flute-stac', 'FluteStac', SHORT],
  ['oboe-stac', 'OboeStac', SHORT],
  ['clarinet-stac', 'ClarinetStac', SHORT],
  ['horn-vsco', 'FHornSus', SUSTAIN],
  ['horn-muted', 'FHornMute', SUSTAIN],
  ['trumpet-vsco', 'TrumpetSusVib', SUSTAIN],
  ['trumpet-muted', 'TrumpetStraightMuteSus', SUSTAIN],
  ['trumpet-harmon', 'TrumpetHarmonMuteSus', SUSTAIN],
  ['trombone', 'TromboneSus', SUSTAIN],
  ['tuba', 'TubaSus', SUSTAIN],
  ['harp-vsco', 'Harp', SUSTAIN],
  ['timpani', 'Timpani', SHORT],
  ['glockenspiel', 'Glockenspiel', SHORT],
  ['xylophone-vsco', 'Xylophone', SHORT],
  ['marimba', 'Marimba', SHORT],
  ['tubular-bells', 'TubularBells', SUSTAIN],
  ['organ', 'OrganLoud', SUSTAIN],
  ['organ-soft', 'OrganQuiet', SUSTAIN],
  ['upright-piano', 'UprightPiano', SHORT],
  ['upright-piano-2', 'VSUpright1', SHORT],
]

// VCSL: id, folder inside the VCSL clone, a filter on the file path (to take the sustained, close-miked files) and seconds.
const Z = 'Chordophones/Zithers'
const A = 'Aerophones'
const I = 'Idiophones/Struck Idiophones'
export const VCSL_PACKS = [
  ['steinway', `${Z}/Grand Piano, Steinway B/Sus`, /Close/, 7],
  ['kawai', `${Z}/Grand Piano, Kawai/Sustains`, null, 7],
  ['upright-yamaha', `${Z}/Upright Piano, Yamaha/Sustains`, null, 6],
  ['upright-knight', `${Z}/Upright Piano, Knight/Sustains`, null, 6],
  ['harpsichord-italian', `${Z}/Harpsichord, Italian/Sustains/stop1`, null, 4],
  ['harpsichord-flemish', `${Z}/Harpsichord, Flemish/Sustains/Low`, null, 4],
  ['harpsichord-french', `${Z}/Harpsichord, French/Sustains`, null, 4],
  ['concert-harp', 'Chordophones/Composite Chordophones/Concert Harp', null, 6],
  ['folk-harp', 'Chordophones/Composite Chordophones/Folk Harp', null, 5],
  ['dan-tranh', `${Z}/Dan Tranh/Normal`, null, 4],
  ['psaltery', `${Z}/Psaltery, Bowed and Plucked/Pluck`, null, 3],
  ['strumstick', 'Chordophones/Composite Chordophones/Strumstick', null, 3],
  ['tenor-sax', `${A}/Reed Aerophones/Tenor Saxophone/Vibrato`, null, 7],
  ['tenor-sax-straight', `${A}/Reed Aerophones/Tenor Saxophone/Non-Vibrato`, null, 7],
  ['tenor-sax-stac', `${A}/Reed Aerophones/Tenor Saxophone/Staccato`, null, 2],
  ['recorder-soprano', `${A}/Edge-blown Aerophones/Baroque Soprano Recorder/Sustain`, null, 5],
  ['recorder-alto', `${A}/Edge-blown Aerophones/Baroque Alto Recorder/SusVib`, null, 5],
  ['recorder-tenor', `${A}/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib`, null, 5],
  ['recorder-bass', `${A}/Edge-blown Aerophones/Baroque Bass Recorder/SusVib`, null, 5],
  ['ocarina', `${A}/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib`, null, 5],
  ['harmonica', `${A}/Free Aerophones/Harmonica-Hohner-Special20-C/Sustains/Normal`, null, 5],
  ['pipe-organ', `${A}/Edge-blown Aerophones/Pipe Organ/Loud`, null, 8],
  ['renaissance-organ', `${A}/Edge-blown Aerophones/Renaissance Organ/Full`, null, 8],
  ['vibraphone', `${I}/Vibraphone/Soft Mallets`, null, 6],
  ['vibraphone-hard', `${I}/Vibraphone/Hard Mallets`, null, 6],
  ['vibraphone-bowed', `${I}/Vibraphone/Bowed`, null, 7],
  ['balafon', `${I}/Balafon/Soft Mallet`, null, 3],
  ['marimba-vcsl', `${I}/Marimba`, null, 3],
  ['hand-chimes', `${I}/Hand Chimes`, null, 6],
  ['tubular-glockenspiel', `${I}/Tubular Glockenspiel`, null, 5],
  ['wine-glasses', 'Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow', null, 7],
  ['kalimba', 'Idiophones/Plucked Idiophones/Kalimba, Kenya', null, 3],
]

/** Reads the <region>s of an SFZ file, with the default_path of its <control> header. */
function parseSfz(text) {
  const clean = text.replace(/\/\/.*$/gm, '')
  const defaultPath = /default_path=(.*)/.exec(clean)?.[1]?.trim().replace(/\\/g, '/') ?? ''
  const regions = clean
    .split('<region>')
    .slice(1)
    .map((block) => {
      const field = (key) => new RegExp(`(?:^|\\s)${key}=(\\S[^\\n]*?)\\s*(?:\\n|$)`).exec(block)?.[1]
      return {
        sample: field('sample')?.replace(/\\/g, '/'),
        key: Number(field('pitch_keycenter')),
        lovel: Number(field('lovel') ?? 0),
        hivel: Number(field('hivel') ?? 127),
      }
    })
    .filter((r) => r.sample && Number.isFinite(r.key))
  return { defaultPath, regions }
}

const ffmpeg = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' })

/** Mean level in dB of an audio file (ffmpeg volumedetect). */
function measure(file) {
  const result = execFileSync('sh', [
    '-c',
    `ffmpeg -nostats -i "${file}" -af volumedetect -f null - 2>&1`,
  ]).toString()
  const mean = /mean_volume:\s*(-?[\d.]+) dB/.exec(result)
  const max = /max_volume:\s*(-?[\d.]+) dB/.exec(result)
  return { mean: mean ? Number(mean[1]) : TARGET_DB, max: max ? Number(max[1]) : -6 }
}

/** Picks, for an SFZ file, one WAV per key centre: the middle velocity layer (round-robin variants share a band). */
function pickFromSfz(sfzPath) {
  const sfz = parseSfz(readFileSync(sfzPath, 'utf8'))
  const base = join(dirname(sfzPath), sfz.defaultPath)
  const byKey = new Map()
  for (const r of sfz.regions) byKey.set(r.key, [...(byKey.get(r.key) ?? []), r])
  return [...byKey.entries()]
    .sort(([a], [b]) => a - b)
    .map(([key, list]) => {
      const bands = [...new Set(list.map((r) => `${r.lovel}-${r.hivel}`))].sort(
        (a, b) => parseInt(a, 10) - parseInt(b, 10),
      )
      const mid = bands[Math.floor(bands.length / 2)]
      const region = list.find((r) => `${r.lovel}-${r.hivel}` === mid)
      return { key, file: join(base, region.sample) }
    })
}

const NOTE = /(?:^|[_-])([A-G])([#b]?)(-?\d)(?=[_.])/
const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** Picks, for a folder of WAVs named with a note (`..._A#3_...`), the middle file of each note, which is its middle velocity. */
function pickFromFolder(dir, filter) {
  const files = []
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(d, e.name))
      else if (e.name.toLowerCase().endsWith('.wav') && (!filter || filter.test(join(d, e.name))))
        files.push(join(d, e.name))
    }
  }
  walk(dir)
  const byKey = new Map()
  for (const file of files.sort()) {
    const m = NOTE.exec(file.split('/').pop())
    if (!m) continue
    const key = SEMITONE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12
    byKey.set(key, [...(byKey.get(key) ?? []), file])
  }
  return [...byKey.entries()]
    .sort(([a], [b]) => a - b)
    .map(([key, list]) => ({ key, file: list[Math.floor(list.length / 2)] }))
}

/** Encodes the picked WAVs into a pack; returns its notes and size. */
export function buildPack(picked, outDir, { seconds = 5, kbps = 64 } = {}) {
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })
  const fade = Math.min(0.4, seconds / 2)
  const trim = [
    '-t',
    String(seconds),
    '-af',
    `afade=t=out:st=${Math.max(seconds - fade, 0)}:d=${fade}`,
    '-ac',
    '1',
  ]

  // First pass to a temporary WAV to measure, so the whole pack gets one gain and keeps its natural dynamics.
  const levels = []
  for (const r of picked) {
    const tmp = join(outDir, `${r.key}.tmp.wav`)
    ffmpeg(['-i', r.file, ...trim, tmp])
    levels.push(measure(tmp))
  }
  const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]
  // Bring the mean to the target, but never push the loudest note of the pack past -4 dB: decaying sounds (harp,
  // timpani) have a low mean over their window and would otherwise be boosted into the limiter.
  const gain = Math.max(
    -20,
    Math.min(TARGET_DB - median(levels.map((l) => l.mean)), -4 - median(levels.map((l) => l.max))),
  )

  let total = 0
  const files = []
  for (const r of picked) {
    const tmp = join(outDir, `${r.key}.tmp.wav`)
    const out = join(outDir, `${r.key}.ogg`)
    ffmpeg([
      '-i',
      tmp,
      '-af',
      `volume=${gain.toFixed(1)}dB,alimiter=limit=0.9`,
      '-c:a',
      'libopus',
      '-b:a',
      `${kbps}k`,
      out,
    ])
    rmSync(tmp)
    total += statSync(out).size
    files.push({ file: `${r.key}.ogg`, key: r.key })
  }
  return { files, bytes: total, gain }
}

const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i < 0 ? fallback : Number(args[i + 1])
}

if (args[0] === '--extra') {
  const [, id, dir] = args
  if (!id || !dir) throw new Error('usage: build-packs.mjs --extra <id> <folder> [--seconds 5] [--kbps 64]')
  const index = JSON.parse(readFileSync(INDEX, 'utf8'))
  const r = buildPack(pickFromFolder(dir), join(PACK_DIR, id), {
    seconds: flag('seconds', 5),
    kbps: flag('kbps', 64),
  })
  index[id] = r.files
  writeFileSync(INDEX, `${JSON.stringify(index, null, 2)}\n`)
  console.log(
    `${id}: ${r.files.length} notes, ${(r.bytes / 1024 / 1024).toFixed(2)} MB, gain ${r.gain.toFixed(1)} dB`,
  )
} else if (args[0] === '--all') {
  const [, vsco, vcsl] = args
  if (!vsco || !vcsl) throw new Error('usage: build-packs.mjs --all <vsco2-folder> <vcsl-folder>')
  // --only a,b rebuilds just those packs and keeps the rest of the index.
  const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : undefined
  const index = only ? JSON.parse(readFileSync(INDEX, 'utf8')) : {}
  let total = 0
  const done = (id, r) => {
    index[id] = r.files
    total += r.bytes
    console.log(
      `${id.padEnd(22)} ${String(r.files.length).padStart(3)} notes ${(r.bytes / 1024 / 1024).toFixed(2)} MB  gain ${r.gain.toFixed(1)} dB`,
    )
  }
  for (const [id, sfz, seconds] of PACKS.filter(([id]) => !only || only.includes(id)))
    done(id, buildPack(pickFromSfz(join(vsco, `${sfz}.sfz`)), join(PACK_DIR, id), { seconds }))
  for (const [id, dir, filter, seconds] of VCSL_PACKS.filter(([id]) => !only || only.includes(id)))
    done(id, buildPack(pickFromFolder(join(vcsl, dir), filter), join(PACK_DIR, id), { seconds }))
  writeFileSync(INDEX, `${JSON.stringify(index, null, 2)}\n`)
  console.log(`${Object.keys(index).length} packs, ${(total / 1024 / 1024).toFixed(1)} MB`)
} else {
  const [sfzPath, outDir] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'))
  if (!sfzPath || !outDir) {
    console.error('usage: build-packs.mjs <instrument.sfz> <out-dir> [--seconds 5] [--kbps 64]')
    process.exit(1)
  }
  const r = buildPack(pickFromSfz(sfzPath), outDir, { seconds: flag('seconds', 5), kbps: flag('kbps', 64) })
  console.log(`${r.files.length} notes, ${(r.bytes / 1024 / 1024).toFixed(2)} MB`)
}
