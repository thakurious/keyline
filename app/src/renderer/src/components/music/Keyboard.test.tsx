import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { onMidi, pressVirtual } from '@/midi/service'
import { useDevice } from '@/stores/device'
import { Keyboard } from './Keyboard'

afterEach(cleanup)

describe('the on-screen keyboard', () => {
  it('reports presses and releases when made playable', () => {
    const onKey = vi.fn()
    const { container } = render(<Keyboard low={60} high={72} onKey={onKey} />)
    const key = container.querySelector('[style*="left: 0%"]') as HTMLElement
    key.setPointerCapture = () => {}
    fireEvent.pointerDown(key, { pointerId: 1 })
    fireEvent.pointerUp(key, { pointerId: 1 })
    expect(onKey.mock.calls).toEqual([
      [60, true],
      [60, false],
    ])
  })
  it('does nothing without a handler', () => {
    const { container } = render(<Keyboard low={60} high={72} />)
    expect(() =>
      fireEvent.pointerDown(container.querySelector('[style*="left: 0%"]') as HTMLElement),
    ).not.toThrow()
  })
})

describe('pressVirtual', () => {
  it('sends the same events as a real keyboard and tracks held keys', () => {
    const events: string[] = []
    const off = onMidi(
      (e) => (e.type === 'noteon' || e.type === 'noteoff') && events.push(`${e.type}:${e.note}`),
    )
    pressVirtual(64, true)
    expect(useDevice.getState().held).toContain(64)
    pressVirtual(64, false)
    off()
    expect(useDevice.getState().held).not.toContain(64)
    expect(events).toEqual(['noteon:64', 'noteoff:64'])
  })
})
