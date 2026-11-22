// Screenshots of every Keyline screen, for a UI audit. `pnpm build` first.
//
//   node e2e/shots.mjs [out]      (default app/e2e/out/ui/before; a relative path is read from the repository root)
//
// Two throw-away profiles: `fresh` (onboarded, no progress, so the empty states show) and `progressed` (seeded as
// sweep.mjs does: two Acts under way, a film, reviews due; and on top of that some theory chapters read, Codex entries
// open, and a progression and a MIDI file saved in My music). Every route is shot at 1440x900 and 1100x720 into
// <out>/<profile>-<width>/<route-slug>.png, the whole scrolling page in one image. At 1440x900 it also shoots open
// states (the New film dialog, the Next Up panel, a chord's theory pop-up) and a session played on the on-screen keys:
// the play view mid-exercise, with hits and a wrong note, and the results after it. The progressed profile adds an
// opened Codex entry, a composed film, the My music import review, the chapter Reward (passed and read), the placement
// result, the Skill Tree node panel and full canvas, the Map of ideas full canvas, and the Wardrobe Title and Effects
// tabs. <out>/manifest.json lists them.
import { createRequire } from 'node:module'

const require = createRequire(
  process.env.KEYLINE_PLAYWRIGHT ??
    '/usr/lib/node_modules/',
)
const { _electron: electron } = require('playwright')

import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'

const APP = new URL('..', import.meta.url).pathname
const REPO = resolve(APP, '..')
const outArg = process.argv[2] ?? 'app/e2e/out/ui/before'
const OUT = isAbsolute(outArg) ? outArg : resolve(REPO, outArg)
mkdirSync(OUT, { recursive: true })

const GROUPS = [
  {
    group: 'home-course',
    routes: ['/', '/course', '/course?tab=keys', '/mission/1.3', '/mission/1.C', '/mission/2.4', '/review'],
  },
  { group: 'play', routes: ['/play', '/play/results', '/practice', '/setup/calibrate', '/welcome'] },
  {
    group: 'theory',
    routes: [
      '/theory',
      '/theory/cc.1',
      '/theory/cc.9',
      '/theory/dt.v1-02.11.05',
      '/theory/glossary',
      '/theory/placement',
      '/theory/deep/I',
      '/theory/graph',
    ],
  },
  { group: 'library', routes: ['/codex', '/orchestra', '/film', '/lab', '/music'] },
  { group: 'you', routes: ['/progress', '/skills', '/achievements', '/wardrobe', '/settings'] },
]
const VIEWPORTS = [
  [1440, 900],
  [1100, 720],
]
/** KEYLINE_SHOTS_ONLY=play (or routes, states, comma separated) shoots only those parts, for a quick re-run. */
const ONLY = process.env.KEYLINE_SHOTS_ONLY?.split(',')
const wants = (part) => !ONLY || ONLY.includes(part)
/** Tallest image a scrolling page is opened out to. */
const MAX_HEIGHT = 9000

