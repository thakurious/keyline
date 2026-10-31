import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  useParams,
  useSearch,
} from '@tanstack/react-router'
import { AppShell } from './app/AppShell'
import { MidiAudioBridge } from './app/MidiAudioBridge'
import { ProgressBridge } from './app/ProgressBridge'
import { Achievements } from './pages/Achievements'
import { Calibrate } from './pages/Calibrate'
import { ComponentGallery } from './pages/ComponentGallery'
import { Course } from './pages/Course'
import { EngineLab } from './pages/EngineLab'
import { MissionBrief } from './pages/MissionBrief'
import { Placeholder } from './pages/Placeholder'
import { Practice } from './pages/Practice'
import { Progress } from './pages/Progress'
import { PlayResults } from './pages/play/PlayResults'
import { PlayView } from './pages/play/PlayView'
import { Review } from './pages/Review'
import { Settings } from './pages/Settings'
import { Today } from './pages/Today'
import { ChapterPage } from './pages/theory/ChapterPage'
import { Glossary } from './pages/theory/Glossary'
import { Placement } from './pages/theory/Placement'
import { DeepPart, Theory } from './pages/theory/Theory'

const rootRoute = createRootRoute({
  component: () => (
    <>
      <MidiAudioBridge />
      <ProgressBridge />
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
    createRoute({ getParentRoute: () => shellRoute, path: '/practice', component: Practice }),
    createRoute({ getParentRoute: () => shellRoute, path: '/theory', component: Theory }),
    createRoute({
      getParentRoute: () => shellRoute,
      path: '/theory/glossary',
      validateSearch: (search: Record<string, unknown>): { q?: string } =>
        typeof search.q === 'string' && search.q ? { q: search.q } : {},
      component: function GlossaryRoute() {
        const { q } = useSearch({ strict: false }) as { q?: string }
        return <Glossary q={q} />
      },
    }),
    createRoute({ getParentRoute: () => shellRoute, path: '/theory/placement', component: Placement }),
    createRoute({
      getParentRoute: () => shellRoute,
      path: '/theory/deep/$part',
      component: function DeepPartRoute() {
        const { part } = useParams({ strict: false }) as { part: string }
        return <DeepPart part={part} />
      },
    }),
    createRoute({
      getParentRoute: () => shellRoute,
      path: '/theory/$chapterId',
      component: function ChapterRoute() {
        const { chapterId } = useParams({ strict: false }) as { chapterId: string }
        return <ChapterPage key={chapterId} chapterId={chapterId} />
      },
    }),
    createRoute({ getParentRoute: () => shellRoute, path: '/review', component: Review }),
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
    createRoute({ getParentRoute: () => shellRoute, path: '/progress', component: Progress }),
    createRoute({ getParentRoute: () => shellRoute, path: '/achievements', component: Achievements }),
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
