import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { cn } from '@/lib/cn'
import { Icon, type IconName } from './Icon'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

// Hover and press use `not-disabled` and `not-aria-disabled` rather than `enabled`, so a link styled as a button (which
// is never :enabled) answers the pointer too.
const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-brass text-on-brass hover:not-disabled:not-aria-disabled:bg-brass-bright',
  secondary: 'border-line-control bg-stage-200 text-ink hover:not-disabled:not-aria-disabled:bg-stage-300',
  ghost:
    'bg-transparent text-ink-muted hover:not-disabled:not-aria-disabled:bg-stage-200 hover:not-disabled:not-aria-disabled:text-ink',
  danger: 'border-danger bg-transparent text-danger hover:not-disabled:not-aria-disabled:bg-danger/14',
}

const SIZE: Record<ButtonSize, { box: string; icon: number; square: string }> = {
  sm: { box: 'h-7 px-2.5 text-caption', icon: 14, square: 'w-7 px-0' },
  md: { box: 'h-9 px-4 text-body', icon: 16, square: 'w-9 px-0' },
  lg: { box: 'h-11 px-5.5 text-body-lg', icon: 20, square: 'w-11 px-0' },
}

/**
 * Shared look, so links can be styled as buttons too. A link that cannot be followed yet takes `aria-disabled`, which
 * dims it and stops the pointer like a disabled button.
 */
export function buttonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md', square = false) {
  return cn(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-transparent font-semibold leading-4 tracking-[0.01em] no-underline transition-[background-color,border-color,color,box-shadow,transform] duration-control active:not-disabled:not-aria-disabled:translate-y-px active:not-disabled:not-aria-disabled:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45',
    VARIANT[variant],
    SIZE[size].box,
    square && SIZE[size].square,
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: IconName
  iconRight?: IconName
  /** Required when the button shows only an icon. */
  label?: string
  /** Shows a shimmer and ignores clicks while something is being done. */
  loading?: boolean
  children?: ReactNode
  ref?: Ref<HTMLButtonElement>
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconRight,
  label,
  loading = false,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const iconOnly = Boolean(icon) && !children
  const iconSize = SIZE[size].icon
  return (
    <button
      type={type}
      aria-label={iconOnly ? label : rest['aria-label']}
      title={iconOnly ? label : undefined}
      className={cn(
        buttonClass(variant, size, iconOnly),
        loading && 'kl-loading pointer-events-none',
        className,
      )}
      aria-busy={loading || undefined}
      {...rest}
    >
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
      {iconRight && <Icon name={iconRight} size={iconSize} />}
    </button>
  )
}
