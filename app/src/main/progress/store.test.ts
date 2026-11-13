// @vitest-environment node
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, describe, expect, it } from 'vitest'
import type { ExerciseRecord, SessionRecord } from '../../shared/progress'
import { ProgressStore } from './store'

let store: ProgressStore | undefined
afterEach(() => store?.close())

const ex = (over: Partial<ExerciseRecord> = {}): ExerciseRecord => ({
  skills: ['scale.major@C'],
  hits: 8,
  wrongNotes: 0,
  missed: 0,
  clean: true,
  firstTryClean: true,
  tempo: false,
  legatoBreaks: 0,
  rating: 'good',
  attempts: 1,
  ...over,
})

const session = (over: Partial<SessionRecord> = {}): SessionRecord => ({
  kind: 'learn',
  missionId: '1.6',
  missionItems: 1,
  stars: 3,
  accuracy: 1,
  date: '2026-10-31',
  startedAt: '2026-10-31T18:00:00.000Z',
  endedAt: '2026-10-31T18:12:00.000Z',
  goalMinutes: 30,
  exercises: [ex()],
  ...over,
})

describe('ProgressStore', () => {
  it('records a session: stars, skills, XP, day stats and achievements', () => {
    store = new ProgressStore(':memory:')
    const out = store.recordSession(session(), new Date('2026-10-31T18:12:00Z'))
    expect(out.snapshot.missions['1.6']?.stars).toBe(3)
    expect(out.snapshot.skills['scale.major@C']?.tier).toBe('bronze')
    expect(out.tierUps).toEqual([{ skill: 'scale.major@C', from: null, to: 'bronze' }])
    expect(out.xpGained).toBe(120 + 3 * 40)
    expect(out.snapshot.xp).toBe(out.xpGained)
    expect(out.snapshot.days['2026-10-31']?.minutes).toBeCloseTo(12)
    expect(out.achievements).toEqual(expect.arrayContaining(['first-notes', 'clean-sheet']))
    expect(out.snapshot.skills['scale.major@C']?.due).toBeTruthy()
  })

  it('keeps the best stars and never lowers a tier', () => {
    store = new ProgressStore(':memory:')
    store.recordSession(session())
    const out = store.recordSession(
      session({ stars: 1, exercises: [ex({ clean: false, wrongNotes: 3, rating: 'again' })] }),
    )
    expect(out.snapshot.missions['1.6']?.stars).toBe(3)
    expect(out.snapshot.missions['1.6']?.attempts).toBe(2)
    expect(out.snapshot.skills['scale.major@C']?.tier).toBe('bronze')
    expect(out.snapshot.skills['scale.major@C']?.lapses).toBeGreaterThanOrEqual(0)
  })

  it('reaches silver on three different days and gold at tempo', () => {
    store = new ProgressStore(':memory:')
    for (const date of ['2026-10-29', '2026-10-30', '2026-10-31']) store.recordSession(session({ date }))
    expect(store.snapshot().skills['scale.major@C']?.tier).toBe('silver')
    const tempo = ex({ tempo: true, onTime: 0.95 })
    store.recordSession(session({ exercises: [tempo] }))
    const out = store.recordSession(session({ exercises: [tempo] }))
    expect(out.snapshot.skills['scale.major@C']?.tier).toBe('gold')
    expect(out.tierUps.at(-1)?.to).toBe('gold')
  })

  it('completes a mission through Prove it only at the two-star standard', () => {
    store = new ProgressStore(':memory:')
    store.recordSession(session({ missionId: '1.2', proveIt: true, stars: 1 }))
    expect(store.snapshot().missions['1.2']?.stars).toBe(0)
    store.recordSession(session({ missionId: '1.2', proveIt: true, stars: 3 }))
    expect(store.snapshot().missions['1.2']).toMatchObject({ stars: 2, testedOut: true })
  })

  it('pays a daily task once', () => {
    store = new ProgressStore(':memory:')
    store.setDailyTasks('2026-10-31', [
      { id: 'review', kind: 'review', title: 'Review', detail: '', skills: [], xp: 50, done: false },
    ])
    const first = store.recordSession(session({ kind: 'review', missionId: undefined, taskId: 'review' }))
    const second = store.recordSession(session({ kind: 'review', missionId: undefined, taskId: 'review' }))
    expect(first.snapshot.dailyTasks?.tasks[0]?.done).toBe(true)
    expect(second.xpGained).toBeLessThan(first.xpGained)
  })

  it('imports legacy progress once, and backs up and restores', () => {
    store = new ProgressStore(':memory:')
    store.importLegacy({
      missions: { '1.1': { stars: 3, bestAccuracy: 1, attempts: 1, lastPlayed: '2026-10-30' } },
      skills: {
        'geo.findNotes': { attempts: 3, clean: 3, cleanDays: ['2026-10-30'], lastPlayed: '2026-10-30' },
      },
      chapters: [1],
    })
    expect(store.snapshot().missions['1.1']?.stars).toBe(3)
    expect(store.snapshot().skills['geo.findNotes']?.tier).toBe('bronze')
    store.recordSession(session())
    const backup = store.exportAll()
    store.reset()
    expect(store.isEmpty()).toBe(true)
    store.importAll(JSON.parse(JSON.stringify(backup)))
    expect(store.snapshot().missions['1.6']?.stars).toBe(3)
    expect(store.snapshot().xp).toBeGreaterThan(0)
    expect(() => store?.importAll({ app: 'something-else' })).toThrow(/isn’t a Keyline progress backup/)
    expect(store.snapshot().missions['1.6']?.stars).toBe(3)
  })

  it('keeps saved drills through a progress reset, and backs them up', () => {
    store = new ProgressStore(':memory:')
    store.savePreset('  Warm-up  ', { kind: 'scales', keys: ['C'] })
    expect(store.snapshot().presets).toMatchObject([{ name: 'Warm-up', drill: { kind: 'scales' } }])
    store.reset()
    expect(store.snapshot().presets).toHaveLength(1)
    const backup = store.exportAll()
    expect(backup.tables.practice_preset).toHaveLength(1)
    const id = store.snapshot().presets[0]?.id ?? ''
    store.deletePreset(id)
    expect(store.snapshot().presets).toHaveLength(0)
    store.importAll(backup)
    expect(store.snapshot().presets).toHaveLength(1)
  })

  it('records theory chapters once, upgrades read to passed, and opens Crash Course gates', () => {
    store = new ProgressStore(':memory:')
    const read = store.recordTheory('cc.3', 'read', null, '2026-10-31', 30)
    expect(read.xpGained).toBe(30)
    expect(read.snapshot.chapters).toEqual([3])
    expect(read.snapshot.theory['cc.3']).toMatchObject({ state: 'read', score: null })
    expect(store.recordTheory('cc.3', 'read', null, '2026-10-31', 30).xpGained).toBe(0)
    const passed = store.recordTheory('cc.3', 'passed', 0.8, '2026-10-31', 30)
    expect(passed.xpGained).toBe(30)
    expect(passed.snapshot.theory['cc.3']).toMatchObject({ state: 'passed', score: 0.8 })
    // Passing never goes back to read.
    store.recordTheory('cc.3', 'read', null, '2026-10-31', 30)
    expect(store.snapshot().theory['cc.3']?.state).toBe('passed')
    expect(store.recordTheory('dt.v1-04.02', 'read', null, '2026-10-31', 30).xpGained).toBe(20)
    expect(store.snapshot().chapters).toEqual([3])
  })

  it('marks every chapter a placement test proves, and earns Well Read', () => {
    store = new ProgressStore(':memory:')
    const out = store.recordPlacement([1, 2, 3, 4, 5, 6], '2026-10-31', 30)
    expect(out.snapshot.chapters).toEqual([1, 2, 3, 4, 5, 6])
    expect(out.snapshot.placement).toEqual({ date: '2026-10-31', passed: [1, 2, 3, 4, 5, 6] })
    expect(out.snapshot.theory['cc.6']?.state).toBe('passed')
    expect(out.achievements).toContain('well-read')
  })

  it('keeps Codex unlocks with their first date, marks them seen, and clears them on reset', () => {
    store = new ProgressStore(':memory:')
    store.unlockCodex(['lydian', 'epic-loop'], new Date('2026-10-30T10:00:00Z'))
    store.unlockCodex(['lydian'], new Date('2026-10-31T10:00:00Z'))
    expect(store.snapshot().codex).toEqual({
      lydian: { at: '2026-10-30T10:00:00.000Z', seen: false },
      'epic-loop': { at: '2026-10-30T10:00:00.000Z', seen: false },
    })
    store.markCodexSeen(['lydian'])
    expect(store.snapshot().codex.lydian?.seen).toBe(true)
    const backup = store.exportAll()
    expect(backup.tables.codex_unlock).toHaveLength(2)
    store.reset()
    expect(store.snapshot().codex).toEqual({})
    store.importAll(backup)
    expect(store.snapshot().codex.lydian?.seen).toBe(true)
  })

  it('saves pieces, records the best accuracy per section, and keeps the music through a reset', () => {
    store = new ProgressStore(':memory:')
    const id = store.savePiece({
      name: 'dawn_theme.mid',
      source: 'midi',
      meta: 'MIDI · D minor · 3 parts',
      units: 6,
      data: { parts: [{ name: 'Melody' }] },
    })
    expect(store.loadPiece(id)).toEqual({ parts: [{ name: 'Melody' }] })
    store.recordSession(
      session({ kind: 'practice', missionId: undefined, accuracy: 0.8, piece: { id, unit: 's0:p0' } }),
    )
    store.recordSession(
      session({ kind: 'practice', missionId: undefined, accuracy: 0.6, piece: { id, unit: 's0:p0' } }),
    )
    const piece = store.snapshot().pieces[0]
    expect(piece).toMatchObject({ id, name: 'dawn_theme.mid', units: 6, best: { 's0:p0': 0.8 } })
    expect(piece?.playedAt).not.toBeNull()
    const backup = store.exportAll()
    store.reset()
    expect(store.snapshot().pieces[0]).toMatchObject({ id, best: {}, playedAt: null })
    expect(store.loadPiece(id)).not.toBeNull()
    store.deletePiece(id)
    expect(store.snapshot().pieces).toHaveLength(0)
    store.importAll(backup)
    expect(store.snapshot().pieces[0]?.best).toEqual({ 's0:p0': 0.8 })
  })

  it('completes every mission a warm-up proves at two stars, and never lowers three', () => {
    store = new ProgressStore(':memory:')
    store.recordSession(session({ missionId: '1.6', stars: 3 }))
    const out = store.recordSession(
      session({ kind: 'practice', missionId: undefined, stars: 2, accuracy: 0.97, testOuts: ['1.2', '1.6'] }),
    )
    expect(out.snapshot.missions['1.2']).toMatchObject({ stars: 2, testedOut: true })
    expect(out.snapshot.missions['1.6']).toMatchObject({ stars: 3, testedOut: true })
  })

  describe('best tempo', () => {
    const at = (bpm: number, over: Partial<ExerciseRecord> = {}) =>
      ex({ tempo: true, bpm, onTime: 0.95, ...over })

    it('keeps the fastest tempo played clean and on time', () => {
      store = new ProgressStore(':memory:')
      store.recordSession(session({ exercises: [at(72)] }))
      expect(store.snapshot().skills['scale.major@C']?.bestTempo).toBe(72)
      store.recordSession(session({ exercises: [at(96)] }))
      store.recordSession(session({ exercises: [at(80)] }))
      expect(store.snapshot().skills['scale.major@C']?.bestTempo).toBe(96)
    })

    it('ignores a fast attempt with wrong notes, with loose timing, or in wait mode', () => {
      store = new ProgressStore(':memory:')
      store.recordSession(session({ exercises: [at(72)] }))
      store.recordSession(session({ exercises: [at(120, { clean: false, wrongNotes: 2 })] }))
      store.recordSession(session({ exercises: [at(120, { onTime: 0.6 })] }))
      store.recordSession(session({ exercises: [ex({ bpm: 120 })] }))
      expect(store.snapshot().skills['scale.major@C']?.bestTempo).toBe(72)
    })

    it('is null before any tempo attempt, and counts towards gold as before', () => {
      store = new ProgressStore(':memory:')
      store.recordSession(session())
      expect(store.snapshot().skills['scale.major@C']?.bestTempo).toBeNull()
      store.recordSession(session({ exercises: [at(60)] }))
      const out = store.recordSession(session({ exercises: [at(66)] }))
      expect(out.snapshot.skills['scale.major@C']?.tier).toBe('gold')
    })

    it('is kept through a backup, and an older backup without it still restores', () => {
      store = new ProgressStore(':memory:')
      store.recordSession(session({ exercises: [at(88)] }))
      const backup = store.exportAll()
      const other = new ProgressStore(':memory:')
      other.importAll(backup)
      expect(other.snapshot().skills['scale.major@C']?.bestTempo).toBe(88)

      const old = JSON.parse(JSON.stringify(backup)) as typeof backup
      for (const row of old.tables.skill_state ?? []) delete row.best_tempo
      other.importAll(old)
      expect(other.snapshot().skills['scale.major@C']?.bestTempo).toBeNull()
      other.close()
    })

    it('adds the column to a database made before it existed', () => {
      const dir = mkdtempSync(join(tmpdir(), 'keyline-'))
      const file = join(dir, 'progress.db')
      const legacy = new DatabaseSync(file)
      legacy.exec(
        `create table skill_state (id text primary key, attempts integer not null, clean integer not null,
          clean_days text not null, tempo_clean integer not null, tier text, card text, due text, first_review text,
          last_review text, lapses integer not null default 0, reviews integer not null default 0);
         insert into skill_state values ('scale.major@C', 1, 1, '[]', 0, 'bronze', null, null, null, null, 0, 0);`,
      )
      legacy.close()
      store = new ProgressStore(file)
      expect(store.snapshot().skills['scale.major@C']?.bestTempo).toBeNull()
      store.recordSession(session({ exercises: [at(70)] }))
      expect(store.snapshot().skills['scale.major@C']?.bestTempo).toBe(70)
      rmSync(dir, { recursive: true, force: true })
    })
  })

  describe('weekly challenge', () => {
    it('pays out once a week, whoever asks and however often', () => {
      store = new ProgressStore(':memory:')
      const first = store.claimWeekly('2026-11-02', 100, '2026-11-05', 30)
      expect(first.xpGained).toBe(100)
      expect(first.snapshot.xp).toBe(100)
      expect(first.snapshot.counters['weekly:2026-11-02']).toBe(1)
      expect(first.achievements).toEqual(expect.arrayContaining(['weekly-regular']))
      const again = store.claimWeekly('2026-11-02', 100, '2026-11-06', 30)
      expect(again.xpGained).toBe(0)
      expect(again.snapshot.xp).toBe(100)
      expect(store.claimWeekly('2026-11-09', 200, '2026-11-10', 30).snapshot.xp).toBe(300)
    })

    it('earns A Month of Mondays on the fourth week, and survives a backup', () => {
      store = new ProgressStore(':memory:')
      for (const w of ['2026-10-12', '2026-10-19', '2026-10-26'])
        expect(store.claimWeekly(w, 100, w, 30).achievements).not.toContain('month-of-weeks')
      const fourth = store.claimWeekly('2026-11-02', 100, '2026-11-03', 30)
      expect(fourth.achievements).toContain('month-of-weeks')
      const other = new ProgressStore(':memory:')
      other.importAll(store.exportAll())
      expect(other.snapshot().counters['weekly:2026-10-12']).toBe(1)
      expect(other.claimWeekly('2026-10-12', 100, '2026-11-04', 30).xpGained).toBe(0)
      other.close()
    })
  })
})

