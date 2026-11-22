import { createRequire } from 'node:module'

const require = createRequire(
  process.env.KEYLINE_PLAYWRIGHT ??
    '/usr/lib/node_modules/',
)
const { _electron: electron } = require('playwright')

import { mkdtempSync, writeFileSync } from 'node:fs'

const SP = process.env.KEYLINE_E2E_OUT ?? '/tmp'
const mode = process.argv[2] // layout | monkey
const dir = mkdtempSync(`${SP}/ud-`)
const app = await electron.launch({
  executablePath: new URL('../node_modules/electron/dist/electron', import.meta.url).pathname,
  args: [new URL('..', import.meta.url).pathname, `--user-data-dir=${dir}`],
  cwd: new URL('..', import.meta.url).pathname,
})
const page = await app.firstWindow()
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message.slice(0, 200)}`))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console.error: ${m.text().slice(0, 200)}`)
})
await page.setViewportSize({ width: 1440, height: 900 })
await page.waitForTimeout(2000)
await page.evaluate(() =>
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
      },
      version: 2,
    }),
  ),
)
const mk = (skills) => ({
  skills,
  hits: 8,
  wrongNotes: 0,
  missed: 0,
  clean: true,
  firstTryClean: true,
  tempo: false,
  legatoBreaks: 0,
  rating: 'good',
  attempts: 1,
})
for (const [i, id] of [
  '1.1',
  '1.2',
  '1.3',
  '1.4',
  '1.5',
  '1.6',
  '1.7',
  '1.8',
  '1.9',
  '1.C',
  '2.1',
  '2.2',
  '2.3',
].entries())
  for (const d of ['2026-10-2' + (i % 8), '2026-10-30', '2026-11-01'])
    await page.evaluate(
      ([e, id, d]) =>
        window.keyline.progress.record({
          kind: id.endsWith('C') ? 'cue' : 'learn',
          missionId: id,
          stars: 2 + (id.length % 2),
          accuracy: 0.9,
          date: d,
          startedAt: d + 'T10:00:00Z',
          endedAt: d + 'T10:15:00Z',
          goalMinutes: 30,
          exercises: [e],
        }),
      [
        mk([
          'scale.major@C',
          'diatonic.triads@C',
          'progression.I-V-vi-IV@C',
          'touch.velocity',
          'rhythm.pulse@C',
        ]),
        id,
        d,
      ],
    )
await page.evaluate(async () => {
  const n = (midi, start, dur) => ({ midi, start, dur, velocity: 80 })
  await window.keyline.film.save({
    reel: '1',
    slot: 'opening',
    tempo: 72,
    score: 0.7,
    notes: [n(64, 0, 2), n(67, 2, 2)],
  })
  await window.keyline.film.save({
    reel: '1',
    slot: 'pass:0',
    tempo: 72,
    score: 1,
    notes: [n(48, 0, 4), n(53, 4, 4)],
  })
  await window.keyline.film.createProject({
    title: 'The Silver Road',
    params: { genre: 'fantasy', mood: 'wonder', tonic: 2, reels: 4, seed: 5 },
  })
})
await page.reload()
await page.waitForTimeout(1800)
const routes = [
  '/',
  '/course',
  '/course?tab=keys',
  '/mission/1.3',
  '/mission/1.C',
  '/mission/2.4',
  '/practice',
  '/theory',
  '/theory/cc.1',
  '/theory/cc.9',
  '/theory/dt.v1-02.11.05',
  '/theory/glossary',
  '/theory/placement',
  '/theory/deep/I',
  '/review',
  '/codex',
  '/music',
  '/progress',
  '/achievements',
  '/orchestra',
  '/film',
  '/skills',
  '/lab',
  '/theory/graph',
  '/wardrobe',
  '/settings',
  '/setup/calibrate',
  '/welcome',
]
const out = []

