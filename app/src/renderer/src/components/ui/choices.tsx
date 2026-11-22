import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Icon } from './Icon'

/*
 * Choosing things: cards for a choice with a description (a style, a mood, an instrument), chips for short ones (a key,
 * a mood name, an instrument in a band). Selected is one neutral treatment everywhere: the stage-300 surface with an ink
 * border, plus aria-pressed or a checked input (decisions.md 11). Brass is never selection; sky is guidance. The focus
 * ring shows on the visible card or chip, never on a hidden input (audit S17).
 */

const FOCUS_WITHIN =
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus'

const CARD =
  'flex min-w-0 cursor-pointer flex-col gap-1 rounded-md border p-3 text-left transition-colors duration-control'
const CARD_OFF = 'border-line bg-stage-0 hover:bg-stage-200'
const CARD_ON = 'border-selected-line bg-selected'

interface ChoiceCardProps {
  /** Checked (radio, checkbox) or pressed (a toggle button). */
  selected: boolean
  /** Called when the player picks it (radio), or toggles it (checkbox and button). */
  onChange: () => void
  title: ReactNode
  description?: ReactNode
  /**
   * `radio` for one of a set (give the set the same `name`, inside a fieldset with a legend), `checkbox` for any of a
   * set, `button` for a card that toggles on its own (aria-pressed).
   */
  type?: 'radio' | 'checkbox' | 'button'
  name?: string
  disabled?: boolean
  className?: string
  /** Anything under the description: a mini keyboard, a badge. */
  children?: ReactNode
}

/** A card the player chooses: a title, a short description, and the neutral selected state. */
export function ChoiceCard({
  selected,
  onChange,
  title,
  description,
  type = 'radio',
  name,
  disabled,
  className,
  children,
}: ChoiceCardProps) {
  const body = (
    <>
      <span className="font-semibold text-ink">{title}</span>
      {description && <span className="text-body-sm text-ink-muted">{description}</span>}
      {children}
    </>
  )
  if (type === 'button')
    return (
      <button
        type="button"
        aria-pressed={selected}
        disabled={disabled}
        onClick={onChange}
        className={cn(
          CARD,
          selected ? CARD_ON : CARD_OFF,
          'disabled:cursor-not-allowed disabled:opacity-45',
          className,
        )}
      >
        {body}
      </button>
    )
  return (
    <label
      className={cn(
        CARD,
        FOCUS_WITHIN,
        selected ? CARD_ON : CARD_OFF,
        disabled && 'cursor-not-allowed opacity-45',
        className,
      )}
    >
      <input
        type={type}
        name={name}
        checked={selected}
        disabled={disabled}
        onChange={onChange}
        className="sr-only"
      />
      {body}
    </label>
  )
}

const CHIP =
  'inline-flex h-7.5 items-center gap-1.5 whitespace-nowrap rounded-pill border px-3 text-body-sm font-medium transition-colors duration-control'
const CHIP_OFF = 'border-line-control text-ink-muted hover:bg-stage-200 hover:text-ink'
const CHIP_ON = 'border-selected-line bg-selected text-ink'

interface ChipProps {
  selected: boolean
  onChange: () => void
  children: ReactNode
  /** Shows a tick when selected, for chips where several can be on at once. */
  tick?: boolean
  disabled?: boolean
  /** A name for screen readers when the visible text is not enough (a colour swatch, a short code). */
  label?: string
  className?: string
}

/** A short choice in sentence case ("C major", "Strings"): a toggle button with the neutral selected state. */
export function Chip({ selected, onChange, children, tick, disabled, label, className }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        CHIP,
        selected ? CHIP_ON : CHIP_OFF,
        'disabled:cursor-not-allowed disabled:opacity-45',
        className,
      )}
    >
      {tick && selected && <Icon name="check" size={14} />}
      {children}
    </button>
  )
}

interface ChipGroupBase<V extends string> {
  /** The name of the set, shown above the chips in sentence case. */
  label: string
  /** Keeps the label for screen readers only, when a heading right above already names the set. */
  labelHidden?: boolean
  options: { value: V; label: ReactNode; disabled?: boolean }[]
  className?: string
}

type ChipGroupProps<V extends string> = ChipGroupBase<V> &
  (
    | { multiple?: false; value: V | undefined; onChange: (v: V) => void }
    | { multiple: true; value: V[]; onChange: (v: V[]) => void }
  )

/** A set of chips: one of them (like a segmented control that wraps) or, with `multiple`, any of them. */
export function ChipGroup<V extends string>(props: ChipGroupProps<V>) {
  const { label, labelHidden, options, className } = props
  const isOn = (v: V) => (props.multiple ? props.value.includes(v) : props.value === v)
  const pick = (v: V) => {
    if (props.multiple) props.onChange(isOn(v) ? props.value.filter((x) => x !== v) : [...props.value, v])
    else props.onChange(v)
  }
  return (
    <fieldset aria-label={label} className={cn('m-0 min-w-0 border-0 p-0', className)}>
      <legend
        className={
          labelHidden ? 'sr-only' : 'float-left mb-2 w-full p-0 text-body-sm font-semibold text-ink-muted'
        }
      >
        {label}
      </legend>
      <div className="clear-left flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip
            key={o.value}
            selected={isOn(o.value)}
            onChange={() => pick(o.value)}
            disabled={o.disabled}
            tick={props.multiple}
          >
            {o.label}
          </Chip>
        ))}
      </div>
    </fieldset>
  )
}
