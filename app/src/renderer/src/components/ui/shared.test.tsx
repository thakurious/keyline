import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Keyboard } from '@/components/music/Keyboard'
import { ChipGroup } from './choices'
import { ConfirmDialog, Dialog } from './Dialog'
import { SegmentedControl } from './inputs'
import { Meta } from './Meta'
import { Panel } from './Panel'

afterEach(cleanup)

const pressEscape = () => fireEvent.keyDown(document.body, { key: 'Escape' })

describe('Meta', () => {
  it('joins at most three facts with a dot that is read as a comma', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(<Meta items={['2.4', false, '14 min', 'Act 1', 'too many']} />)
    expect(container.textContent).toBe('2.4·, 14 min·, Act 1')
    expect(container.querySelectorAll('[aria-hidden]')).toHaveLength(2)
    warn.mockRestore()
  })
  it('renders nothing when there is nothing to say', () => {
    const { container } = render(<Meta items={[undefined, '']} />)
    expect(container.innerHTML).toBe('')
  })
})

function Host() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      {open && (
        <Dialog title="Score a film" onClose={() => setOpen(false)}>
          <button type="button">Inside</button>
        </Dialog>
      )}
    </>
  )
}

describe('Dialog', () => {
  it('moves focus in, closes on Escape and gives focus back to the opener', () => {
    render(<Host />)
    const opener = screen.getByText('Open')
    opener.focus()
    fireEvent.click(opener)
    const dialog = screen.getByRole('dialog')
    expect(dialog.contains(document.activeElement)).toBe(true)
    act(pressEscape)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('takes one Escape per layer: the top one closes, the one under it stays', () => {
    const outer = vi.fn()
    const inner = vi.fn()
    render(
      <>
        <Dialog title="Outer" onClose={outer}>
          <p>under</p>
        </Dialog>
        <ConfirmDialog
          title="Leave?"
          keepLabel="Stay"
          confirmLabel="Leave"
          onKeep={inner}
          onConfirm={() => {}}
        >
          It will not be saved.
        </ConfirmDialog>
      </>,
    )
    act(pressEscape)
    expect(inner).toHaveBeenCalledTimes(1)
    expect(outer).not.toHaveBeenCalled()
  })

  it('focuses the safe choice in a confirmation', () => {
    render(
      <ConfirmDialog
        title="Leave?"
        keepLabel="Keep playing"
        confirmLabel="Leave"
        onKeep={() => {}}
        onConfirm={() => {}}
      >
        It will not be saved.
      </ConfirmDialog>,
    )
    expect(document.activeElement?.textContent).toBe('Keep playing')
    expect(screen.getByRole('alertdialog')).toBeTruthy()
  })
})

describe('SegmentedControl', () => {
  it('always shows its name, and marks the choice with aria-pressed', () => {
    render(
      <SegmentedControl
        label="Motion"
        hint="Reduced drops glows."
        options={[
          { value: 'full', label: 'Full' },
          { value: 'reduced', label: 'Reduced' },
        ]}
        value="reduced"
      />,
    )
    expect(screen.getByText('Motion').tagName).toBe('LEGEND')
    expect(screen.getByText('Reduced').closest('button')?.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('group', { name: 'Motion' }).getAttribute('aria-describedby')).toBeTruthy()
  })
})

describe('ChipGroup', () => {
  it('toggles any number of chips when it allows several', () => {
    const onChange = vi.fn()
    render(
      <ChipGroup
        multiple
        label="Instruments"
        value={['violin']}
        onChange={onChange}
        options={[
          { value: 'violin', label: 'Violin' },
          { value: 'flute', label: 'Flute' },
        ]}
      />,
    )
    fireEvent.click(screen.getByText('Flute'))
    expect(onChange).toHaveBeenCalledWith(['violin', 'flute'])
    fireEvent.click(screen.getByText('Violin'))
    expect(onChange).toHaveBeenLastCalledWith([])
  })
})

describe('Panel', () => {
  it('turns a lone eyebrow into a sentence-case heading at the level asked for', () => {
    render(<Panel eyebrow="Daily tasks" level={3} />)
    const heading = screen.getByRole('heading', { level: 3 })
    expect(heading.textContent).toBe('Daily tasks')
    expect(heading.className).not.toContain('uppercase')
  })
})

describe('the playable keyboard', () => {
  it('is a group of named buttons that Space and Enter play', () => {
    const onKey = vi.fn()
    render(<Keyboard low={60} high={64} onKey={onKey} />)
    const c = screen.getByRole('button', { name: 'C3' })
    fireEvent.keyDown(c, { key: ' ' })
    fireEvent.keyUp(c, { key: ' ' })
    expect(onKey.mock.calls).toEqual([
      [60, true],
      [60, false],
    ])
    expect(screen.getByRole('group')).toBeTruthy()
  })
  it('is one picture when it is only shown', () => {
    render(<Keyboard low={60} high={64} />)
    expect(screen.getByRole('img')).toBeTruthy()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })
})
