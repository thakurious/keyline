import { audio, useAudio } from '@/audio/engine'
import { instrumentById } from '@/audio/instruments'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Notice'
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
    <Notice
      tone="danger"
      action={
        <Button
          size="sm"
          onClick={() => void audio.setInstrument(instrument === failed ? failed : instrument)}
        >
          Try again
        </Button>
      }
    >
      {name} could not be loaded. {using ? `You will hear the ${using} instead.` : 'There may be no sound.'}
    </Notice>
  )
}
