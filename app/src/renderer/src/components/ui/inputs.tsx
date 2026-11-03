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
}

export function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="text-label font-semibold text-ink-muted uppercase">
      {children}
    </label>
  )
}

// ---------------------------------------------------------------- SegmentedControl

interface SegmentedControlProps<V extends string> {
  options: Option<V>[]
  value?: V
  defaultValue?: V
  onChange?: (v: V) => void
  label: string
  className?: string
}

export function SegmentedControl<V extends string>({
  options,
  value,
  defaultValue,
  onChange,
  label,
  className,
}: SegmentedControlProps<V>) {
  // Options are never empty, so the first one is a safe fallback.
  const [current, set] = useControllable(value, (defaultValue ?? options[0]?.value) as V, onChange)
  return (
    <fieldset
      aria-label={label}
      className={cn(
        'm-0 inline-flex min-w-0 gap-0.5 self-start rounded-sm border border-line-control bg-stage-0 p-[3px]',
        className,
      )}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={current === o.value}
          onClick={() => set(o.value)}
          className="h-7 rounded-[4px] px-3 text-body-sm font-semibold text-ink-muted hover:text-ink aria-pressed:bg-stage-300 aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgba(0,0,0,.4)]"
        >
          {o.label}
        </button>
      ))}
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
      className="group inline-flex min-h-8 items-center gap-3 text-left text-body text-ink focus-visible:outline-none"
    >
      <span
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full border transition-colors group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-focus',
          on ? 'border-brass bg-brass' : 'border-line-control bg-stage-300',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-3.5 rounded-full transition-[transform,background-color]',
            on ? 'translate-x-4 bg-on-brass' : 'bg-ink-muted',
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
        <span className="font-mono text-data font-medium text-ink tabular">{format(current)}</span>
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
        className="h-5 w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--color-brass)_var(--pct),var(--color-stage-300)_var(--pct))] [&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-brass [&::-webkit-slider-thumb]:bg-ink"
      />
      {ticks && (
        <div className="flex justify-between font-mono text-[10px]/[12px] text-ink-faint">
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
}

export function TextField({ label, className, ...rest }: TextFieldProps) {
  const id = useId()
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <input
        id={id}
        className="h-10 rounded-sm border border-line-control bg-stage-200 px-3 text-[15px] font-medium text-ink placeholder:text-ink-faint"
        {...rest}
      />
    </div>
  )
}
