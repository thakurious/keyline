import { createRequire } from 'node:module'

const require = createRequire(
  process.env.KEYLINE_PLAYWRIGHT ??
    '/usr/lib/node_modules/',
)
const { _electron: electron } = require('playwright')

import { mkdtempSync } from 'node:fs'

const SP = process.env.KEYLINE_E2E_OUT ?? '/tmp'
const dir = mkdtempSync(`${SP}/ud-`)
const app = await electron.launch({
  executablePath: new URL('../node_modules/electron/dist/electron', import.meta.url).pathname,
  args: [new URL('..', import.meta.url).pathname, `--user-data-dir=${dir}`],
  cwd: new URL('..', import.meta.url).pathname,
})
const page = await app.firstWindow()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)))
await page.setViewportSize({ width: 1440, height: 1400 })
await page.waitForTimeout(2000)
await page.evaluate(() =>
  localStorage.setItem(
    'keyline.settings',
    JSON.stringify({
      state: {
        middleC: 3,
        playerName: 'Sam',
        onboarded: true,
        seenSkins: [],
        calibration: { deviceName: 'x', low: 48, high: 72, at: new Date().toISOString() },
      },
      version: 2,
    }),
  ),
)
await page.reload()
await page.waitForTimeout(1500)
await page.evaluate(() => {
  location.hash = '#/wardrobe'
})
await page.waitForTimeout(1200)
let n = 0
for (const slot of ['Lane', 'Keys', 'Stage', 'Accent', 'Effects']) {
  await page.locator('fieldset[aria-label="Slot"] button', { hasText: new RegExp('^' + slot + '$') }).click()
  await page.waitForTimeout(300)
  const names = await page.$$eval('button[aria-label^="Try "]', (bs) =>
    bs.map((b) => b.getAttribute('aria-label')),
  )
  for (const label of names) {
    await page.click(`[aria-label="${label}"]`)
    await page.waitForTimeout(700)
    const box = await page.locator('div.relative.isolate').first().boundingBox()
    await page.screenshot({
      path: `${SP}/${String(n++).padStart(2, '0')}-${slot}-${label.replace(/[^\w]+/g, '_')}.png`,
      clip: box,
    })
  }
}
console.log(n, JSON.stringify(errors))
await app.close()
