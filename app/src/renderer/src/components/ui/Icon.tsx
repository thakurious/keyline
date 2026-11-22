import type { ReactElement, SVGProps } from 'react'
import { cn } from '@/lib/cn'

type Shape = ReactElement<SVGProps<SVGElement>>

// Keyline's own stroke icon set: 24px grid, 1.75 stroke, round caps and joins, drawn in currentColor.
const ICONS = {
  play: [<path key="a" d="M7 5l12 7-12 7z" />],
  pause: [<path key="a" d="M8 5v14M16 5v14" />],
  restart: [<path key="a" d="M4 12a8 8 0 1 0 2.4-5.7" />, <path key="b" d="M4 4v4.5h4.5" />],
  loop: [
    <path key="a" d="M17 3l3 3-3 3" />,
    <path key="b" d="M4 11V9a3 3 0 0 1 3-3h13" />,
    <path key="c" d="M7 21l-3-3 3-3" />,
    <path key="d" d="M20 13v2a3 3 0 0 1-3 3H4" />,
  ],
  metronome: [
    <path key="a" d="M6 21L9.5 3h5L18 21z" />,
    <path key="b" d="M12 15l6-8" />,
    <path key="c" d="M7.5 15h9" />,
  ],
  sliders: [
    <path key="a" d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />,
    <circle key="b" cx={15} cy={6} r={2} />,
    <circle key="c" cx={9} cy={12} r={2} />,
    <circle key="d" cx={17} cy={18} r={2} />,
  ],
  lock: [
    <rect key="a" x={5} y={11} width={14} height={10} rx={2} />,
    <path key="b" d="M8 11V8a4 4 0 0 1 8 0v3" />,
  ],
  check: [<path key="a" d="M5 12.5l4.5 4.5L19 7" />],
  star: [<path key="a" d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" />],
  flame: [
    <path
      key="a"
      d="M12 3c.8 3.3 5 5.4 5 10a5 5 0 0 1-10 0c0-2.4 1.3-4 2.4-5 .3 1.5 1 2.5 2 3 .2-3 .6-5.4.6-8z"
    />,
  ],
  trophy: [
    <path key="a" d="M8 4h8v5a4 4 0 0 1-8 0z" />,
    <path key="b" d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" />,
    <path key="c" d="M12 13v4M8 21h8M9.5 17h5" />,
  ],
  piano: [
    <rect key="a" x={3} y={5} width={18} height={14} rx={2} />,
    <path key="b" d="M7.5 19v-5M12 19v-5M16.5 19v-5" />,
    <path key="c" d="M6 5v9h3V5M15 5v9h3V5" />,
  ],
  map: [<path key="a" d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" />, <path key="b" d="M9 4v14M15 6v14" />],
  target: [
    <circle key="a" cx={12} cy={12} r={9} />,
    <circle key="b" cx={12} cy={12} r={5} />,
    <circle key="c" cx={12} cy={12} r={1} />,
  ],
  chart: [<path key="a" d="M4 20V11M10 20V5M16 20v-6M3 20h18" />],
  home: [<path key="a" d="M4 11l8-6.5 8 6.5v9H14v-6h-4v6H4z" />],
  ear: [
    <path key="a" d="M7 10a5 5 0 0 1 10 0c0 3.2-3 4.2-3 7.5a3 3 0 0 1-5.5 1.6" />,
    <path key="b" d="M10 10a2 2 0 0 1 4 0c0 1.2-1 1.8-1.6 2.4" />,
  ],
  upload: [
    <path key="a" d="M12 15V4M7 9l5-5 5 5" />,
    <path key="b" d="M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4" />,
  ],
  download: [<path key="a" d="M12 4v11M7 10l5 5 5-5" />, <path key="b" d="M5 20h14" />],
  chevronRight: [<path key="a" d="M9 6l6 6-6 6" />],
  chevronLeft: [<path key="a" d="M15 6l-6 6 6 6" />],
  chevronDown: [<path key="a" d="M6 9l6 6 6-6" />],
  snow: [
    <path key="a" d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />,
    <path key="b" d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5" />,
  ],
  note: [
    <path key="a" d="M9 18V5l11-2v13" />,
    <circle key="b" cx={6} cy={18} r={3} />,
    <circle key="c" cx={17} cy={16} r={3} />,
  ],
  clock: [<circle key="a" cx={12} cy={12} r={9} />, <path key="b" d="M12 7v5l3 2" />],
  layers: [<path key="a" d="M12 3l9 5-9 5-9-5z" />, <path key="b" d="M3 13l9 5 9-5" />],
  sparkle: [
    <path
      key="a"
      d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"
    />,
  ],
  book: [<path key="a" d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />, <path key="b" d="M4 19V5M8 7h7" />],
  volume: [
    <path key="a" d="M4 9v6h4l5 4V5L8 9z" />,
    <path key="b" d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" />,
  ],
  search: [<circle key="a" cx={11} cy={11} r={6.5} />, <path key="b" d="M16 16l4.5 4.5" />],
  info: [<circle key="a" cx={12} cy={12} r={9} />, <path key="b" d="M12 11v5.5M12 7.6v.1" />],
  alert: [<path key="a" d="M12 4L2.8 19.5h18.4z" />, <path key="b" d="M12 10v4.5M12 17.2v.1" />],
  close: [<path key="a" d="M6 6l12 12M18 6L6 18" />],
  plus: [<path key="a" d="M12 5v14M5 12h14" />],
  minus: [<path key="a" d="M5 12h14" />],
} satisfies Record<string, Shape[]>

export type IconName = keyof typeof ICONS
export const ICON_NAMES = Object.keys(ICONS) as IconName[]

interface IconProps {
  name: IconName
  size?: number
  /** Give a label only when the icon stands alone and carries meaning. */
  label?: string
  className?: string
}

export function Icon({ name, size = 18, label, className }: IconProps) {
  return (
    <svg
      className={cn(
        'shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.75]',
        className,
      )}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {ICONS[name]}
    </svg>
  )
}
