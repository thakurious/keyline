// Downloads Keyline's instrument samples into resources/samples and checks every file against the
// SHA-256 in samples.manifest.json. Files that are already present and correct are skipped.
// Usage: pnpm samples
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const root = join(import.meta.dirname, '..')
const outDir = join(root, 'resources', 'samples')
const manifest = JSON.parse(await readFile(join(import.meta.dirname, 'samples.manifest.json'), 'utf8'))

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex')

async function existingIsValid(path, expected) {
  try {
    return sha256(await readFile(path)) === expected
  } catch {
    return false
  }
}

let fetched = 0
let skipped = 0
const failures = []

async function fetchOne(file) {
  const target = join(outDir, file.path)
  if (await existingIsValid(target, file.sha256)) {
    skipped++
    return
  }
  const res = await fetch(file.url)
  if (!res.ok) throw new Error(`${file.path}: HTTP ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const hash = sha256(buf)
  if (hash !== file.sha256) throw new Error(`${file.path}: checksum mismatch (got ${hash})`)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, buf)
  fetched++
}

// A few downloads at a time keeps this quick without hammering the hosts.
const queue = [...manifest.files]
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let file = queue.shift(); file; file = queue.shift()) {
      await fetchOne(file).catch((err) => failures.push(err.message))
    }
  }),
)

console.log(`samples: ${fetched} downloaded, ${skipped} already present, ${failures.length} failed`)
if (failures.length) {
  for (const f of failures) console.error(`  ${f}`)
  process.exit(1)
}
