import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useCampaign } from '@/app/useProgressView'
import { INSTRUMENTS } from '@/audio/instruments'
import { isUnlocked, newInstruments } from '@/audio/unlocks'
import { CelebrationLayer } from '@/components/game/CelebrationLayer'
import { NextUpRing } from '@/components/game/NextUp'
import { AudioNotice } from '@/components/shell/AudioNotice'
import { CommandPalette } from '@/components/shell/CommandPalette'
import { CompassNav } from '@/components/shell/CompassNav'
import { DeviceChip } from '@/components/shell/DeviceChip'
import { type NavItem, OCTAVE_WHITE } from '@/components/shell/nav'
import { OctaveDock } from '@/components/shell/OctaveDock'
import { Sidebar } from '@/components/shell/Sidebar'
import { StudioMap } from '@/components/shell/StudioMap'
import { TopBar } from '@/components/shell/TopBar'
import { Button } from '@/components/ui/Button'
import { SKINS } from '@/content/skins'
import { dueSkills } from '@/engine/review'
import { branchStates, FAMILY_LABEL, NODE_BY_ID, treeState } from '@/engine/skilltree'
import { isOwned, newSkins } from '@/engine/skins'
import { cn } from '@/lib/cn'
import { useCelebrations } from '@/stores/celebrations'
import { keyCount, useDevice } from '@/stores/device'
import { useProgress } from '@/stores/progress'
import { useSettings } from '@/stores/settings'

const NAV: NavItem[] = [
  { to: '/', label: 'Today', icon: 'home' },
  { to: '/course', label: 'Course', icon: 'map' },
  { to: '/practice', label: 'Practice', icon: 'target' },
  { to: '/theory', label: 'Theory', icon: 'book' },
  { to: '/review', label: 'Review', icon: 'restart' },
  { to: '/codex', label: 'Mood codex', icon: 'sparkle', group: 'Library' },
  { to: '/orchestra', label: 'Orchestra', icon: 'piano', group: 'Library' },
  { to: '/film', label: 'Your film', icon: 'note', group: 'Library' },
  { to: '/music', label: 'My music', icon: 'upload', group: 'Library' },
  { to: '/progress', label: 'Progress', icon: 'chart', group: 'You' },
  { to: '/skills', label: 'Skill tree', icon: 'layers', group: 'You' },
  { to: '/achievements', label: 'Achievements', icon: 'trophy', group: 'You' },
  { to: '/wardrobe', label: 'Wardrobe', icon: 'sparkle', group: 'You' },
  { to: '/settings', label: 'Settings', icon: 'sliders', group: 'You' },
  // Developer pages, only in development builds (decisions.md 9): the film listening lab left the player's Library.
  ...(import.meta.env.DEV
    ? [
        { to: '/dev/components', label: 'Components', icon: 'layers', group: 'Developer' } as const,
        { to: '/lab', label: 'Film listening lab', icon: 'ear', group: 'Developer' } as const,
        { to: '/dev/engine', label: 'Exercise lab', icon: 'piano', group: 'Developer' } as const,
      ]
    : []),
]

const isMac = window.keyline?.platform === 'darwin'

