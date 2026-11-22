import { Component, type ErrorInfo, type ReactNode, useState } from 'react'
import { buttonClass } from '@/components/ui/Button'

/** What a person needs to send us: what broke, where, and in which build. */
export function errorDetails(error: unknown): string {
  const e = error instanceof Error ? error : new Error(String(error))
  return [
    `Keyline ${typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : ''}`.trim(),
    `Screen: ${window.location.hash || '#/'}`,
    `When: ${new Date().toISOString()}`,
    '',
    e.stack ?? `${e.name}: ${e.message}`,
  ].join('\n')
}

/**
 * Shown instead of a blank window when a screen fails to draw. Progress is stored apart from the interface, so it is
 * safe; the buttons take the player back to somewhere that works.
 */
export function ErrorScreen({
  error,
  reset,
  onHome,
}: {
  error: unknown
  reset?: () => void
  /** Goes to Today through the router; without it the page is reloaded. */
  onHome?: () => Promise<unknown> | undefined
}) {
  const [copied, setCopied] = useState(false)
  const details = errorDetails(error)
  return (
    <div role="alert" className="grid h-full min-h-[60vh] place-items-center bg-stage-50 p-10">
      <div className="flex max-w-dialog flex-col gap-4">
        <h1 className="m-0 font-display text-display-page font-medium text-balance">Something went wrong</h1>
        <p className="m-0 text-prose text-pretty">
          Keyline hit a problem drawing this screen. Your progress is saved and has not been touched. You can
          go back to Today, or try this screen again.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={buttonClass('primary', 'lg')}
            onClick={() => {
              if (onHome) void Promise.resolve(onHome()).then(() => reset?.())
              else {
                window.location.hash = '#/'
                window.location.reload()
              }
            }}
          >
            Back to Today
          </button>
          {reset && (
            <button type="button" className={buttonClass('secondary', 'lg')} onClick={reset}>
              Try again
            </button>
          )}
          <button
            type="button"
            className={buttonClass('ghost', 'lg')}
            onClick={() => {
              void navigator.clipboard?.writeText(details).then(() => setCopied(true))
            }}
          >
            {copied ? 'Copied' : 'Copy details'}
          </button>
        </div>
        <pre className="m-0 max-h-40 overflow-auto rounded-sm bg-stage-100 p-3 font-mono text-caption text-ink-muted">
          {details}
        </pre>
      </div>
    </div>
  )
}

/** A last line of defence outside the router, for anything that fails before or around a screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error?: unknown }> {
  override state: { error?: unknown } = {}

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Keyline: a screen failed', error, info.componentStack)
  }

  override render() {
    return this.state.error === undefined ? this.props.children : <ErrorScreen error={this.state.error} />
  }
}
