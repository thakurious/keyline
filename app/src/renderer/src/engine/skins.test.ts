import { EMPTY_SNAPSHOT, type Snapshot } from '@shared/progress'
import { describe, expect, it } from 'vitest'
import { SKINS } from '@/content/skins'
import { COLOUR_BLIND_NOTES, newSkins, rootStyle, SLOTS, skinStatus, wornSkin } from './skins'

const at = (over: Partial<Snapshot>): Snapshot => ({ ...structuredClone(EMPTY_SNAPSHOT), ...over })
const byId = (id: string) => SKINS.find((s) => s.id === id) as (typeof SKINS)[number]

describe('owning skins', () => {
  it('gives every default from the start and nothing else', () => {
    const owned = SKINS.filter((s) => skinStatus(s, EMPTY_SNAPSHOT).owned)
    expect(owned.every((s) => s.unlock.kind === 'default')).toBe(true)
    expect(owned).toHaveLength(SLOTS.length)
  })

  it('earns by level, rank, achievement, Cue and keys, and says how far along', () => {
    expect(skinStatus(byId('keys-walnut'), at({ xp: 60 })).owned).toBe(true)
    const near = skinStatus(byId('lane-glass'), at({ xp: 60 }))
    expect(near.owned).toBe(false)
    expect(near.progress).toEqual([2, 4])
    expect(skinStatus(byId('title-copyist'), at({ xp: 1000 })).owned).toBe(true)
    expect(skinStatus(byId('lane-pixel'), at({ achievements: { 'clean-sheet': '2026-11-01' } })).owned).toBe(
      true,
    )
    const withCue = at({
      missions: { '2.C': { stars: 1, bestAccuracy: 1, attempts: 1, lastPlayed: '', testedOut: false } },
    })
    expect(skinStatus(byId('stage-long-road'), withCue).owned).toBe(true)
    expect(skinStatus(byId('stage-title-card'), withCue).owned).toBe(false)
  })
})

describe('wearing skins', () => {
  it('wears the default unless the chosen look is owned', () => {
    expect(wornSkin('lane', { lane: 'lane-neon' }, SKINS, EMPTY_SNAPSHOT).id).toBe('lane-classic')
    expect(wornSkin('lane', { lane: 'lane-glass' }, SKINS, at({ xp: 800 })).id).toBe('lane-glass')
    expect(wornSkin('lane', { lane: 'nonsense' }, SKINS, EMPTY_SNAPSHOT).id).toBe('lane-classic')
  })

  it('applies tokens and the effect, and lets the colour-blind palette win over a lane skin', () => {
    const worn = [byId('lane-ember'), byId('fx-pulse')]
    const plain = rootStyle(worn, { colourBlindNotes: false })
    expect(plain.vars['--color-note-root']).toBe('#ffb347')
    expect(plain.fx).toBe('pulse')
    const safe = rootStyle(worn, { colourBlindNotes: true })
    expect(safe.vars['--color-note-root']).toBe(COLOUR_BLIND_NOTES['--color-note-root'])
    expect(safe.vars['--lane-note-glow']).toBe('10px')
  })

  it('lets the accent colour root notes and the hit line, but not over a lane skin that chose its own', () => {
    const accent = rootStyle([byId('accent-sky')], { colourBlindNotes: false }).vars
    expect(accent['--color-note-root']).toBe('#7aa8ff')
    expect(accent['--lane-hit-line']).toBe('#7aa8ff')
    const both = rootStyle([byId('accent-sky'), byId('lane-neon')], { colourBlindNotes: false }).vars
    expect(both['--color-note-root']).toBe('#ffd166')
  })

  it('points out only what is new since the player last looked', () => {
    const snap = at({ xp: 800 })
    expect(newSkins(SKINS, snap, undefined)).toEqual([])
    const seen = SKINS.filter((s) => skinStatus(s, snap).owned && s.id !== 'lane-glass').map((s) => s.id)
    expect(newSkins(SKINS, snap, seen).map((s) => s.id)).toEqual(['lane-glass'])
  })
})
