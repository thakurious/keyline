import { toPhysical } from '@/midi/octave'
import { useDevice } from '@/stores/device'
import { useSettings } from '@/stores/settings'
import { Keyboard, type KeyboardProps, type KeyState } from './Keyboard'

/** The player's own keyboard, drawn at its calibrated size, lighting up the keys they hold. */
export function LiveKeyboard(props: Omit<KeyboardProps, 'keys' | 'low' | 'high' | 'middleC'>) {
  const held = useDevice((s) => s.held)
  const shift = useDevice((s) => s.octaveShift)
  const calibration = useSettings((s) => s.calibration)
  const middleC = useSettings((s) => s.middleC)
  const keyLabels = useSettings((s) => s.keyLabels)

  const low = calibration?.low ?? 48
  const high = calibration?.high ?? 72
  const keys: Partial<Record<number, KeyState>> = {}
  for (const note of held) {
    keys[calibration ? toPhysical(note, shift) : note] = { status: 'held', role: 'melody' }
  }
  return (
    <Keyboard
      low={low}
      high={high}
      keys={keys}
      middleC={middleC}
      labels={keyLabels === 'none' ? 'none' : 'c'}
      names={keyLabels === 'all'}
      {...props}
    />
  )
}
