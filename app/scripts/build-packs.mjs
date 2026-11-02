#!/usr/bin/env node
// Builds Keyline's instrument packs from CC0 SFZ libraries (VSCO 2 Community Edition).
//   node scripts/build-packs.mjs --all <vsco2-folder>                 builds every pack in PACKS below
//   node scripts/build-packs.mjs <instrument.sfz> <out-dir> [--seconds 5] [--kbps 64]   builds one, to try it
// Per note it keeps the middle velocity layer and the first round-robin, trims, evens out the level between packs,
// mixes to mono and encodes Opus. Packs land in resources/packs/<id>/<midi>.ogg, and src/renderer/src/audio/packs.json
// lists them for the sampler. Needs ffmpeg with libopus.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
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

/** Builds one pack; returns its notes and size. */
export function buildPack(sfzPath, outDir, { seconds = 5, kbps = 64 } = {}) {
  const sfz = parseSfz(readFileSync(sfzPath, 'utf8'))
  const base = join(dirname(sfzPath), sfz.defaultPath)

  // One region per key centre: the middle velocity layer (round-robin variants share a velocity band).
  const byKey = new Map()
  for (const r of sfz.regions) byKey.set(r.key, [...(byKey.get(r.key) ?? []), r])
  const picked = [...byKey.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, list]) => {
      const bands = [...new Set(list.map((r) => `${r.lovel}-${r.hivel}`))].sort(
        (a, b) => parseInt(a, 10) - parseInt(b, 10),
      )
      const mid = bands[Math.floor(bands.length / 2)]
      return list.find((r) => `${r.lovel}-${r.hivel}` === mid)
    })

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
    ffmpeg(['-i', join(base, r.sample), ...trim, tmp])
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

if (args[0] === '--all') {
  const vsco = args[1]
  if (!vsco) throw new Error('usage: build-packs.mjs --all <vsco2-folder>')
  const index = {}
  let total = 0
  for (const [id, sfz, seconds] of PACKS) {
    const r = buildPack(join(vsco, `${sfz}.sfz`), join(PACK_DIR, id), { seconds })
    index[id] = r.files
    total += r.bytes
    console.log(
      `${id.padEnd(18)} ${String(r.files.length).padStart(3)} notes ${(r.bytes / 1024 / 1024).toFixed(2)} MB  gain ${r.gain.toFixed(1)} dB`,
    )
  }
  writeFileSync(INDEX, `${JSON.stringify(index, null, 2)}\n`)
  console.log(`${PACKS.length} packs, ${(total / 1024 / 1024).toFixed(1)} MB`)
} else {
  const [sfzPath, outDir] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'))
  if (!sfzPath || !outDir) {
    console.error('usage: build-packs.mjs <instrument.sfz> <out-dir> [--seconds 5] [--kbps 64]')
    process.exit(1)
  }
  const r = buildPack(sfzPath, outDir, { seconds: flag('seconds', 5), kbps: flag('kbps', 64) })
  console.log(`${r.files.length} notes, ${(r.bytes / 1024 / 1024).toFixed(2)} MB`)
}
