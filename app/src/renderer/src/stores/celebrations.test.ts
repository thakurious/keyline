import { describe, expect, it } from 'vitest'
import { effectiveMotion } from '@/lib/motion'
import { type Celebration, enqueue } from './celebrations'
import { DEFAULT_SETTINGS } from './settings'

const ev = (kind: Celebration['kind'], key?: string): Celebration => ({
  kind,
  key,
  icon: 'star',
  title: `${kind} ${key ?? ''}`,
})

describe('celebration queue', () => {
  it('plays smaller rewards before the rarer ones', () => {
    const q = enqueue(
      [],
      [ev('instrument'), ev('xp'), ev('level'), ev('star'), ev('achievement'), ev('tier')],
    )
    expect(q.map((e) => e.kind)).toEqual(['instrument', 'xp', 'star', 'tier', 'level', 'achievement'])
  })

  it('leaves the one on screen where it is when more arrive', () => {
    const shown = enqueue([], [ev('instrument')])
    const q = enqueue(shown, [ev('xp'), ev('star')])
    expect(q[0]?.kind).toBe('instrument')
    expect(q.slice(1).map((e) => e.kind)).toEqual(['xp', 'star'])
  })

  it('shows the same reward once, and keeps separate ones with different keys', () => {
    const q = enqueue(enqueue([], [ev('instrument', 'oboe')]), [
      ev('instrument', 'oboe'),
      ev('instrument', 'tuba'),
    ])
    expect(q.map((e) => e.key)).toEqual(['oboe', 'tuba'])
  })
})

describe('motion settings', () => {
  it('defaults to full motion and silent rewards', () => {
    expect(DEFAULT_SETTINGS.motion).toBe('full')
    expect(DEFAULT_SETTINGS.uiSounds).toBe(false)
  })

  it('lets the system ask for less, and minimal always win', () => {
    expect(effectiveMotion('full', false)).toBe('full')
    expect(effectiveMotion('full', true)).toBe('reduced')
    expect(effectiveMotion('reduced', false)).toBe('reduced')
    expect(effectiveMotion('minimal', false)).toBe('minimal')
    expect(effectiveMotion('minimal', true)).toBe('minimal')
  })
})
