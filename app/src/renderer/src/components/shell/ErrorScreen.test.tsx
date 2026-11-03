import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary, ErrorScreen, errorDetails } from './ErrorScreen'

afterEach(cleanup)

function Boom(): never {
  throw new Error('a bad film')
}

describe('ErrorBoundary', () => {
  it('shows a way back instead of a blank window, and says the progress is safe', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert').textContent).toContain('Something went wrong')
    expect(screen.getByRole('alert').textContent).toContain('progress is saved')
    expect(screen.getByText('Back to Today')).toBeTruthy()
    expect(screen.getByText('Copy details')).toBeTruthy()
  })

  it('renders its children when nothing fails', () => {
    render(
      <ErrorBoundary>
        <p>fine</p>
      </ErrorBoundary>,
    )
    expect(screen.getByText('fine')).toBeTruthy()
  })

  it('writes details a person can send', () => {
    const text = errorDetails(new Error('x'))
    expect(text).toContain('Screen:')
    expect(text).toContain('Error: x')
  })
})

describe('ErrorScreen', () => {
  it('goes to Today first and only then tries the screen again', async () => {
    const order: string[] = []
    render(
      <ErrorScreen
        error={new Error('x')}
        reset={() => order.push('reset')}
        onHome={async () => {
          order.push('home')
        }}
      />,
    )
    fireEvent.click(screen.getByText('Back to Today'))
    await waitFor(() => expect(order).toEqual(['home', 'reset']))
  })
})
