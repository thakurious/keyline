import { ACHIEVEMENTS } from '@shared/achievements'
import { RANKS } from '@shared/rules'
import { describe, expect, it } from 'vitest'
import { missionById } from '@/content'
import { type SkinSlot, SLOTS } from '@/engine/skins'
import { contrast, mix } from '@/lib/contrast'
import { SKINS } from './skins'

const hex = (v: string | undefined, fallback: string) => (v && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback)
const STAGE = '#0c0e14'
const LANE = '#07080c'
const ROLE_DEFAULT: Record<string, string> = {
  '--color-note-root': '#e8ae5c',
  '--color-note-third': '#f0819a',
  '--color-note-fifth': '#a8d483',
  '--color-note-seventh': '#c094f0',
  '--color-note-ext': '#7aa8ff',
  '--color-note-melody': '#7aa8ff',
}
const ALLOWED = new Set([
  ...Object.keys(ROLE_DEFAULT),
  '--lane-bg',
  '--lane-note-radius',
  '--lane-note-fill',
  '--lane-note-stroke',
  '--lane-note-stroke-color',
  '--lane-note-glow',
  '--lane-note-label',
  '--lane-hit-line',
  '--color-key-ivory',
  '--color-key-ivory-shade',
  '--color-key-ebony',
  '--color-key-gap',
  '--color-key-label',
  '--key-radius',
  '--stage-bg',
  '--color-brass',
  '--color-brass-bright',
  '--color-on-brass',
  '--shadow-glow-brass',
])

describe('the skin catalogue', () => {
  it('has unique ids and exactly one default in every slot', () => {
    expect(new Set(SKINS.map((s) => s.id)).size).toBe(SKINS.length)
    for (const slot of SLOTS) {
      const inSlot = SKINS.filter((s) => s.slot === slot.id)
      expect(inSlot.length, slot.id).toBeGreaterThan(1)
      expect(
        inSlot.filter((s) => s.unlock.kind === 'default'),
        slot.id,
      ).toHaveLength(1)
    }
  })

  it('has a name, a line of copy and real unlock targets for each', () => {
    const achievements = new Set(ACHIEVEMENTS.map((a) => a.id))
    const ranks = new Set(RANKS.map((r) => r.name))
    for (const s of SKINS) {
      expect(s.name.length, s.id).toBeGreaterThan(2)
      expect(s.blurb.length, s.id).toBeGreaterThan(15)
      const u = s.unlock
      if (u.kind === 'achievement') expect(achievements.has(u.id), s.id).toBe(true)
      if (u.kind === 'mission') expect(missionById(u.mission), s.id).toBeDefined()
      if (u.kind === 'rank') expect(ranks.has(u.rank), s.id).toBe(true)
      if (u.kind === 'level') expect(u.level).toBeGreaterThan(1)
      if (u.kind === 'keys') expect(u.count).toBeLessThanOrEqual(24)
      if (s.slot === 'title') expect(s.title, s.id).toBeTruthy()
    }
  })

  it('only sets tokens the app reads, and only for its own slot', () => {
    const prefix: Record<SkinSlot, RegExp> = {
      lane: /^--(lane-|color-note-)/,
      keys: /^--(key-|color-key-)/,
      stage: /^--(stage-|lane-bg)/,
      accent: /^--(color-brass|color-on-brass|shadow-glow-brass)/,
      effects: /^$/,
      title: /^$/,
    }
    for (const s of SKINS)
      for (const k of Object.keys(s.tokens)) {
        expect(ALLOWED.has(k), `${s.id} ${k}`).toBe(true)
        expect(prefix[s.slot].test(k), `${s.id} ${k} is not a ${s.slot} token`).toBe(true)
      }
  })
})

describe('legibility of every skin', () => {
  it('keeps accent colours readable as text on the dark app, and the text on them readable', () => {
    for (const s of SKINS.filter((x) => x.slot === 'accent' && x.unlock.kind !== 'default')) {
      const brass = hex(s.tokens['--color-brass'], '#e8ae5c')
      expect(contrast(brass, STAGE), `${s.id} on stage`).toBeGreaterThanOrEqual(4.5)
      expect(
        contrast(hex(s.tokens['--color-brass-bright'], brass), STAGE),
        `${s.id} bright`,
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrast(hex(s.tokens['--color-on-brass'], '#1b1206'), brass),
        `${s.id} label`,
      ).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('keeps note colours visible on the lane and their labels readable', () => {
    for (const s of SKINS.filter((x) => x.slot === 'lane')) {
      const bg = hex(s.tokens['--lane-bg'], LANE)
      const fill = Number.parseFloat(s.tokens['--lane-note-fill'] ?? '100') / 100
      const label = hex(s.tokens['--lane-note-label'], '#1b1206')
      for (const [token, base] of Object.entries(ROLE_DEFAULT)) {
        const role = hex(s.tokens[token], base)
        const edge = s.tokens['--lane-note-stroke'] ? role : mix(role, bg, fill)
        expect(contrast(edge, bg), `${s.id} ${token} on the lane`).toBeGreaterThanOrEqual(3)
        expect(contrast(label, mix(role, bg, fill)), `${s.id} ${token} label`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('keeps white and black keys apart, and the key names readable', () => {
    for (const s of SKINS.filter((x) => x.slot === 'keys' && x.unlock.kind !== 'default')) {
      const ivory = hex(s.tokens['--color-key-ivory'], '#e9e3d6')
      const ebony = hex(s.tokens['--color-key-ebony'], '#16181f')
      expect(contrast(ivory, ebony), `${s.id} white against black`).toBeGreaterThanOrEqual(1.7)
      expect(
        contrast(hex(s.tokens['--color-key-label'], '#4a4538'), ivory),
        `${s.id} label`,
      ).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('keeps stages dark enough for the text and the lane on top of them', () => {
    for (const s of SKINS.filter((x) => x.slot === 'stage' && x.unlock.kind !== 'default')) {
      const stops = s.tokens['--stage-bg']?.match(/#[0-9a-f]{6}/gi) ?? []
      expect(stops.length, s.id).toBeGreaterThan(1)
      for (const stop of stops)
        expect(contrast('#ece6da', stop), `${s.id} ${stop}`).toBeGreaterThanOrEqual(10)
    }
  })
})
