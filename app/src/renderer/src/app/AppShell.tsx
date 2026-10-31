import { Outlet } from '@tanstack/react-router'
import { DeviceChip } from '@/components/shell/DeviceChip'
import { type NavItem, Sidebar } from '@/components/shell/Sidebar'
import { keyCount, useDevice } from '@/stores/device'
import { useSettings } from '@/stores/settings'

const NAV: NavItem[] = [
  { to: '/', label: 'Today', icon: 'home' },
  { to: '/course', label: 'Course', icon: 'map' },
  { to: '/practice', label: 'Practice', icon: 'target' },
  { to: '/theory', label: 'Theory', icon: 'book' },
  { to: '/review', label: 'Review', icon: 'restart' },
  { to: '/codex', label: 'Mood Codex', icon: 'sparkle', group: 'Library' },
  { to: '/music', label: 'My music', icon: 'upload', group: 'Library' },
  { to: '/progress', label: 'Progress', icon: 'chart', group: 'You' },
  { to: '/achievements', label: 'Achievements', icon: 'trophy', group: 'You' },
  { to: '/settings', label: 'Settings', icon: 'sliders', group: 'You' },
  ...(import.meta.env.DEV
    ? [
        { to: '/dev/components', label: 'Components', icon: 'layers', group: 'Developer' } as const,
        { to: '/dev/engine', label: 'Engine lab', icon: 'piano', group: 'Developer' } as const,
      ]
    : []),
]

const isMac = window.keyline?.platform === 'darwin'

/** Sidebar on the left, a draggable title strip across the top, the page scrolling underneath. */
export function AppShell() {
  const device = useDevice()
  const calibration = useSettings((s) => s.calibration)
  return (
    <div className="flex h-full bg-stage-50">
      <Sidebar
        items={NAV}
        topInset={isMac}
        footer={
          <DeviceChip
            connected={device.connected}
            name={device.name}
            keys={keyCount(calibration?.low, calibration?.high)}
            octave={device.octaveShift}
          />
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="app-drag h-9 shrink-0" />
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
