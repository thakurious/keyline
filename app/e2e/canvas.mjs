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
await page.setViewportSize({ width: 1440, height: 900 })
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
  location.hash = '#/theory/graph'
})
await page.waitForTimeout(1500)
await page.click('text=Open the full canvas')
await page.waitForTimeout(1200)
await page.screenshot({ path: `${SP}/cv1.png` })
const svg = page.locator('[role=dialog] svg[role=img]')
const vb = () => svg.getAttribute('viewBox')
console.log('vb0', await vb())
const box = await svg.boundingBox()
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
// pinch: ctrl+wheel
await page.keyboard.down('Control')
for (let i = 0; i < 6; i++) {
  await page.mouse.wheel(0, -8)
  await page.waitForTimeout(16)
}
await page.keyboard.up('Control')
console.log('vb after pinch', await vb())
await page.mouse.wheel(40, 30)
await page.waitForTimeout(100)
console.log('vb after pan', await vb())
await page.fill('[role=dialog] input', 'Major Scale')
await page.waitForTimeout(300)
await page.click('[role=dialog] ul button >> nth=0')
await page.waitForTimeout(1200)
await page.screenshot({ path: `${SP}/cv2.png` })
await page.click('[role=dialog] aside button:has-text("Circle of Fifths")')
await page.waitForTimeout(1200)
await page.screenshot({ path: `${SP}/cv3.png` })
console.log(JSON.stringify(errors))
await app.close()
