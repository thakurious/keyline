import { Button } from '@/components/ui/Button'
import { useSettings } from '@/stores/settings'

/** Moves the sound up or down an octave at a time, for a small keyboard or an instrument that sounds thin or muddy. */
export function SoundOctave() {
  const octave = useSettings((s) => s.soundOctave)
  const update = useSettings((s) => s.update)
  const set = (n: number) => update({ soundOctave: Math.max(-2, Math.min(2, n)) })
  return (
    <div
      className="flex items-center gap-1"
      title="Moves the sound up or down by octaves. The keys you are asked to play do not change."
    >
      <Button
        size="sm"
        variant="ghost"
        icon="chevronLeft"
        label="Sound an octave lower"
        disabled={octave <= -2}
        onClick={() => set(octave - 1)}
      />
      <span className="min-w-28 whitespace-nowrap text-center text-body-sm tabular-nums">
        Sound octave {octave > 0 ? `+${octave}` : octave}
      </span>
      <Button
        size="sm"
        variant="ghost"
        icon="chevronRight"
        label="Sound an octave higher"
        disabled={octave >= 2}
        onClick={() => set(octave + 1)}
      />
    </div>
  )
}