const slug = (route) =>
  route
    .replace(/^\//, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'today'

const manifest = { createdAt: new Date().toISOString(), out: OUT, files: [] }
const problems = []

async function launch() {
  const dir = mkdtempSync(join(process.env.KEYLINE_E2E_OUT ?? tmpdir(), 'kl-shots-'))
  const app = await electron.launch({
    executablePath: join(APP, 'node_modules/electron/dist/electron'),
    args: [APP, `--user-data-dir=${dir}`],
    cwd: APP,
  })
  const page = await app.firstWindow()
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message.slice(0, 200)}`))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.waitForTimeout(2000)
  return { app, page, dir }
}

async function seedSettings(page) {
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
}

/** The same progress as sweep.mjs: Act 1 and the start of Act 2, a film with two takes, reviews due. */
async function seedProgress(page) {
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
  const ids = ['1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '1.8', '1.9', '1.C', '2.1', '2.2', '2.3']
  for (const [i, id] of ids.entries())
    for (const d of [`2026-10-2${i % 8}`, '2026-10-30', '2026-11-01'])
      await page.evaluate(
        ([e, id, d]) =>
          window.keyline.progress.record({
            kind: id.endsWith('C') ? 'cue' : 'learn',
            missionId: id,
            stars: 2 + (id.length % 2),
            accuracy: 0.9,
            date: d,
            startedAt: `${d}T10:00:00Z`,
            endedAt: `${d}T10:15:00Z`,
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
  // Theory read: the first Crash Course chapters passed or read, some Deep Theory read (which opens Codex entries).
  // Chapter 12 and Deep Theory's "Consonance and Dissonance" stay unread, for the chapter Reward states.
  await page.evaluate(async () => {
    const today = new Date().toLocaleDateString('en-CA')
    const p = window.keyline.progress
    for (const id of ['cc.1', 'cc.2', 'cc.3', 'cc.4']) await p.theory(id, 'passed', 1, today, 30)
    await p.theory('cc.5', 'read', 0.5, today, 30)
    for (const id of ['dt.v1-02.01', 'dt.v1-03.01', 'dt.v1-04.02', 'dt.v1-05.11', 'dt.v1-05.15'])
      await p.theory(id, 'read', null, today, 30)
    await p.unlockCodex(['borrowed-iv', 'heroic-lift', 'bright-surprise', 'picardy'], today)
  })
}

/** A small MIDI file: sixteen bars in D minor at 96 BPM, a flute tune over piano chords and a bass line. */
function midiFile() {
  const u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
  const vlq = (n) => {
    const out = [n & 0x7f]
    for (let v = n >> 7; v > 0; v >>= 7) out.unshift((v & 0x7f) | 0x80)
    return out
  }
  const text = (type, s) => [0xff, type, s.length, ...[...s].map((c) => c.charCodeAt(0))]
  const PPQ = 480
  /** Events as [tick, order, bytes]; at the same tick a note ends before the next begins. */
  const track = (events) => {
    const data = []
    let last = 0
    for (const [tick, , bytes] of events.sort((a, b) => a[0] - b[0] || a[1] - b[1])) {
      data.push(...vlq(tick - last), ...bytes)
      last = tick
    }
    data.push(0, 0xff, 0x2f, 0)
    return [0x4d, 0x54, 0x72, 0x6b, ...u32(data.length), ...data]
  }
  const part = (name, channel, program, notes) => {
    const ev = [
      [0, 0, text(0x03, name)],
      [0, 0, [0xc0 | channel, program]],
    ]
    for (const [midi, beat, beats] of notes) {
      ev.push([beat * PPQ, 2, [0x90 | channel, midi, 84]])
      ev.push([(beat + beats) * PPQ, 1, [0x80 | channel, midi, 0]])
    }
    return track(ev)
  }
  const phrase = [
    [74, 77, 81, 77],
    [70, 74, 77, 74],
    [69, 72, 77, 72],
    [67, 72, 76, 72],
    [74, 77, 81, 82],
    [81, 77, 74, 70],
    [69, 72, 77, 76],
    [74],
  ]
  // Sixteen bars: the phrase twice, so the file splits into sections and the second one repeats the first.
  const tune = [...phrase, ...phrase].flatMap((bar, b) =>
    bar.map((m, i) => [m, b * 4 + i * (4 / bar.length), 4 / bar.length]),
  )
  const chords = [
    [62, 65, 69],
    [62, 65, 70],
    [60, 65, 69],
    [60, 64, 67],
  ]
  const bass = [38, 34, 41, 36]
  const bars = [...Array(16).keys()]
  const conductor = track([
    [0, 0, text(0x03, 'Night drive')],
    [0, 0, [0xff, 0x51, 3, 0x09, 0x89, 0x68]], // 625,000 microseconds a beat: 96 BPM
    [0, 0, [0xff, 0x58, 4, 4, 2, 24, 8]],
    [0, 0, [0xff, 0x59, 2, 0xff, 1]], // one flat, minor
  ])
  const bytes = [
    ...[0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, 4, PPQ >> 8, PPQ & 255],
    ...conductor,
    ...part('Flute', 0, 73, tune),
    ...part(
      'Piano',
      1,
      0,
      // A left-hand root under right-hand chords: wider than 25 keys, so it comes in as passes.
      bars.flatMap((b) => [[bass[b % 4], b * 4, 4], ...chords[b % 4].map((m) => [m, b * 4, 4])]),
    ),
    ...part(
      'Bass',
      2,
      32,
      bars.flatMap((b) => [
        [bass[b % 4], b * 4, 2],
        [bass[b % 4] + 7, b * 4 + 2, 2],
      ]),
    ),
  ]
  return Buffer.from(bytes)
}

const MIDI_FILE = { name: 'Night drive.mid', mimeType: 'audio/midi', buffer: midiFile() }

/** Opens the MIDI file in My music, so its import review shows. */
async function importMidi(page) {
  await go(page, '/music')
  await page.locator('#midi-file').setInputFiles(MIDI_FILE)
  await page.locator('[data-import-review]').waitFor({ timeout: 5000 })
  await settle(page, 500)
}

/** My music through its own controls, as a player would: the example progression and the MIDI file, both saved. */
async function seedLibrary(page) {
  await go(page, '/music')
  await page.getByRole('button', { name: 'Save for later', exact: true }).click({ timeout: 5000 })
  await settle(page, 400)
  await importMidi(page)
  await page.getByRole('button', { name: 'Save to my music', exact: true }).click({ timeout: 5000 })
  await settle(page, 600)
  const pieces = await page.evaluate(
    async () => (await window.keyline.progress.load(new Date().toLocaleDateString('en-CA'))).pieces.length,
  )
  if (pieces < 2) problems.push(`progressed: My music has ${pieces} pieces saved, expected 2`)
}

async function settle(page, ms = 900) {
  await page.waitForTimeout(ms)
  await page.evaluate(async () => {
    await document.fonts?.ready
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  })
}

async function go(page, route) {
  await page.evaluate((r) => {
    // Bringing a term into view can scroll the document itself, which the next full-page shot would carry.
    document.scrollingElement?.scrollTo(0, 0)
    location.hash = `#${r}`
  }, route)
  await settle(page)
}

