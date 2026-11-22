import { describe, expect, it } from 'vitest'
import {
  BLURB,
  COMPASS,
  isCurrent,
  NAV_STYLES,
  OCTAVE_BLACK,
  OCTAVE_WHITE,
  STUDIO_BOTTOM,
  STUDIO_TOP,
} from './nav'

const ALL = Object.keys(BLURB)

describe('navigation', () => {
  it('names three kinds, Classic first', () => {
    expect(NAV_STYLES.map((n) => n.name)).toEqual(['Classic', 'Octave', 'Compass'])
  })

  it('lets every screen be reached in each kind', () => {
    const octave = new Set([...OCTAVE_WHITE, ...Object.values(OCTAVE_BLACK)])
    const studio = new Set(['/', '/settings', ...STUDIO_TOP, ...STUDIO_BOTTOM])
    const compass = new Set(['/settings', ...COMPASS.flatMap((g) => (g.to ? [g.to] : (g.items ?? [])))])
    // The gear reaches Settings everywhere; Octave's dock leaves Achievements and Settings to the studio.
    for (const to of ALL) {
      expect(studio.has(to), `studio: ${to}`).toBe(true)
      expect(compass.has(to), `compass: ${to}`).toBe(true)
    }
    expect(octave.size).toBe(12)
  })

  it('does not put a screen in two places in the studio or the compass', () => {
    const studio = [...STUDIO_TOP, ...STUDIO_BOTTOM]
    expect(new Set(studio).size).toBe(studio.length)
    const compass = COMPASS.flatMap((g) => (g.to ? [g.to] : (g.items ?? [])))
    expect(new Set(compass).size).toBe(compass.length)
  })

  it('puts the black keys where a piano has them: after the 1st, 2nd, 4th, 5th and 6th white key', () => {
    expect(Object.keys(OCTAVE_BLACK).map(Number)).toEqual([0, 1, 3, 4, 5])
    expect(OCTAVE_WHITE).toHaveLength(7)
  })

  it('knows the current screen, Today only on an exact match', () => {
    expect(isCurrent('/', '/')).toBe(true)
    expect(isCurrent('/course', '/')).toBe(false)
    expect(isCurrent('/theory/cc.1', '/theory')).toBe(true)
    expect(isCurrent('/theory', '/theory')).toBe(true)
    expect(isCurrent('/practice', '/theory')).toBe(false)
    expect(isCurrent('/skills', '/')).toBe(false)
  })
})
