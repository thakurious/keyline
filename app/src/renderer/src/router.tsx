import { createHashHistory, createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router'
import { AppShell } from './app/AppShell'
import { MidiAudioBridge } from './app/MidiAudioBridge'
import { Calibrate } from './pages/Calibrate'
import { ComponentGallery } from './pages/ComponentGallery'
import { Course } from './pages/Course'
import { EngineLab } from './pages/EngineLab'
import { MissionBrief } from './pages/MissionBrief'
import { Placeholder } from './pages/Placeholder'
import { PlayResults } from './pages/play/PlayResults'
import { PlayView } from './pages/play/PlayView'
import { Settings } from './pages/Settings'
import { Today } from './pages/Today'

const rootRoute = createRootRoute({
  component: () => (
    <>
      <MidiAudioBridge />
      <Outlet />
    </>
  ),
})

// Screens that share the sidebar.
const shellRoute = createRoute({ getParentRoute: () => rootRoute, id: 'shell', component: AppShell })

function placeholderRoute(path: string, title: string, intro: string, step: string) {
  return createRoute({
    getParentRoute: () => shellRoute,
    path,
    component: () => <Placeholder title={title} intro={intro} step={step} />,
  })
}

const routeTree = rootRoute.addChildren([
  shellRoute.addChildren([
    createRoute({ getParentRoute: () => shellRoute, path: '/', component: Today }),
    createRoute({ getParentRoute: () => shellRoute, path: '/course', component: Course }),
    createRoute({ getParentRoute: () => shellRoute, path: '/mission/$missionId', component: MissionBrief }),
    placeholderRoute(
      '/practice',
      'Practice',
      'Practice is where anything you have learned gets drilled until it is automatic.',
      'build step 7 (practice builder)',
    ),
    placeholderRoute(
      '/theory',
      'Theory',
      'This is the reading side of Keyline: the Crash Course, Deep Theory and the glossary.',
      'build step 8 (theory courses)',
    ),
    placeholderRoute(
      '/review',
      'Review',
      'Chords and scales from earlier lessons come back here, just before you would forget them.',
      'build step 6 (progress and spaced review)',
    ),
    placeholderRoute(
      '/codex',
      'Mood Codex',
      'Your library of sounds that mean something: chords, moves and modes, and why they work.',
      'build step 9 (library)',
    ),
    placeholderRoute(
      '/music',
      'My music',
      'Bring in a MIDI file or a chord progression and practise it like any other lesson.',
      'build step 9 (library)',
    ),
    placeholderRoute(
      '/progress',
      'Progress',
      'An honest picture of where you are, key by key.',
      'build step 6 (progress)',
    ),
    placeholderRoute(
      '/achievements',
      'Achievements',
      'Everything you have earned so far.',
      'build step 6 (progress)',
    ),
    createRoute({ getParentRoute: () => shellRoute, path: '/settings', component: Settings }),
    createRoute({ getParentRoute: () => shellRoute, path: '/dev/components', component: ComponentGallery }),
    createRoute({ getParentRoute: () => shellRoute, path: '/dev/engine', component: EngineLab }),
  ]),
  // Full-window screens.
  createRoute({ getParentRoute: () => rootRoute, path: '/setup/calibrate', component: Calibrate }),
  createRoute({ getParentRoute: () => rootRoute, path: '/play', component: PlayView }),
  createRoute({ getParentRoute: () => rootRoute, path: '/play/results', component: PlayResults }),
])

export const router = createRouter({ routeTree, history: createHashHistory(), defaultPreload: 'intent' })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
