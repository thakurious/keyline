import { useCallback, useState } from 'react'
import { ArticulationPicker } from '@/components/shell/ArticulationPicker'
import { InstrumentPicker } from '@/components/shell/InstrumentPicker'
import { SoundOctave } from '@/components/shell/SoundOctave'
import { Button } from '@/components/ui/Button'
import { FieldHint, Switch } from '@/components/ui/inputs'
import { Popover } from '@/components/ui/Popover'

/**
 * Everything about how the exercise sounds, folded into one place so the play header keeps to what the player needs
 * mid-exercise (audit PL2): the instrument and how it is played, the sound octave (with its explanation, PL8), and, in
 * Tempo mode only, the metronome.
 */
export function SoundPopover({
  tempoMode,
  metronome,
  onMetronome,
}: {
  tempoMode: boolean
  metronome: boolean
  onMetronome: (on: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  return (
    <div className="relative">
      <Button
        size="sm"
        variant={open ? 'secondary' : 'ghost'}
        icon="sliders"
        iconRight="chevronDown"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        Sound
      </Button>
      <Popover open={open} onClose={close} label="Sound">
        <div className="flex flex-col gap-1.5">
          <span className="text-body-sm font-semibold text-ink-muted">Instrument</span>
          <div className="flex gap-2">
            <InstrumentPicker className="h-9 min-w-0 max-w-none flex-1" />
            <ArticulationPicker className="h-9 min-w-0 max-w-none flex-1" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <SoundOctave />
          <FieldHint>
            Moves the sound up or down by octaves. The keys you are asked to play do not change.
          </FieldHint>
        </div>
        {tempoMode && <Switch label="Metronome click" checked={metronome} onChange={onMetronome} />}
      </Popover>
    </div>
  )
}
