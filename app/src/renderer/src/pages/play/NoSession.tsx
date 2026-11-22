import { Link } from '@tanstack/react-router'
import { buttonClass } from '@/components/ui/Button'

/**
 * What the play view and its results show when there is no session to show (opened from a bookmark, or after a
 * restart): one empty state for both, with the one action that gets the player somewhere (audit PL7).
 */
export function NoSession({ title, children }: { title: string; children: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 bg-stage-50 p-10 text-center">
      <div className="app-drag fixed inset-x-0 top-0 h-9" />
      <h1 className="m-0 font-display text-display-section font-medium text-balance">{title}</h1>
      <p className="m-0 max-w-measure text-body-lg text-ink-muted text-pretty">{children}</p>
      <Link to="/" className={buttonClass('primary', 'md')}>
        Back to Today
      </Link>
    </div>
  )
}