/** What a reader would see: the text on screen, so an empty capture is caught. */
// biome-ignore lint/performance/useDomNodeTextContent: only rendered text counts here
const textLength = (page) => page.evaluate(() => (document.body.innerText || '').trim().length)

async function save(page, file, entry, { full = true } = {}) {
  mkdirSync(dirname(file), { recursive: true })
  const vp = page.viewportSize()
  let height = vp.height
  if (full) {
    // The shell scrolls inside <main> (the play results inside their own panel), so a full-page shot is taken by
    // opening the window out to the content of the largest scroller.
    const extra = await page.evaluate(() => {
      const scrollers = [...document.querySelectorAll('body *')].filter((el) => {
        const y = getComputedStyle(el).overflowY
        return (
          (y === 'auto' || y === 'scroll') &&
          el.scrollHeight > el.clientHeight + 1 &&
          el.clientHeight > innerHeight / 2
        )
      })
      const area = (el) => el.clientWidth * el.clientHeight
      const m = scrollers.sort((a, b) => area(b) - area(a))[0]
      return m ? m.scrollHeight - m.clientHeight : 0
    })
    if (extra > 0) {
      height = Math.min(MAX_HEIGHT, vp.height + extra)
      await page.setViewportSize({ width: vp.width, height })
      await settle(page, 400)
    }
  }
  const text = await textLength(page)
  await page.screenshot({ path: file, fullPage: full, animations: 'disabled' })
  if (height !== vp.height) {
    await page.setViewportSize(vp)
    await settle(page, 200)
  }
  const bytes = statSync(file).size
  const blank = bytes < 8000 || text < 10
  if (blank) problems.push(`blank? ${relative(OUT, file)} (${bytes} bytes, ${text} chars)`)
  manifest.files.push({
    file: relative(OUT, file),
    ...entry,
    size: { width: vp.width, height: vp.height, capturedHeight: height },
    bytes,
    textChars: text,
    blank,
  })
}

