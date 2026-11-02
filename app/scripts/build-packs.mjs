#!/usr/bin/env node
// Builds a Keyline sample pack from an SFZ instrument (VSCO 2 CE / VCSL, both CC0).
//   node scripts/build-packs.mjs <instrument.sfz> <out-dir> [--seconds 5] [--kbps 48]
// Per note it keeps the middle velocity layer and the first round-robin, trims, fades, mixes to mono and encodes
// Opus, then writes pack.json (key centres and ranges) and prints the size. Needs ffmpeg with libopus.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i < 0 ? fallback : Number(args[i + 1])
}
const [sfzPath, outDir] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'))
if (!sfzPath || !outDir) {
  console.error('usage: build-packs.mjs <instrument.sfz> <out-dir> [--seconds 5] [--kbps 48]')
  process.exit(1)
}
const seconds = flag('seconds', 5)
const kbps = flag('kbps', 48)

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
        lokey: Number(field('lokey')),
        hikey: Number(field('hikey')),
        key: Number(field('pitch_keycenter')),
        lovel: Number(field('lovel') ?? 0),
        hivel: Number(field('hivel') ?? 127),
      }
    })
    .filter((r) => r.sample && Number.isFinite(r.key))
  return { defaultPath, regions }
}

const sfz = parseSfz(readFileSync(sfzPath, 'utf8'))
const root = join(dirname(sfzPath), sfz.defaultPath)

// One region per key centre: the middle velocity layer (round-robin variants share a velocity band).
const byKey = new Map()
for (const r of sfz.regions) byKey.set(r.key, [...(byKey.get(r.key) ?? []), r])
const picked = [...byKey.entries()]
  .sort(([a], [b]) => a - b)
  .map(([, list]) => {
    const bands = [...new Set(list.map((r) => `${r.lovel}-${r.hivel}`))].sort(
      (a, b) => parseInt(a) - parseInt(b),
    )
    const mid = bands[Math.floor(bands.length / 2)]
    return list.find((r) => `${r.lovel}-${r.hivel}` === mid)
  })

mkdirSync(outDir, { recursive: true })
let total = 0
const zones = []
for (const r of picked) {
  const out = `${r.key}.ogg`
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-i',
      join(root, r.sample),
      '-t',
      String(seconds),
      '-af',
      `afade=t=out:st=${Math.max(seconds - 0.4, 0)}:d=0.4`,
      '-ac',
      '1',
      '-c:a',
      'libopus',
      '-b:a',
      `${kbps}k`,
      join(outDir, out),
    ],
    { stdio: 'inherit' },
  )
  total += statSync(join(outDir, out)).size
  zones.push({ file: out, key: r.key, lokey: r.lokey, hikey: r.hikey })
}
writeFileSync(
  join(outDir, 'pack.json'),
  `${JSON.stringify({ source: sfzPath.split('/').pop(), zones }, null, 2)}\n`,
)
console.log(
  `${picked.length} notes, ${(total / 1024 / 1024).toFixed(2)} MB (${seconds}s, ${kbps} kbps mono Opus)`,
)
