import { EMPTY_SNAPSHOT, type SkillProgress, type Snapshot } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { missionById } from '@/content'
import { CODEX, MOODS } from '@/content/codex'
import { chapterHead } from '@/content/theory'
import { figureView } from '@/content/theory/figures'
import { lookupTerm } from '@/content/theory/terms'
import { codexDrill, codexEarned, isUnlocked, newlyEarned, unlockText } from './codex'
import { generate } from './generators'
import { buildDrill, drillProblem, PROGRESSIONS } from './practice'

const RANGE: [number, number] = [48, 72]

const bronze: SkillProgress = {
  attempts: 1,
  clean: 1,
  cleanDays: ['2026-10-31'],
  tempoClean: 0,
  bestTempo: null,
  tier: 'bronze',
  card: null,
  due: null,
  firstReview: null,
  lastReview: null,
  lapses: 0,
  reviews: 1,
}

const withSkills = (...ids: string[]): Snapshot => ({
  ...EMPTY_SNAPSHOT,
  skills: Object.fromEntries(ids.map((id) => [id, bronze])),
})

describe('Mood Codex content', () => {
  it('has a unique id, moods from the list and teaching text for every entry', () => {
    expect(new Set(CODEX.map((e) => e.id)).size).toBe(CODEX.length)
    for (const e of CODEX) {
      expect(e.moods.length, e.id).toBeGreaterThan(0)
      for (const m of e.moods) expect(MOODS, e.id).toContain(m)
      for (const text of [e.feeling, ...e.about, e.film, e.play, e.caption]) {
        // Full sentences, in a teacher's voice: they end in a full stop, and none is a bare fragment.
        expect(text, e.id).toMatch(/[.!?]$/)
        expect(text.split(' ').length, `${e.id}: ${text}`).toBeGreaterThanOrEqual(5)
      }
    }
  })

  it('covers every colour the scope asks for', () => {
    const ids = CODEX.map((e) => e.id)
    for (const id of [
      'lydian',
      'dorian',
      'phrygian',
      'mixolydian',
      'borrowed-iv',
      'heroic-lift',
      'wide-shot',
      'bright-surprise',
      'picardy',
      'epic-loop',
      'suspension',
      'pedal',
      'clusters',
      'open-fifths',
    ])
      expect(ids).toContain(id)
  })

  it('draws every figure, explains every term and links real chapters and missions', () => {
    for (const e of CODEX) {
      const view = figureView(e.figure)
      expect(view.steps.length, e.id).toBeGreaterThan(0)
      expect(view.steps[e.cardStep ?? view.steps.length - 1], e.id).toBeDefined()
      for (const t of e.terms) expect(lookupTerm(t), `${e.id}: ${t}`).toBeDefined()
      expect(chapterHead(e.chapter), e.id).toBeDefined()
      for (const c of e.unlock.chapters) expect(chapterHead(c), `${e.id}: ${c}`).toBeDefined()
      for (const m of e.unlock.missions ?? []) expect(missionById(m), `${e.id}: ${m}`).toBeDefined()
      expect(unlockText(e), e.id).not.toMatch(/undefined/)
    }
  })

  it('builds a Practice drill for every entry that fits 25 keys and opens the entry when played', () => {
    for (const e of CODEX) {
      const progression = PROGRESSIONS.find((p) => p.id === e.drill.progression)
      expect(progression, e.id).toBeDefined()
      const drill = codexDrill(e)
      expect(drillProblem(drill), e.id).toBeUndefined()
      const session = buildDrill(drill, 3)
      expect(session.items.length, e.id).toBeGreaterThan(0)
      const skills = new Set<string>()
      for (const [i, item] of session.items.entries()) {
        const ex = generate(item.spec, { range: RANGE, seed: i })
        expect(ex.adaptations, `${e.id}: ${ex.title}`).toEqual([])
        for (const t of ex.targets)
          for (const n of t.notes) expect(n.midi, `${e.id}: ${ex.title}`).toBeGreaterThanOrEqual(RANGE[0])
        for (const s of ex.skills) skills.add(s)
      }
      // Playing the drill cleanly once is enough to open the entry.
      expect(codexEarned(e, withSkills(...skills)), e.id).toBe(true)
    }
  })
})

describe('Mood Codex unlocks', () => {
  const epic = CODEX.find((e) => e.id === 'epic-loop')
  if (!epic) throw new Error('missing epic loop')

  it('opens on a skill in any key, written with ♭ or b', () => {
    expect(codexEarned(epic, EMPTY_SNAPSHOT)).toBe(false)
    expect(codexEarned(epic, withSkills('progression.i-♭VI-♭III-♭VII@Em'))).toBe(true)
    expect(codexEarned(epic, withSkills('progression.i-bVI-bIII-bVII@Dm'))).toBe(true)
  })

  it('does not open on a longer progression that merely starts the same way', () => {
    const wide = CODEX.find((e) => e.id === 'wide-shot')
    if (!wide) throw new Error('missing wide shot')
    expect(codexEarned(wide, withSkills('progression.I-bVI-bVII-I@C'))).toBe(false)
  })

  it('needs a clean attempt, not just any attempt', () => {
    const tried: Snapshot = {
      ...EMPTY_SNAPSHOT,
      skills: { 'progression.i-bVI-bIII-bVII@Am': { ...bronze, clean: 0, tier: null } },
    }
    expect(codexEarned(epic, tried)).toBe(false)
  })

  it('opens on a mission or a chapter read', () => {
    const mission: Snapshot = {
      ...EMPTY_SNAPSHOT,
      missions: { '2.9': { stars: 1, bestAccuracy: 0.9, attempts: 1, lastPlayed: '', testedOut: false } },
    }
    expect(codexEarned(epic, mission)).toBe(true)
    const read: Snapshot = {
      ...EMPTY_SNAPSHOT,
      theory: { 'dt.v1-05.19': { state: 'read', score: null, at: '' } },
    }
    expect(codexEarned(epic, read)).toBe(true)
  })

  it('lists only entries not yet stored, and keeps stored ones open', () => {
    const snapshot = withSkills('progression.i-bVI-bIII-bVII@Am', 'chord.power@C')
    expect(newlyEarned(snapshot).sort()).toEqual(['epic-loop', 'open-fifths'])
    const stored: Snapshot = { ...snapshot, codex: { 'epic-loop': { at: '', seen: false } } }
    expect(newlyEarned(stored)).toEqual(['open-fifths'])
    // Once stored, an entry stays open even if the evidence is gone (a restored backup, say).
    expect(isUnlocked(epic, { ...EMPTY_SNAPSHOT, codex: stored.codex })).toBe(true)
  })
})
