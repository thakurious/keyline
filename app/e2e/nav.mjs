// The three kinds of navigation (Classic, Octave, Compass): shoots each at 1440x900 and 1100x720, opens the studio, the
// jump-to box and a Compass menu, and checks that the ways of moving about really move. `pnpm build` first.
//
//   node e2e/nav.mjs [out]      (default app/e2e/out/nav; a relative path is read from the repository root)
import { createRequire } from 'node:module'

const require = createRequire(
  process.env.KEYLINE_PLAYWRIGHT ??
    '/usr/lib/node_modules/',
)
const { _electron: electron } = require('playwright')

import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { isAbsolute, join, resolve } from 'node:path'

const APP = new URL('..', import.meta.url).pathname
const REPO = resolve(APP, '..')
const outArg = process.argv[2] ?? 'app/e2e/out/nav'
const OUT = isAbsolute(outArg) ? outArg : resolve(REPO, outArg)
mkdirSync(OUT, { recursive: true })

const problems = []
const check = (ok, what) => {
  console.log(`${ok ? 'pass' : 'FAIL'}  ${what}`)
  if (!ok) problems.push(what)
}

const dir = mkdtempSync(join(process.env.KEYLINE_E2E_OUT ?? tmpdir(), 'kl-nav-'))
const app = await electron.launch({
  executablePath: join(APP, 'node_modules/electron/dist/electron'),
  args: [APP, `--user-data-dir=${dir}`],
  cwd: APP,
})
const page = await app.firstWindow()
page.on('pageerror', (e) => problems.push(`pageerror: ${e.message.slice(0, 200)}`))
await page.setViewportSize({ width: 1440, height: 900 })
await page.waitForTimeout(2000)

const hash = () => page.evaluate(() => location.hash.replace(/^#/, '') || '/')
const go = async (route) => {
  await page.evaluate((r) => {
    location.hash = `#${r}`
  }, route)
  await page.waitForTimeout(500)
}
async function setStyle(navStyle) {
  await page.evaluate(
    (navStyle) =>
      localStorage.setItem(
        'keyline.settings',
        JSON.stringify({
          state: {
            middleC: 3,
            playerName: 'Sam',
            level: 'new',
            calibration: { deviceName: 'MPK mini', low: 48, high: 72, at: new Date().toISOString() },
            onboarded: true,
            inputOffsetMs: 12,
            navStyle,
          },
          version: 2,
        }),
      ),
    navStyle,
  )
  await page.reload()
  await page.waitForTimeout(1500)
  await go('/')
}
const shot = (name) => page.screenshot({ path: join(OUT, `${name}.png`) })

for (const [w, h] of [
  [1440, 900],
  [1100, 720],
]) {
  await page.setViewportSize({ width: w, height: h })
  for (const style of ['classic', 'octave', 'compass']) {
    await setStyle(style)
    await shot(`${style}-${w}-today`)
    await go('/course')
    await shot(`${style}-${w}-course`)
    await go('/')
  }
}

await page.setViewportSize({ width: 1440, height: 900 })

// Octave
await setStyle('octave')
check((await page.locator('nav[aria-label="Main"] a').count()) === 12, 'Octave: twelve keys in the dock')
check(
  (await page.locator('nav[aria-label="Main"] a[aria-current="page"]').getAttribute('aria-keyshortcuts')) ===
    'Alt+1',
  'Octave: Today is the lit key',
)
await page.locator('nav[aria-label="Main"] a', { hasText: 'Theory' }).click()
await page.waitForTimeout(400)
check((await hash()).startsWith('/theory'), 'Octave: clicking Theory goes to /theory')
await page.keyboard.press('Alt+2')
await page.waitForTimeout(400)
check((await hash()) === '/course', 'Octave: Alt+2 goes to the Course')
await go('/')
await page.locator('nav[aria-label="Main"] a[aria-label="Review"]').hover()
await page.waitForTimeout(300)
await shot('octave-1440-black-key-hover')
await page.getByRole('button', { name: 'All screens' }).click()
await page.waitForTimeout(500)
await shot('octave-1440-studio')
check((await page.getByRole('dialog', { name: 'The studio' }).count()) === 1, 'Octave: the studio opens')
await page
  .getByRole('dialog', { name: 'The studio' })
  .getByRole('link', { name: /Achievements/ })
  .click()
await page.waitForTimeout(500)
check((await hash()) === '/achievements', 'Octave: Achievements is reachable from the studio')
check(
  (await page.getByRole('dialog', { name: 'The studio' }).count()) === 0,
  'Octave: choosing a room closes the studio',
)
await page.getByRole('button', { name: 'Open the studio, a map of every screen' }).click()
await page.keyboard.press('Escape')
await page.waitForTimeout(300)
check(
  (await page.getByRole('dialog', { name: 'The studio' }).count()) === 0,
  'Octave: Escape closes the studio',
)

// The jump-to box, in any style
await page.keyboard.press('Control+k')
await page.waitForTimeout(300)
await page.keyboard.type('theo')
await shot('octave-1440-jump')
await page.keyboard.press('Enter')
await page.waitForTimeout(500)
check((await hash()) === '/theory', 'Jump: Ctrl K, "theo", Enter goes to Theory')

// Compass
await setStyle('compass')
await page.getByRole('button', { name: 'Create' }).click()
await page.waitForTimeout(400)
await shot('compass-1440-create-menu')
await page.getByRole('link', { name: /Your film/ }).click()
await page.waitForTimeout(500)
check((await hash()) === '/film', 'Compass: Create, Your film goes to /film')
check(
  (await page.getByRole('button', { name: 'Create' }).getAttribute('aria-current')) === 'page',
  'Compass: Create is the current heading on /film',
)
await page.getByRole('button', { name: 'You' }).click()
await page.keyboard.press('Escape')
await page.waitForTimeout(300)
check((await page.getByRole('dialog', { name: 'You' }).count()) === 0, 'Compass: Escape closes a menu')
await page.getByRole('link', { name: 'Practice', exact: true }).click()
await page.waitForTimeout(400)
check((await hash()) === '/practice', 'Compass: Practice goes straight to its screen')
await page.getByRole('link', { name: 'Settings' }).click()
await page.waitForTimeout(400)
check((await hash()) === '/settings', 'Compass: the gear goes to Settings')

// Settings switches the style
await go('/settings')
await page.locator('label', { hasText: 'Octave' }).click()
await page.waitForTimeout(500)
check(
  (await page.locator('nav[aria-label="Main"] a').count()) === 12,
  'Settings: choosing Octave draws the dock at once',
)
console.log(
  'main scroll',
  await page.evaluate(() => {
    const m = document.querySelector('main')
    return [m.scrollTop, m.scrollHeight, m.clientHeight]
  }),
)
await page.evaluate(() => document.getElementById('navigation')?.scrollIntoView())
await page.waitForTimeout(300)
await shot('settings-navigation')
await page.locator('label', { hasText: 'Classic' }).click()
await page.waitForTimeout(500)
check(
  (await page.locator('nav[aria-label="Main"] a').count()) > 12,
  'Settings: choosing Classic brings the sidebar back',
)

await app.close()
console.log(problems.length ? `\n${problems.length} problem(s):\n${problems.join('\n')}` : '\nall passed')
process.exit(problems.length ? 1 : 0)
