import { describe, expect, it } from 'vitest'
import { INSTRUMENTS } from '@/audio/instruments'
import { capabilityOf } from '@/content/instruments/capabilities'
import { CINEMATIC } from '@/content/styles/cinematic'
import type { Scene } from '@/content/styles/types'
import { FIGURES } from './figures'
import { plan } from './plan'

const SCENES: Scene[] = ['intro', 'journey', 'wonder', 'peril', 'triumph']

describe('the cinematic style pack', () => {
  it('has a form and a band for every scene, built from instruments the app can sound and knows the limits of', () => {
    const sounds = new Set(INSTRUMENTS.map((i) => i.id))
    for (const scene of SCENES) {
      expect((CINEMATIC.forms[scene] ?? []).length, scene).toBeGreaterThan(0)
      const parts = CINEMATIC.parts[scene] ?? []
      expect(
        parts.some((p) => p.id === 'theme'),
        scene,
      ).toBe(true)
      for (const p of parts) {
        expect(sounds.has(p.instrument), `${scene} ${p.id} ${p.instrument}`).toBe(true)
        expect(capabilityOf(p.instrument), `${p.instrument} has no capability record`).toBeDefined()
        if (!p.figure.startsWith('melody')) expect(FIGURES[p.figure], p.figure).toBeDefined()
      }
    }
  })
  it('lists each part once per scene', () => {
    for (const scene of SCENES) {
      const ids = (CINEMATIC.parts[scene] ?? []).map((p) => p.id)
      expect(new Set(ids).size, scene).toBe(ids.length)
    }
  })
})

describe('the planner', () => {
  const brief = (scene: Scene, seed = 5) => ({
    pack: CINEMATIC,
    mood: 'adventure' as const,
    scene,
    tonic: 2,
    seed,
    index: 0,
    attempt: 0,
  })
  it('sets the tempo within the style, per scene, and the same for the same seed', () => {
    for (const scene of SCENES) {
      const a = plan(brief(scene))
      expect(plan(brief(scene)).tempo).toBe(a.tempo)
      expect(a.tempo).toBeGreaterThanOrEqual(52)
      expect(a.tempo).toBeLessThanOrEqual(132)
    }
  })
  it('lets more parts play as a section fills out', () => {
    const p = plan(brief('triumph'))
    expect((p.parts[1] ?? []).length).toBeGreaterThanOrEqual((p.parts[0] ?? []).length)
    expect((p.parts[1] ?? []).some((x) => x.id === 'double')).toBe(true)
    expect((p.parts[0] ?? []).some((x) => x.id === 'double')).toBe(false)
  })
  it('writes the dark moods in the dark scales', () => {
    expect(plan({ ...brief('peril'), mood: 'dark' }).scale).toBe('aeolian')
    expect(plan({ ...brief('wonder'), mood: 'wonder' }).scale).toBe('lydian')
  })
})
