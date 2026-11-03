import { audio, useAudio } from '@/audio/engine'
import { instrumentById } from '@/audio/instruments'
import { Button } from '@/components/ui/Button'
import { useSettings } from '@/stores/settings'

/** Says so, and offers a retry, when the chosen instrument could not be loaded, instead of leaving the keyboard silent. */
export function AudioNotice() {
  const failed = useAudio((s) => s.failed)
  const playing = useAudio((s) => s.instrumentId)
  const instrument = useSettings((s) => s.instrument)
  if (!failed) return null
  const name = instrumentById(failed).label
  const using = playing && playing !== failed ? instrumentById(playing).label : undefined
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-md border border-danger/60 bg-danger/10 px-4 py-2 text-body-sm"
    >
      <span className="flex-1">
        {name} could not be loaded. {using ? `You will hear the ${using} instead.` : 'There may be no sound.'}
      </span>
      <Button size="sm" onClick={() => void audio.setInstrument(instrument === failed ? failed : instrument)}>
        Try again
      </Button>
    </div>
  )
}
