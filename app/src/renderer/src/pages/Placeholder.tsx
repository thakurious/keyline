import { Badge } from '@/components/ui/Badge'
import { PageHeader } from './PageHeader'

interface PlaceholderProps {
  title: string
  intro: string
  step: string
}

/** A page that exists in the navigation but hasn't been built yet. Says plainly what it will be. */
export function Placeholder({ title, intro, step }: PlaceholderProps) {
  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-10 pt-2 pb-12">
      <PageHeader title={title} intro={intro} />
      <div className="flex flex-wrap items-center gap-3 rounded-md border border-dashed border-line-control p-5 text-body text-ink-muted">
        <Badge tone="sky">Not built yet</Badge>
        This page arrives in {step}. The finished design is on the Keyline Screens canvas.
      </div>
    </div>
  )
}
