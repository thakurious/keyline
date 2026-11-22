import { cn } from '@/lib/cn'
import { TIER_COLOR, TIER_LABEL, type Tier, TierSwatch } from './rewards'

export function tierOf(value: number | undefined): Tier {
  if (!value || value <= 0) return 'none'
  if (value < 0.5) return 'bronze'
  if (value < 0.8) return 'silver'
  if (value < 1) return 'gold'
  return 'platinum'
}

interface MasteryHeatmapProps {
  rows: string[]
  cols: string[]
  /** rows × cols, each 0 to 1. */
  values: number[][]
  legend?: boolean
  /** Names the table for screen readers, e.g. "Mastery by key and skill". */
  label?: string
}

/**
 * Mastery by key and skill, as a table: each cell takes its tier's colour from the tier tokens, the same encoding as
 * the Skill Tree (audit S30), and carries the tier's name for screen readers (S47). Figures are Hanken with tabular
 * figures (decisions.md 3).
 */
export function MasteryHeatmap({
  rows,
  cols,
  values,
  legend = true,
  label = 'Mastery by key',
}: MasteryHeatmapProps) {
  return (
    <div className="min-w-0">
      <table className="w-full border-separate border-spacing-0.75 text-caption font-medium text-ink-muted tabular-nums">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            <td />
            {cols.map((c) => (
              <th key={c} scope="col" className="pb-1 text-center font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={r}>
              <th scope="row" className="pr-2 text-left font-medium whitespace-nowrap text-ink">
                {r}
              </th>
              {cols.map((c, ci) => {
                const tier = tierOf(values[ri]?.[ci])
                return (
                  <td
                    key={`${r}-${c}`}
                    title={`${r} ${c}: ${TIER_LABEL[tier]}`}
                    className={cn(
                      // A cell of the grid, sized by the table; 26px tall so a row reads as a band.
                      'h-6.5 min-w-5.5 rounded-xs p-0',
                      tier === 'none' && 'border border-line bg-stage-200',
                    )}
                    style={tier === 'none' ? undefined : { background: TIER_COLOR[tier] }}
                  >
                    <span className="sr-only">{TIER_LABEL[tier]}</span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {legend && (
        <ul className="m-0 mt-3 flex list-none flex-wrap items-center gap-x-4 gap-y-2 p-0 text-caption font-medium text-ink-muted">
          {(['none', 'bronze', 'silver', 'gold', 'platinum'] as const).map((t) => (
            <li key={t} className="flex items-center gap-1.5">
              <TierSwatch tier={t} size="sm" />
              {TIER_LABEL[t]}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
