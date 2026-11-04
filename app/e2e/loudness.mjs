import { createRequire } from 'node:module'

const require = createRequire(
  process.env.KEYLINE_PLAYWRIGHT ??
    '/usr/lib/node_modules/',
)
const { _electron: electron } = require('playwright')

import { mkdtempSync, writeFileSync } from 'node:fs'

const SP = process.env.KEYLINE_E2E_OUT ?? '/tmp'
const dir = mkdtempSync(`${SP}/ud-`)
const app = await electron.launch({
  executablePath: new URL('../node_modules/electron/dist/electron', import.meta.url).pathname,
  args: [new URL('..', import.meta.url).pathname, `--user-data-dir=${dir}`],
  cwd: new URL('..', import.meta.url).pathname,
})
const page = await app.firstWindow()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)))
await page.waitForTimeout(2000)
await page.evaluate(() =>
  localStorage.setItem(
    'keyline.settings',
    JSON.stringify({ state: { middleC: 3, playerName: 'Sam', onboarded: true }, version: 2 }),
  ),
)
await page.reload()
await page.waitForTimeout(1500)
await page.evaluate(() => {
  location.hash = '#/lab'
})
await page.waitForTimeout(2000)
const inst = await page.evaluate(() => window.keylineLab.instruments())
// The table for src/renderer/src/content/instruments/mix.ts: each instrument's A-weighted loudness at velocity 80.
const rows = inst
  .sort((a, b) => a.id.localeCompare(b.id))
  .map((r) => `  ${/-/.test(r.id) ? `'${r.id}'` : r.id}: ${r.loudDb.toFixed(1)},`)
console.log(rows.join('\n'))
const film = await page.evaluate(() =>
  window.keylineLab.film({ genre: 'fantasy', mood: 'wonder', tonic: 2, reels: 5, seed: 7 }),
)
writeFileSync(`${SP}/filmlanes.json`, JSON.stringify(film))
console.error('errors', JSON.stringify(errors))
await app.close()
