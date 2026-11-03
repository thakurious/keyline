import { describe, expect, it } from 'vitest'
import { generate } from '@/engine/generators'
import { hookSession } from './hook'

describe('the welcome hook', () => {
  const config = hookSession()
  const item = config.items[0]
  if (!item) throw new Error('no item')

  it('is four notes over two bars, with a chord under each bar', () => {
    const ex = generate(item.spec, { range: [48, 72] })
    expect(ex.targets).toHaveLength(4)
    expect(ex.targets.map((t) => t.start)).toEqual([0, 2, 4, 6])
    expect(ex.accompaniment?.length).toBeGreaterThan(0)
    expect(ex.strictness.timing).toBe(false)
    expect(ex.targets.map((t) => t.notes[0]?.midi)).toEqual([64, 67, 69, 72])
  })

  it('fits a 25-key keyboard and plays no marks into progress', () => {
    const ex = generate(item.spec, { range: [48, 72] })
    for (const t of ex.targets) for (const n of t.notes) expect(n.midi).toBeGreaterThanOrEqual(48)
    for (const t of ex.targets) for (const n of t.notes) expect(n.midi).toBeLessThanOrEqual(72)
    expect(config.hook).toBe(true)
    expect(config.missionId).toBeUndefined()
  })
})
