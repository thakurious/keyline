import { Link } from '@tanstack/react-router'
import { useDevice } from '@/stores/device'
import { useSettings } from '@/stores/settings'
import { buttonClass } from '../ui/Button'
import { Notice } from '../ui/Notice'

/** A gentle prompt on Today when the keyboard isn't connected or hasn't been measured yet. */
export function SetupNotice() {
  const { status, connected, name } = useDevice()
  const calibration = useSettings((s) => s.calibration)

  let message: string | undefined
  let action: { to: string; label: string } | undefined
  if (status === 'ready' && !connected) {
    message =
      'Plug in your MIDI keyboard. Keyline will find it straight away, and you won’t need to restart anything.'
  } else if (status === 'denied' || status === 'unsupported') {
    message =
      'Keyline can’t reach MIDI on this computer right now. Restart the app, and if that doesn’t help, check Settings.'
    action = { to: '/settings', label: 'Open Settings' }
  } else if (connected && !calibration) {
    message = `Your ${name ?? 'keyboard'} is connected. Before your first lesson, let’s measure it so every exercise fits under your hands.`
    action = { to: '/setup/calibrate', label: 'Measure my keyboard' }
  } else if (connected && calibration && name && calibration.deviceName !== name) {
    message = `This looks like a different keyboard from the one you measured (${calibration.deviceName}). Measure it again so lessons fit its size.`
    action = { to: '/setup/calibrate', label: 'Measure this keyboard' }
  }
  if (!message) return null

  // Secondary, not brass: the page's one brass action stays the lesson (decisions.md 6).
  return (
    <Notice
      icon="piano"
      action={
        action && (
          <Link to={action.to} className={buttonClass('secondary')}>
            {action.label}
          </Link>
        )
      }
    >
      {message}
    </Notice>
  )
}
