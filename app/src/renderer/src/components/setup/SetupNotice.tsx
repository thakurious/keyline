import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/cn'
import { useDevice } from '@/stores/device'
import { useSettings } from '@/stores/settings'
import { buttonClass } from '../ui/Button'
import { Icon } from '../ui/Icon'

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

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-md border border-sky/40 bg-[color-mix(in_oklab,var(--color-sky)_8%,var(--color-stage-100))] px-5 py-4">
      <Icon name="piano" size={22} className="text-sky" />
      <p className="m-0 min-w-[280px] flex-1 text-[15px]/6">{message}</p>
      {action && (
        <Link to={action.to} className={cn(buttonClass('primary'), 'no-underline')}>
          {action.label}
        </Link>
      )}
    </div>
  )
}