if (mode === 'layout') {
  for (const [w, h] of [
    [1100, 720],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width: w, height: h })
    for (const r of routes) {
      errors.length = 0
      await page.evaluate((r) => {
        location.hash = '#' + r
      }, r)
      await page.waitForTimeout(900)
      const res = await page.evaluate(() => {
        const vis = (el) => {
          const b = el.getBoundingClientRect()
          const cs = getComputedStyle(el)
          return (
            b.width > 0 &&
            b.height > 0 &&
            cs.visibility !== 'hidden' &&
            cs.display !== 'none' &&
            cs.opacity !== '0'
          )
        }
        const lum = (c) => {
          const f = (v) => {
            v /= 255
            return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
          }
          return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
        }
        const parse = (s) => {
          const m = s.match(/rgba?\(([^)]+)\)/)
          if (!m) return null
          const p = m[1]
            .split(/[ ,/]+/)
            .filter(Boolean)
            .map(Number)
          return [p[0], p[1], p[2], p[3] ?? 1]
        }
        const bgOf = (el) => {
          let e = el
          const acc = [12, 14, 20]
          const stack = []
          while (e) {
            const c = parse(getComputedStyle(e).backgroundColor)
            if (c && c[3] > 0) {
              stack.push(c)
              if (c[3] >= 0.99) break
            }
            e = e.parentElement
          }
          let base = [12, 14, 20]
          for (const c of stack.reverse()) base = base.map((v, i) => v * (1 - c[3]) + c[i] * c[3])
          return base
        }
        const r = {}
        r.hscroll = document.documentElement.scrollWidth > innerWidth + 1
        r.mainOverflowX = (() => {
          const m = document.querySelector('main')
          return m ? m.scrollWidth > m.clientWidth + 1 : false
        })()
        // clipped text
        r.clipped = [...document.querySelectorAll('body *')]
          .filter(
            (el) =>
              vis(el) &&
              el.children.length === 0 &&
              el.textContent.trim().length > 2 &&
              el.scrollWidth > el.clientWidth + 2 &&
              !['visible'].includes(getComputedStyle(el).overflowX) &&
              getComputedStyle(el).textOverflow !== 'ellipsis',
          )
          .map((el) => el.textContent.trim().slice(0, 40))
        // text overflowing its parent card horizontally (visible overflow)
        r.spill = [...document.querySelectorAll('body *')]
          .filter((el) => {
            if (!vis(el) || el.children.length) return false
            const b = el.getBoundingClientRect()
            const p = el.closest('section, aside, article, [class*=rounded]')
            if (!p || p === el) return false
            const pb = p.getBoundingClientRect()
            return (
              el.textContent.trim().length > 1 &&
              (b.right > pb.right + 2 || b.left < pb.left - 2) &&
              getComputedStyle(p).overflow === 'visible' &&
              pb.width > 0
            )
          })
          .map((el) => el.textContent.trim().slice(0, 40))
          .slice(0, 4)
        // overlapping interactive elements
        const inter = [...document.querySelectorAll('button, a[href], input, select, textarea')].filter(vis)
        const ov = []
        for (let i = 0; i < inter.length && ov.length < 4; i++)
          for (let j = i + 1; j < inter.length; j++) {
            const a = inter[i].getBoundingClientRect()
            const b = inter[j].getBoundingClientRect()
            const w = Math.min(a.right, b.right) - Math.max(a.left, b.left)
            const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
            if (
              w > 4 &&
              h > 4 &&
              !inter[i].contains(inter[j]) &&
              !inter[j].contains(inter[i]) &&
              !inter[i].closest('[class*=absolute]') &&
              !inter[j].closest('[class*=absolute]')
            ) {
              ov.push(
                `${(inter[i].textContent || inter[i].getAttribute('aria-label') || '').trim().slice(0, 20)} x ${(inter[j].textContent || inter[j].getAttribute('aria-label') || '').trim().slice(0, 20)}`,
              )
              break
            }
          }
        r.overlap = ov
        // contrast
        const low = new Map()
        for (const el of document.querySelectorAll('body *')) {
          if (!vis(el)) continue
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)
          if (!own) continue
          const cs = getComputedStyle(el)
          const fg = parse(cs.color)
          if (!fg) continue
          const bg = bgOf(el)
          const fgc = fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]))
          const L1 = lum(fgc)
          const L2 = lum(bg)
          const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)
          const size = parseFloat(cs.fontSize)
          const large = size >= 24 || (size >= 18.5 && Number(cs.fontWeight) >= 700)
          const need = large ? 3 : 4.5
          if (ratio < need && el.closest('[disabled], [aria-disabled=true]') === null) {
            const k = `${cs.color}|${Math.round(bg[0])},${Math.round(bg[1])},${Math.round(bg[2])}`
            if (!low.has(k))
              low.set(k, {
                ratio: Math.round(ratio * 100) / 100,
                size,
                text: el.textContent.trim().slice(0, 30),
              })
          }
        }
        r.lowContrast = [...low.values()].slice(0, 5)
        r.brokenImages = [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).length
        return r
      })
      out.push({ w, route: r, errors: [...errors], ...res })
    }
  }
}

if (mode === 'monkey') {
  // Buttons and links that leave the app (the file manager, the browser) are never clicked.
  const deny =
    /reset|delete|restore|backup|remove|clear|import|choose|drop|quit|new film|surprise|shuffle|save as preset|measure|check my timing|run the welcome|skip set-up|already know|open the|show the/i
  for (const r of routes) {
    await page.evaluate((r) => {
      location.hash = '#' + r
    }, r)
    await page.waitForTimeout(700)
    const labels = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          'main button:not([disabled]), main a[href]:not([href^="http"]), aside button:not([disabled])',
        ),
      ]
        .filter((el) => {
          const b = el.getBoundingClientRect()
          return b.width > 0 && b.height > 0
        })
        .map((el, i) => ({
          i,
          t: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
        }))
        .slice(0, 45),
    )
    let clicks = 0
    for (const { i, t } of labels) {
      if (deny.test(t)) continue
      errors.length = 0
      const before = await page.evaluate(() => location.hash)
      try {
        const els = await page.$$(
          'main button:not([disabled]), main a[href]:not([href^="http"]), aside button:not([disabled])',
        )
        const el = els[i]
        if (!el) continue
        await el.click({ timeout: 1500, force: false }).catch(() => {})
        await page.waitForTimeout(250)
      } catch {}
      clicks++
      const after = await page.evaluate(() => location.hash)
      const alert = await page.evaluate(
        () => document.querySelector('[role=alert]')?.textContent.slice(0, 60) ?? null,
      )
      if (errors.length || alert) out.push({ route: r, click: t, errors: [...errors], alert })
      // stop any film/audio, close dialogs, go back
      await page.keyboard.press('Escape').catch(() => {})
      if (after !== before || (await page.evaluate(() => location.hash)) !== '#' + r) {
        await page.evaluate((r) => {
          location.hash = '#' + r
        }, r)
        await page.waitForTimeout(500)
      }
    }
    out.push({ route: r, clicked: clicks })
  }
}
writeFileSync(`${SP}/${mode}.json`, JSON.stringify(out, null, 1))
await app.close()
console.log('done', mode, out.length)
