import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { useAudio } from '@/audio/engine'
import { AudioNotice } from './AudioNotice'

afterEach(() => {
  cleanup()
  useAudio.setState({ failed: undefined, instrumentId: undefined })
})

describe('AudioNotice', () => {
  it('says nothing while everything loads', () => {
    const { container } = render(<AudioNotice />)
    expect(container.textContent).toBe('')
  })

  it('names the instrument that failed and what is playing instead, with a way to retry', () => {
    useAudio.setState({ failed: 'cellos', instrumentId: 'piano' })
    render(<AudioNotice />)
    expect(screen.getByRole('alert').textContent).toContain('could not be loaded')
    expect(screen.getByRole('alert').textContent).toContain('Grand piano')
    expect(screen.getByText('Try again')).toBeTruthy()
  })

  it('warns that there may be no sound when nothing is loaded', () => {
    render(<AudioNotice />)
    act(() => useAudio.setState({ failed: 'cellos', instrumentId: undefined }))
    expect(screen.getByRole('alert').textContent).toContain('no sound')
  })
})