/** Sidebar on the left, a draggable title strip across the top, the page scrolling underneath. */
export function AppShell() {
  const device = useDevice()
  const calibration = useSettings((s) => s.calibration)
  const snapshot = useProgress((s) => s.snapshot)
  const loaded = useProgress((s) => s.loaded)
  const onboarded = useSettings((s) => s.onboarded)
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (r) => r.location.pathname })
  const navStyle = useSettings((s) => s.navStyle)
  const [studio, setStudio] = useState(false)
  const [jump, setJump] = useState(false)
  const { status } = useCampaign()
  const next = (status.find((m) => m.state === 'current') ?? status.find((m) => m.needsChapter))?.mission

  // Ctrl K (⌘K on a Mac) opens the jump-to box in every kind of navigation; in Octave Alt+1 to Alt+7 play the white keys.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.code === 'KeyK') {
        e.preventDefault()
        setJump((open) => !open)
      } else if (
        navStyle === 'octave' &&
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        /^Digit[1-7]$/.test(e.code)
      ) {
        const to = OCTAVE_WHITE[Number(e.code.slice(5)) - 1]
        if (to) {
          e.preventDefault()
          void navigate({ to })
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navStyle, navigate])

  // A first run goes to the welcome. Anyone with progress from before the welcome existed has clearly started.
  useEffect(() => {
    if (!loaded || onboarded) return
    const started =
      calibration !== undefined ||
      snapshot.chapters.length > 0 ||
      Object.keys(snapshot.missions).length > 0 ||
      Object.keys(snapshot.skills).length > 0 ||
      Object.keys(snapshot.theory).length > 0
    if (started) useSettings.getState().update({ onboarded: true })
    else void navigate({ to: '/welcome' })
  }, [loaded, onboarded, calibration, snapshot, navigate])

  // The first time, whatever is already open counts as seen: only what unlocks from now on is new.
  const seen = useSettings((s) => s.seenInstruments)
  useEffect(() => {
    if (!loaded || seen) return
    const open = INSTRUMENTS.filter((i) => isUnlocked(i.id, snapshot)).map((i) => i.id)
    useSettings.getState().update({ seenInstruments: open })
  }, [loaded, seen, snapshot])
  const newSounds = newInstruments(
    snapshot,
    seen,
    INSTRUMENTS.map((i) => i.id),
  ).length

  // Announce an instrument the moment it unlocks (not the ones already open when the app starts).
  const known = useRef<Set<string> | undefined>(undefined)
  useEffect(() => {
    if (!loaded) return
    const open = new Set(INSTRUMENTS.filter((i) => isUnlocked(i.id, snapshot)).map((i) => i.id))
    if (known.current) {
      const fresh = INSTRUMENTS.filter((i) => open.has(i.id) && !known.current?.has(i.id))
      useCelebrations.getState().push(
        ...fresh.map((i) => ({
          kind: 'instrument' as const,
          key: i.id,
          icon: 'piano' as const,
          title: `New instrument: ${i.label}`,
          detail: 'Find it in the Orchestra.',
        })),
      )
    }
    known.current = open
  }, [loaded, snapshot])

  // The same for looks: the first time, what is already earned counts as seen; after that a new one is announced.
  const seenSkins = useSettings((s) => s.seenSkins)
  useEffect(() => {
    if (!loaded || seenSkins) return
    useSettings.getState().update({ seenSkins: SKINS.filter((s) => isOwned(s, snapshot)).map((s) => s.id) })
  }, [loaded, seenSkins, snapshot])
  const newLooks = newSkins(SKINS, snapshot, seenSkins).length
  const knownSkins = useRef<Set<string> | undefined>(undefined)
  useEffect(() => {
    if (!loaded) return
    const owned = new Set(SKINS.filter((s) => isOwned(s, snapshot)).map((s) => s.id))
    if (knownSkins.current) {
      const fresh = SKINS.filter((s) => owned.has(s.id) && !knownSkins.current?.has(s.id))
      useCelebrations.getState().push(
        ...fresh.map((s) => ({
          kind: 'cosmetic' as const,
          key: s.id,
          icon: 'sparkle' as const,
          title: `New look: ${s.name}`,
          detail: 'Wear it in the Wardrobe.',
        })),
      )
    }
    knownSkins.current = owned
  }, [loaded, snapshot])

  // A crown earned while the app is open is announced: one for a skill finished in every key, one for a finished family.
  const knownCrowns = useRef<Set<string> | undefined>(undefined)
  useEffect(() => {
    if (!loaded) return
    const states = treeState(snapshot)
    const earned = new Map<string, string>()
    for (const [id, s] of states)
      if (s.crown)
        earned.set(
          `${id}:${s.crown}`,
          `${NODE_BY_ID.get(id)?.label} ${s.crown === 'gold' ? 'gold crown' : 'crown'}`,
        )
    for (const b of branchStates(states))
      if (b.crowned)
        earned.set(`branch:${b.family}`, `${FAMILY_LABEL[b.family]}: a crown for the whole branch`)
    if (knownCrowns.current) {
      const fresh = [...earned].filter(([k]) => !knownCrowns.current?.has(k))
      useCelebrations.getState().push(
        ...fresh.map(([key, title]) => ({
          kind: 'crown' as const,
          key,
          icon: 'star' as const,
          title: `Crowned: ${title}`,
          detail: 'See it on the Skill tree. Crowns open new looks.',
        })),
      )
    }
    knownCrowns.current = new Set(earned.keys())
  }, [loaded, snapshot])

  const due = dueSkills(snapshot).length
  const newEntries = Object.values(snapshot.codex).filter((c) => !c.seen).length
  const nav = NAV.map((item) =>
    item.to === '/review' && due
      ? { ...item, count: due }
      : item.to === '/codex' && newEntries
        ? { ...item, count: newEntries }
        : item.to === '/orchestra' && newSounds
          ? { ...item, count: newSounds }
          : item.to === '/wardrobe' && newLooks
            ? { ...item, count: newLooks }
            : item,
  )
  const device_ = {
    connected: device.connected,
    name: device.name,
    keys: keyCount(calibration?.low, calibration?.high),
    octave: device.octaveShift,
  }
  const overlays = (
    <>
      {studio && (
        <StudioMap
          items={nav.filter((i) => i.group !== 'Developer')}
          pathname={pathname}
          next={next ? `${next.id}, ${next.title}` : undefined}
          onClose={() => setStudio(false)}
        />
      )}
      {jump && <CommandPalette items={nav} onClose={() => setJump(false)} />}
      <CelebrationLayer />
    </>
  )

  if (navStyle !== 'classic')
    return (
      <div className="flex h-full flex-col bg-stage-50">
        <TopBar
          topInset={isMac}
          onBrand={navStyle === 'octave' ? () => setStudio(true) : undefined}
          onSearch={() => setJump(true)}
          device={device_}
          extra={
            navStyle === 'octave' ? (
              <Button variant="ghost" size="sm" icon="map" onClick={() => setStudio(true)}>
                All screens
              </Button>
            ) : null
          }
        >
          {navStyle === 'compass' && <CompassNav items={nav} pathname={pathname} />}
        </TopBar>
        <main className={cn('min-h-0 flex-1 overflow-y-auto', navStyle === 'octave' && 'pb-28')}>
          <div className="px-gutter pt-2 empty:hidden">
            <AudioNotice />
          </div>
          <Outlet />
        </main>
        {navStyle === 'octave' && <OctaveDock items={nav} pathname={pathname} />}
        {overlays}
      </div>
    )

  return (
    <div className="flex h-full bg-stage-50">
      <Sidebar
        items={nav}
        topInset={isMac}
        footer={
          <DeviceChip
            connected={device.connected}
            name={device.name}
            keys={device_.keys}
            octave={device.octaveShift}
          />
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="app-drag flex h-11 shrink-0 items-center justify-end gap-3 pr-40">
          <NextUpRing />
        </div>
        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="px-gutter pt-2 empty:hidden">
            <AudioNotice />
          </div>
          <Outlet />
        </main>
      </div>
      {overlays}
    </div>
  )
}
