import { useEffect, useState } from 'react'

/**
 * A live region that stays on the page for the life of a screen and reads out the latest `message` (a judgement, a
 * quiz answer, a saved backup). Screen readers often skip a live region that is inserted with its text already in it,
 * so put one of these on the screen once and change its message, instead of mounting a new one per update.
 *
 * The same message twice in a row is read twice: pass a changing `id` (the event's id) to say it is new.
 */
export function LiveRegion({
  message,
  id,
  assertive,
  visible,
  className,
}: {
  message?: string
  /** Changes when the same text should be read again. */
  id?: string | number
  /** For errors that need attention now; polite otherwise. */
  assertive?: boolean
  /** Shows the text too; by default the region is only heard. */
  visible?: boolean
  className?: string
}) {
  const [text, setText] = useState('')
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new id is the signal to read the same words again
  useEffect(() => {
    // Clear first, then set on the next frame, so a repeat of the same words is announced again.
    setText('')
    if (!message) return
    const frame = requestAnimationFrame(() => setText(message))
    return () => cancelAnimationFrame(frame)
  }, [message, id])
  return (
    <div
      role={assertive ? 'alert' : 'status'}
      aria-live={assertive ? 'assertive' : 'polite'}
      aria-atomic="true"
      className={visible ? className : 'sr-only'}
    >
      {text}
    </div>
  )
}