async function routes(page, profile) {
  for (const [w, h] of VIEWPORTS) {
    await page.setViewportSize({ width: w, height: h })
    for (const { group, routes } of GROUPS)
      for (const route of routes) {
        await go(page, route)
        await save(page, join(OUT, `${profile}-${w}`, `${slug(route)}.png`), {
          route,
          group,
          profile,
          state: 'default',
        })
        await page.keyboard.press('Escape').catch(() => {})
      }
  }
}

/** Open states at 1440x900: a dialog, the Next Up panel, a chord's pop-up. */
async function states(page, profile) {
  await page.setViewportSize({ width: 1440, height: 900 })
  const dir = join(OUT, `${profile}-1440`)

  await go(page, '/film')
  const newFilm = page.getByRole('button', { name: 'New film', exact: true })
  if (await newFilm.count()) {
    await newFilm.first().click()
    await settle(page, 700)
    await save(
      page,
      join(dir, 'film--new-film-dialog.png'),
      {
        route: '/film',
        group: 'library',
        profile,
        state: 'new-film-dialog',
      },
      { full: false },
    )
    await page.keyboard.press('Escape')
  } else problems.push(`${profile}: no New film button`)

  await go(page, '/')
  const ring = page.locator('button[aria-label^="Next up:"]')
  if (await ring.count()) {
    await ring.first().click()
    await settle(page, 600)
    await save(
      page,
      join(dir, 'today--next-up-open.png'),
      {
        route: '/',
        group: 'home-course',
        profile,
        state: 'next-up-open',
      },
      { full: false },
    )
    await page.keyboard.press('Escape')
  } else problems.push(`${profile}: no Next Up ring`)

  // A chord symbol in the chord-symbols chapter, else the first term on the page that explains itself.
  const chord = /^[A-G][#b♯♭]?(m|maj|min|dim|aug|sus|add|°|ø|\+|\d|\/)/
  let found
  for (const route of ['/theory/cc.9', '/theory/cc.1', '/theory/glossary']) {
    await go(page, route)
    found = await page.evaluate((src) => {
      const re = new RegExp(src)
      const all = [...document.querySelectorAll('main button.cursor-help')].filter(
        (b) => b.getBoundingClientRect().width > 0,
      )
      const b = all.find((x) => re.test(x.textContent.trim())) ?? all[0]
      if (!b) return null
      for (const x of all) x.removeAttribute('data-shot')
      b.setAttribute('data-shot', 'term')
      return b.textContent.trim()
    }, chord.source)
    if (found) {
      const term = page.locator('[data-shot=term]')
      await term.scrollIntoViewIfNeeded()
      await settle(page, 300)
      await term.focus()
      await settle(page, 500)
      await save(
        page,
        join(dir, `${slug(route)}--term-popover.png`),
        {
          route,
          group: 'theory',
          profile,
          state: `term-popover:${found}`,
        },
        { full: false },
      )
      await term.blur()
      break
    }
  }
  if (!found) problems.push(`${profile}: no theory term to open`)

  if (profile === 'progressed') await progressedStates(page, profile)
}

/** The right answer to every Crash Course choice question, by its prompt. */
const CHOICE_ANSWERS = new Map(
  JSON.parse(readFileSync(join(APP, 'src/renderer/src/content/theory/generated/crash.json'), 'utf8')).flatMap(
    (c) => c.questions.filter((q) => q.kind === 'choice').map((q) => [q.prompt, q.answer]),
  ),
)

/** Answers each choice question on screen that is still open, correctly. Returns how many it answered. */
async function answerChoices(page) {
  const sets = page.locator('main fieldset:has(> legend)')
  let answered = 0
  for (let i = 0; i < (await sets.count()); i++) {
    const set = sets.nth(i)
    const answer = CHOICE_ANSWERS.get((await set.locator('legend').textContent())?.trim())
    const option = set.locator(':scope > button').nth(answer ?? 0)
    if (answer === undefined || !(await option.isEnabled())) continue
    await option.click()
    answered++
    await page.waitForTimeout(120)
  }
  return answered
}

/** Runs one state's steps; a failure is noted and the next state goes on. */
async function attempt(profile, state, steps) {
  try {
    await steps()
  } catch (e) {
    const why = String(e.message ?? e).split('\n')[0]
    problems.push(`${profile}: ${state} failed: ${why.slice(0, 200)}`)
  }
}

/** The states only a player with progress reaches, at 1440x900. */
async function progressedStates(page, profile) {
  const dir = join(OUT, `${profile}-1440`)
  const shot = (file, route, group, state, full = true) =>
    save(page, join(dir, `${file}.png`), { route, group, profile, state }, { full })

  await attempt(profile, 'codex-entry', async () => {
    await go(page, '/codex?entry=picardy')
    await shot('codex--entry-open', '/codex?entry=picardy', 'library', 'codex-entry-open')
  })

  await attempt(profile, 'film-composed', async () => {
    await go(page, '/film')
    await page.getByRole('button', { name: 'The Silver Road', exact: true }).click({ timeout: 5000 })
    await settle(page, 1200)
    await shot('film--composed', '/film', 'library', 'composed-film')
  })

  await attempt(profile, 'import-review', async () => {
    await importMidi(page)
    await shot('music--import-review', '/music', 'library', 'import-review')
    await page.getByRole('button', { name: 'Discard', exact: true }).click({ timeout: 5000 })
  })

  // Chapter 12's questions are all chosen, so every one can be answered right and the chapter passes.
  await attempt(profile, 'chapter-reward-passed', async () => {
    await go(page, '/theory/cc.12')
    if (!(await answerChoices(page))) throw new Error('no questions to answer in cc.12')
    const reward = page.getByText(/^Chapter passed:/)
    await reward.waitFor({ timeout: 5000 })
    await reward.scrollIntoViewIfNeeded()
    await settle(page, 600)
    await shot('theory-cc-12--reward-passed', '/theory/cc.12', 'theory', 'chapter-reward-passed', false)
  })

  await attempt(profile, 'chapter-reward-read', async () => {
    await go(page, '/theory/dt.v1-02.02')
    await page.getByRole('button', { name: 'I’ve read this', exact: true }).click({ timeout: 5000 })
    const reward = page.getByText('You’ve read this chapter.')
    await reward.waitFor({ timeout: 5000 })
    await reward.scrollIntoViewIfNeeded()
    await settle(page, 600)
    await shot(
      'theory-dt-v1-02-02--reward-read',
      '/theory/dt.v1-02.02',
      'theory',
      'chapter-reward-read',
      false,
    )
  })

  // Choice questions answered right; keyboard questions "I'm not sure", since no keyboard is connected.
  await attempt(profile, 'placement-result', async () => {
    await go(page, '/theory/placement')
    const back = page.getByRole('button', { name: 'Back to Theory', exact: true })
    for (let n = 0; n < 40 && !(await back.count()); n++) {
      if (!(await answerChoices(page)))
        await page.getByRole('button', { name: 'I’m not sure', exact: true }).first().click({ timeout: 5000 })
      await page.getByRole('button', { name: /^(Next question|Finish)$/ }).click({ timeout: 5000 })
      await page.waitForTimeout(200)
    }
    await back.waitFor({ timeout: 5000 })
    await settle(page, 600)
    await shot('theory-placement--result', '/theory/placement', 'theory', 'placement-result')
  })

  await attempt(profile, 'skill-node-panel', async () => {
    await go(page, '/skills?focus=diatonic.triads')
    await settle(page, 600)
    await shot('skills--node-panel', '/skills?focus=diatonic.triads', 'you', 'node-panel')
    await page.getByRole('button', { name: 'Open the full canvas', exact: true }).click({ timeout: 5000 })
    await settle(page, 1200)
    await shot('skills--full-canvas', '/skills?focus=diatonic.triads', 'you', 'full-canvas-node', false)
    await page.keyboard.press('Escape')
  })

  for (const [route, file, state] of [
    ['/theory/graph', 'theory-graph--full-canvas', 'full-canvas'],
    ['/theory/graph?focus=dt.v1-05.11', 'theory-graph--full-canvas-chapter', 'full-canvas-chapter'],
  ])
    await attempt(profile, state, async () => {
      // Through another page, so the map mounts afresh and reads its focus.
      await go(page, '/theory')
      await go(page, route)
      await page.getByRole('button', { name: 'Open the full canvas', exact: true }).click({ timeout: 5000 })
      await settle(page, 1500)
      await shot(file, route, 'theory', state, false)
      await page.keyboard.press('Escape')
      await settle(page, 300)
    })

  for (const tab of ['Title', 'Effects'])
    await attempt(profile, `wardrobe-${tab}`, async () => {
      await go(page, '/wardrobe')
      await page
        .locator('fieldset[aria-label="Slot"]')
        .getByRole('button', { name: tab, exact: true })
        .click({ timeout: 5000 })
      await settle(page, 600)
      await shot(`wardrobe--${tab.toLowerCase()}`, '/wardrobe', 'you', `wardrobe-${tab.toLowerCase()}`)
    })
}

/** The on-screen keys the play view lights for the current step, as viewport points. */
const litKeys = (page) =>
  page.evaluate(() => {
    const keys = [...document.querySelectorAll('[data-keyboard=playable] [data-key]')]
    return (
      keys
        .map((k, i) => ({ k, i }))
        // A target key is outlined in its role's colour (Keyboard's keyClasses); a played one is filled instead.
        .filter(({ k }) => k.className.includes('inset_0_0_0_2px_var(--role)'))
        .map(({ k, i }) => {
          const b = k.getBoundingClientRect()
          const black = b.height < k.parentElement.getBoundingClientRect().height * 0.8
          return { i, x: b.left + b.width / 2, y: b.top + b.height * (black ? 0.5 : 0.85) }
        })
    )
  })

const allKeys = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('[data-keyboard=playable] [data-key]')].map((k, i) => {
      const b = k.getBoundingClientRect()
      const black = b.height < k.parentElement.getBoundingClientRect().height * 0.8
      return { i, black, x: b.left + b.width / 2, y: b.top + b.height * (black ? 0.5 : 0.85) }
    }),
  )

