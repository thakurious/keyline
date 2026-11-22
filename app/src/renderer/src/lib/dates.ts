/** Today as a local date (YYYY-MM-DD), so streaks and day stats follow the player's own midnight. */
export function localDate(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * A date for the player to read, in their own locale: "19 Nov", with the year added when it is not this year
 * ("19 Nov 2025"). Returns an empty string for a missing or invalid date.
 */
export function formatDay(value: string | number | Date | undefined, now = new Date()): string {
  if (value === undefined) return ''
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  }).format(d)
}
