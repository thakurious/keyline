import type { NavStyle } from '@/stores/settings'

/** A small drawing of each kind of navigation, for the Settings choice: where the navigation sits in the window. */
export function NavPreview({ style }: { style: NavStyle }) {
  return (
    <svg viewBox="0 0 120 72" aria-hidden className="mt-2 w-full rounded-sm border border-line bg-stage-50">
      {style === 'classic' && (
        <>
          <rect x={0} y={0} width={26} height={72} className="fill-stage-0" />
          {[10, 18, 26, 34, 42].map((y) => (
            <rect key={y} x={5} y={y} width={16} height={3} rx={1.5} className="fill-line-control" />
          ))}
          <rect x={34} y={10} width={50} height={5} rx={2} className="fill-ink-faint" />
          <rect x={34} y={24} width={78} height={36} rx={3} className="fill-stage-100" />
        </>
      )}
      {style === 'octave' && (
        <>
          <rect x={0} y={0} width={120} height={10} className="fill-stage-0" />
          <rect x={10} y={20} width={50} height={5} rx={2} className="fill-ink-faint" />
          <rect x={10} y={32} width={100} height={20} rx={3} className="fill-stage-100" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect
              key={i}
              x={32 + i * 8}
              y={57}
              width={7}
              height={11}
              rx={1}
              className={i === 0 ? 'fill-key-ivory' : 'fill-stage-300'}
            />
          ))}
          {[0, 1, 3, 4, 5].map((i) => (
            <rect key={i} x={37 + i * 8} y={57} width={5} height={6} rx={1} className="fill-stage-0" />
          ))}
        </>
      )}
      {style === 'compass' && (
        <>
          <rect x={0} y={0} width={120} height={12} className="fill-stage-0" />
          {[34, 50, 66, 82].map((x, i) => (
            <rect
              key={x}
              x={x}
              y={4}
              width={12}
              height={4}
              rx={2}
              className={i === 0 ? 'fill-ink' : 'fill-line-control'}
            />
          ))}
          <rect x={10} y={22} width={50} height={5} rx={2} className="fill-ink-faint" />
          <rect x={10} y={34} width={100} height={30} rx={3} className="fill-stage-100" />
        </>
      )}
    </svg>
  )
}