async function tap(page, { x, y }) {
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.waitForTimeout(120)
  await page.mouse.up()
  await page.waitForTimeout(160)
}

/** A chord: every key down at once, through touch points, since the mouse holds only one key. */
async function chord(page, cdp, points) {
  const touchPoints = points.map((p, id) => ({ x: p.x, y: p.y, id }))
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
  await page.waitForTimeout(150)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(180)
}

async function playStep(page, cdp) {
  const lit = await litKeys(page)
  if (lit.length === 1) await tap(page, lit[0])
  else if (lit.length > 1) await chord(page, cdp, lit)
  return lit.length
}

/** A mission played on the on-screen keys: shot mid-exercise, then played out to the results. */
async function play(page, profile) {
  await page.setViewportSize({ width: 1440, height: 900 })
  const dir = join(OUT, `${profile}-1440`)
  const cdp = await page.context().newCDPSession(page)

  let started = false
  for (const id of ['1.2', '1.1', '2.1', '1.4']) {
    await go(page, `/mission/${id}`)
    for (const name of ['Prove it', 'Start mission', 'Play again']) {
      const b = page.getByRole('button', { name, exact: true })
      if ((await b.count()) && (await b.first().isEnabled())) {
        await b.first().click()
        started = true
        break
      }
    }
    if (started) {
      manifest.played ??= {}
      manifest.played[profile] = `mission ${id}`
      break
    }
  }
  if (!started) {
    // A new player has no mission open yet (1.1 waits on its chapter): Today's "Find any note" task starts one.
    await go(page, '/')
    const task = page
      .locator('main div.flex.items-start')
      .filter({ hasText: 'Find any note' })
      .last()
      .getByRole('button', { name: /XP$/ })
    if (await task.count()) {
      await task.first().click()
      started = true
      manifest.played ??= {}
      manifest.played[profile] = 'daily task: Find any note'
    }
  }
  if (!started) {
    problems.push(`${profile}: could not start a mission`)
    return
  }
  await settle(page, 900)
  const onScreen = page.getByRole('button', { name: 'Use the on-screen keys' })
  if (await onScreen.count()) {
    await onScreen.click()
    await settle(page, 700)
  }

  // Three right notes, one wrong one, one more right: the lane has hits and a miss.
  for (let n = 0; n < 3; n++) await playStep(page, cdp)
  const lit = await litKeys(page)
  const keys = await allKeys(page)
  const wrong = keys.find(
    (k) => !k.black && !lit.some((l) => l.i === k.i) && Math.abs(k.i - (lit[0]?.i ?? 0)) > 3,
  )
  if (wrong) await tap(page, wrong)
  await playStep(page, cdp)
  await settle(page, 400)
  await save(
    page,
    join(dir, 'play--mid-exercise.png'),
    {
      route: '/play',
      group: 'play',
      profile,
      state: 'mid-exercise',
    },
    { full: false },
  )

  // Play it out: the lit keys, Enter on each summary, until the results open.
  for (let step = 0; step < 400; step++) {
    const hash = await page.evaluate(() => location.hash)
    if (hash.startsWith('#/play/results')) break
    if (!hash.startsWith('#/play')) {
      problems.push(`${profile}: left the play view for ${hash}`)
      return
    }
    const n = await playStep(page, cdp)
    if (!n) {
      await page.keyboard.press('Enter')
      await page.waitForTimeout(500)
    }
  }
  if (!(await page.evaluate(() => location.hash)).startsWith('#/play/results')) {
    problems.push(`${profile}: never reached the results`)
    return
  }
  await settle(page, 2500)
  // A first result can open a celebration over the page; it is shot too, then closed.
  const overlay = await page.evaluate(() => Boolean(document.querySelector('[role=dialog]')))
  if (overlay) {
    await save(
      page,
      join(dir, 'play-results--celebration.png'),
      {
        route: '/play/results',
        group: 'play',
        profile,
        state: 'results-celebration',
      },
      { full: false },
    )
    await page.keyboard.press('Escape')
    await settle(page, 800)
  }
  await save(page, join(dir, 'play-results--after-session.png'), {
    route: '/play/results',
    group: 'play',
    profile,
    state: 'results-after-session',
  })
}

for (const profile of process.env.KEYLINE_SHOTS_PROFILE?.split(',') ?? ['fresh', 'progressed']) {
  const { app, page, dir } = await launch()
  try {
    await seedSettings(page)
    if (profile === 'progressed') await seedProgress(page)
    await page.reload()
    await page.waitForTimeout(1800)
    if (profile === 'progressed') await attempt(profile, 'my-music-seed', () => seedLibrary(page))
    if (wants('routes')) await routes(page, profile)
    if (wants('states')) await states(page, profile)
    if (wants('play')) await play(page, profile)
  } finally {
    await app.close()
    rmSync(dir, { recursive: true, force: true })
  }
}

manifest.problems = problems
writeFileSync(join(OUT, ONLY ? 'manifest.partial.json' : 'manifest.json'), JSON.stringify(manifest, null, 1))
for (const p of problems) console.log(p)
console.log(
  `${manifest.files.length} screenshots, ${problems.length} problems -> ${join(OUT, ONLY ? 'manifest.partial.json' : 'manifest.json')}`,
)
