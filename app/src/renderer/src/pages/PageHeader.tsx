import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  intro?: ReactNode
  aside?: ReactNode
  eyebrow?: ReactNode
}

export function PageHeader({ title, intro, aside, eyebrow }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex max-w-[720px] flex-col gap-2">
        {eyebrow && <div className="text-label font-semibold text-ink-muted uppercase">{eyebrow}</div>}
        <h1 className="m-0 font-display text-[40px]/[46px] font-medium tracking-[-0.01em]">{title}</h1>
        {intro && <p className="m-0 text-[16px]/[25px] text-ink-muted">{intro}</p>}
      </div>
      {aside}
    </header>
  )
}