describe('the film', () => {
  const take = (score: number, midi = 60) => ({
    reel: '1',
    slot: 'pass:0',
    tempo: 72,
    score,
    notes: [{ midi, start: 0, dur: 1, velocity: 80 }],
  })
  it('keeps the first take for good and the best take as it improves', () => {
    store = new ProgressStore(':memory:')
    const s = store
    s.saveTake(take(0.6, 60))
    s.saveTake(take(0.9, 62))
    s.saveTake(take(0.7, 64))
    const takes = s.takes()
    expect(takes).toHaveLength(2)
    expect(takes.find((t) => t.kind === 'first')?.notes[0]?.midi).toBe(60)
    expect(takes.find((t) => t.kind === 'best')?.notes[0]?.midi).toBe(62)
    s.saveTake(take(0.9, 65))
    expect(s.takes().find((t) => t.kind === 'best')?.notes[0]?.midi).toBe(65)
  })
  it('is cleared by a reset and carried by a backup', () => {
    store = new ProgressStore(':memory:')
    const s = store
    s.saveTake(take(0.8))
    const backup = s.exportAll()
    s.reset()
    expect(s.takes()).toHaveLength(0)
    s.importAll(backup)
    expect(s.takes()).toHaveLength(2)
  })
})

describe('generated films', () => {
  it('keeps a film’s choices and removes the film with its takes', () => {
    store = new ProgressStore(':memory:')
    const s = store
    const film = s.createProject({ title: ' The Silver Road ', params: { genre: 'fantasy', seed: 7 } })
    expect(film.title).toBe('The Silver Road')
    s.saveTake({
      reel: `${film.id}:1`,
      slot: 'lane:theme',
      tempo: 80,
      score: 1,
      notes: [{ midi: 60, start: 0, dur: 1, velocity: 80 }],
    })
    s.saveTake({
      reel: '1',
      slot: 'opening',
      tempo: 72,
      score: 1,
      notes: [{ midi: 64, start: 0, dur: 1, velocity: 80 }],
    })
    expect(s.projects().map((p) => p.params)).toEqual([{ genre: 'fantasy', seed: 7 }])
    s.deleteProject(film.id)
    expect(s.projects()).toHaveLength(0)
    expect(s.takes().every((t) => t.reel === '1')).toBe(true)
  })
  it('keeps films through a reset, since they are the player’s own', () => {
    store = new ProgressStore(':memory:')
    store.createProject({ title: 'Mine', params: {} })
    store.reset()
    expect(store.projects()).toHaveLength(1)
  })
})

