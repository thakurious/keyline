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
await page.setViewportSize({ width: 1440, height: 900 })
await page.waitForTimeout(2000)
await page.evaluate(() =>
  localStorage.setItem(
    'keyline.settings',
    JSON.stringify({
      state: {
        middleC: 3,
        onboarded: true,
        calibration: { deviceName: 'x', low: 48, high: 72, at: new Date().toISOString() },
      },
      version: 2,
    }),
  ),
)
await page.reload()
await page.waitForTimeout(1500)
for (const r of ['/', '/settings', '/practice', '/orchestra', '/theory', '/codex', '/film', '/course']) {
  await page.evaluate((r) => {
    location.hash = '#' + r
  }, r)
  await page.waitForTimeout(700)
  const seen = new Set()
  const noRing = []
  let stuck = 0,
    total = 0
  await page.evaluate(() => document.activeElement?.blur())
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab')
    const info = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const cs = getComputedStyle(el)
      const ring =
        (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) ||
        (cs.boxShadow && cs.boxShadow !== 'none')
      const b = el.getBoundingClientRect()
      return {
        id: `${el.tagName}|${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24)}|${Math.round(b.x)},${Math.round(b.y)}`,
        ring: !!ring,
        visible: b.width > 0 && b.height > 0,
      }
    })
    if (!info) continue
    total++
    if (seen.has(info.id)) {
      stuck++
      if (stuck > 3) break
    } else seen.add(info.id)
    if (!info.ring && info.visible) noRing.push(info.id)
  }
  console.log(
    r,
    'tabbed',
    seen.size,
    'noFocusRing',
    [...new Set(noRing)].length,
    [...new Set(noRing)].slice(0, 4),
  )
}
await app.close()
