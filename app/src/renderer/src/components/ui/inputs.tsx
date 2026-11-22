import { type ReactNode, useId, useState } from 'react'
import { cn } from '@/lib/cn'
import { Icon } from './Icon'

/** Lets a control be controlled (value + onChange) or uncontrolled (defaultValue). */
function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : inner
  const set = (v: T) => {
    if (!controlled) setInner(v)
    onChange?.(v)
  }
  return [current, set] as const
}

export interface Option<V extends string = string> {
  value: V
  label: string
  /** A second, muted line under the label, e.g. the figure behind a name ("±120 ms"). Segmented controls only. */
  detail?: string
}

/** The visible name of a form control, in sentence case (decisions.md 1). */
export function FieldLabel({
  htmlFor,
  id,
  className,
  children,
}: {
  htmlFor?: string
  id?: string
  className?: string
  children: ReactNode
}) {
  return (
    <label htmlFor={htmlFor} id={id} className={cn('text-body-sm font-semibold text-ink-muted', className)}>
      {children}
    </label>
  )
}

/** A muted line under a control saying what it does; tie it to the control with aria-describedby. */
export function FieldHint({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} className="m-0 max-w-measure text-body-sm text-ink-muted text-pretty">
      {children}
    </p>
  )
}

// ---------------------------------------------------------------- SegmentedControl

interface SegmentedControlProps<V extends string> {
  options: Option<V>[]
  value?: V
  defaultValue?: V
  onChange?: (v: V) => void
  /** Shown above the control, in sentence case, so no control goes unnamed. */
  label: string
  /** A line under the control saying what the choice does. */
  hint?: ReactNode
  /**
   * Keeps the label for screen readers only. Only for a toolbar toggle whose options name themselves ("Map / List",
   * "Wait / Tempo") or a control in a table row whose row heading already names it.
   */
  labelHidden?: boolean
  className?: string
}

/**
 * A choice of two to five options shown side by side. The chosen one takes the neutral selected surface and
 * `aria-pressed` (decisions.md 11).
 */
export function SegmentedControl<V extends string>({
  options,
  value,
  defaultValue,
  onChange,
  label,
  hint,
  labelHidden,
  className,
}: SegmentedControlProps<V>) {
  const hintId = useId()
  // Options are never empty, so the first one is a safe fallback.
  const [current, set] = useControllable(value, (defaultValue ?? options[0]?.value) as V, onChange)
  const twoLine = options.some((o) => o.detail)
  return (
    <fieldset
      aria-label={label}
      aria-describedby={hint ? hintId : undefined}
      className={cn('m-0 min-w-0 border-0 p-0', className)}
    >
      <legend
        className={cn(
          labelHidden ? 'sr-only' : 'float-left mb-2 w-full p-0 text-body-sm font-semibold text-ink-muted',
        )}
      >
        {label}
      </legend>
      <div className="clear-left inline-flex min-w-0 max-w-full flex-wrap gap-0.5 rounded-sm border border-line-control bg-stage-0 p-0.75">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={current === o.value}
            onClick={() => set(o.value)}
            className={cn(
              'rounded-xs px-3 text-body-sm font-semibold text-ink-muted transition-colors duration-control hover:text-ink aria-pressed:bg-selected aria-pressed:text-ink aria-pressed:shadow-ring-control',
              twoLine ? 'flex flex-col items-start py-1.5 text-left' : 'h-7',
            )}
          >
            {o.label}
            {o.detail && (
              <span className="text-caption font-medium text-ink-muted tabular-nums">{o.detail}</span>
            )}
          </button>
        ))}
      </div>
      {hint && (
        <div className="mt-2">
          <FieldHint id={hintId}>{hint}</FieldHint>
        </div>
      )}
    </fieldset>
  )
}

// ---------------------------------------------------------------- Switch

interface SwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (v: boolean) => void
  label: ReactNode
  id?: string
}

export function Switch({ checked, defaultChecked = false, onChange, label, id }: SwitchProps) {
  const [on, set] = useControllable(checked, defaultChecked, onChange)
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => set(!on)}
      className="group inline-flex min-h-8 items-center gap-3 rounded-sm text-left text-body text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <span
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-pill border transition-colors duration-control',
          // On is the neutral selected state, not brass (decisions.md 11): the thumb moves across and turns ink.
          on ? 'border-selected-line bg-selected' : 'border-line-control bg-stage-200',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-3.5 rounded-full transition-[transform,background-color] duration-control',
            on ? 'translate-x-4 bg-ink' : 'bg-ink-faint',
          )}
        />
      </span>
      {label}
    </button>
  )
}

// ---------------------------------------------------------------- Slider

interface SliderProps {
  label: string
  min?: number
  max?: number
  step?: number
  value?: number
  defaultValue?: number
  onChange?: (v: number) => void
  format?: (v: number) => string
  ticks?: string[]
  className?: string
}

export function Slider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onChange,
  format = String,
  ticks,
  className,
}: SliderProps) {
  const id = useId()
  const [current, set] = useControllable(value, defaultValue ?? min, onChange)
  const pct = ((current - min) / (max - min)) * 100
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <span className="text-data font-semibold text-ink tabular-nums">{format(current)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(e) => set(Number(e.target.value))}
        style={{ '--pct': `${pct}%` } as React.CSSProperties}
        className="h-5 w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-pill [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--color-ink-muted)_var(--pct),var(--color-stage-300)_var(--pct))] [&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-stage-0 [&::-webkit-slider-thumb]:bg-ink"
      />
      {ticks && (
        <div className="flex justify-between text-note text-ink-faint tabular-nums">
          {ticks.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Select

interface SelectProps<V extends string> {
  label?: string
  options: Option<V>[]
  value?: V
  defaultValue?: V
  onChange?: (v: V) => void
  className?: string
}

export function Select<V extends string>({
  label,
  options,
  value,
  defaultValue,
  onChange,
  className,
}: SelectProps<V>) {
  const id = useId()
  // Options are never empty, so the first one is a safe fallback.
  const [current, set] = useControllable(value, (defaultValue ?? options[0]?.value) as V, onChange)
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
      <div className="relative">
        <select
          id={id}
          value={current}
          onChange={(e) => set(e.target.value as V)}
          className="h-9 w-full cursor-pointer appearance-none rounded-sm border border-line-control bg-stage-200 pr-9 pl-3 text-body font-medium text-ink"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          size={16}
          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-muted"
        />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- TextField

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  /** A muted line under the field: what to type, or what it is for. */
  hint?: ReactNode
  /** What is wrong and how to fix it; shown under the field in the danger colour and read out. */
  error?: string
  /** Classes for the input itself (its width); `className` styles the wrapper. */
  inputClassName?: string
}

/** The class for a text input, for the rare field that cannot use TextField (a search box inside a toolbar). */
export const inputClass =
  'h-9 rounded-sm border border-line-control bg-stage-200 px-3 text-body font-medium text-ink placeholder:text-ink-faint aria-invalid:border-danger'

/** A labelled text input, the same height as Button and Select so a row of them lines up. */
export function TextField({ label, hint, error, className, inputClassName, ...rest }: TextFieldProps) {
  const id = useId()
  const hintId = useId()
  const errorId = useId()
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <input
        id={id}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={cn(inputClass, inputClassName)}
        {...rest}
      />
      {hint && <FieldHint id={hintId}>{hint}</FieldHint>}
      {error && (
        <p id={errorId} role="alert" className="m-0 text-body-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