describe('settings in the database', () => {
  it('keeps the settings, includes them in a backup and brings them back on restore', () => {
    store = new ProgressStore(':memory:')
    const s = store
    expect(s.settingsJson()).toBeNull()
    s.saveSettings(
      '{"state":{"playerName":"Sam","studio":{"room":"hall","mic":"stage","owned":["room:hall"]}}}',
    )
    const backup = s.exportAll()
    expect(backup.settings).toContain('"playerName":"Sam"')
    s.saveSettings('{"state":{}}')
    s.importAll(backup)
    expect(s.settingsJson()).toContain('room:hall')
  })
  it('restores an older backup with no settings without touching the current ones', () => {
    store = new ProgressStore(':memory:')
    const s = store
    s.saveSettings('{"state":{"playerName":"Kept"}}')
    const old = s.exportAll()
    old.settings = undefined
    s.importAll(old)
    expect(s.settingsJson()).toContain('Kept')
  })
  it('refuses settings that are not JSON', () => {
    store = new ProgressStore(':memory:')
    const bad = { ...store.exportAll(), settings: 'not json' }
    expect(() => store?.importAll(bad)).toThrow()
  })
})

describe('spaced repetition counts only due reviews', () => {
  it('several exercises in one session are one review, and never reach platinum', () => {
    store = new ProgressStore(':memory:')
    const first = new Date('2026-10-01T10:00:00Z')
    store.recordSession(
      session({ exercises: [ex(), ex(), ex(), ex({ clean: false, rating: 'good' })] }),
      first,
    )
    const later = new Date('2026-11-05T10:00:00Z')
    const out = store.recordSession(session({ date: '2026-11-05', exercises: [ex()] }), later)
    const skill = out.snapshot.skills['scale.major@C']
    expect(skill?.reviews).toBe(2)
    expect(skill?.tier).not.toBe('platinum')
  })

  it('platinum needs real spaced reviews', () => {
    store = new ProgressStore(':memory:')
    let day = new Date('2026-09-01T10:00:00Z')
    let out = store.recordSession(session({ date: '2026-09-01' }), day)
    for (let i = 0; i < 6; i++) {
      const due = new Date(out.snapshot.skills['scale.major@C']?.due ?? day)
      day = new Date(due.getTime() + 3600_000)
      out = store.recordSession(session({ date: day.toISOString().slice(0, 10) }), day)
    }
    const skill = out.snapshot.skills['scale.major@C']
    expect(skill?.reviews).toBeGreaterThanOrEqual(4)
    expect(skill?.tier).toBe('platinum')
  })

  it('getting it wrong early still counts as a lapse', () => {
    store = new ProgressStore(':memory:')
    store.recordSession(session(), new Date('2026-10-01T10:00:00Z'))
    const out = store.recordSession(
      session({ exercises: [ex({ clean: false, rating: 'again' })] }),
      new Date('2026-10-01T10:01:00Z'),
    )
    expect(out.snapshot.skills['scale.major@C']?.reviews).toBe(2)
  })
})
