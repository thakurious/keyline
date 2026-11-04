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
import { MotionBridge } from './app/MotionBridge'
import { ProgressBridge } from './app/ProgressBridge'
import { SettingsBridge } from './app/SettingsBridge'
import { SkinBridge } from './app/SkinBridge'
import { ErrorScreen } from './components/shell/ErrorScreen'
import { Achievements } from './pages/Achievements'
import { Calibrate } from './pages/Calibrate'
import { Codex } from './pages/Codex'
import { ComponentGallery } from './pages/ComponentGallery'
import { Course } from './pages/Course'
import { EngineLab } from './pages/EngineLab'
import { Film } from './pages/Film'
import { Lab } from './pages/Lab'
import { MissionBrief } from './pages/MissionBrief'
import { MyMusic } from './pages/MyMusic'
import { Orchestra } from './pages/Orchestra'
import { Practice } from './pages/Practice'
import { Progress } from './pages/Progress'
import { PlayResults } from './pages/play/PlayResults'
import { PlayView } from './pages/play/PlayView'
import { Review } from './pages/Review'
import { Settings } from './pages/Settings'
import { SkillTree } from './pages/SkillTree'
import { Today } from './pages/Today'
import { ChapterPage } from './pages/theory/ChapterPage'
import { Glossary } from './pages/theory/Glossary'
import { Placement } from './pages/theory/Placement'
import { DeepPart, Theory } from './pages/theory/Theory'
import { TheoryGraph } from './pages/theory/TheoryGraph'
import { Wardrobe } from './pages/Wardrobe'
import { Welcome } from './pages/Welcome'

const rootRoute = createRootRoute({
  component: () => (
    <>
      <MidiAudioBridge />
      <MotionBridge />
      <ProgressBridge />
      <SettingsBridge />
      <SkinBridge />
      <Outlet />
    </>
  ),
})

// Screens that share the sidebar.
const shellRoute = createRoute({ getParentRoute: () => rootRoute, id: 'shell', component: AppShell })

const routeTree = rootRoute.addChildren([
  shellRoute.addChildren([
    createRoute({ getParentRoute: () => shellRoute, path: '/', component: Today }),
    createRoute({
      getParentRoute: () => shellRoute,
      path: '/course',
      validateSearch: (search: Record<string, unknown>): { tab?: 'keys' } =>
        search.tab === 'keys' ? { tab: 'keys' } : {},
      component: Course,
    }),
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
      path: '/theory/graph',
      validateSearch: (search: Record<string, unknown>): { focus?: string } =>
        typeof search.focus === 'string' && search.focus ? { focus: search.focus } : {},
      component: TheoryGraph,
    }),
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
    createRoute({
      getParentRoute: () => shellRoute,
      path: '/codex',
      validateSearch: (search: Record<string, unknown>): { entry?: string } =>
        typeof search.entry === 'string' && search.entry ? { entry: search.entry } : {},
      component: function CodexRoute() {
        const { entry } = useSearch({ strict: false }) as { entry?: string }
        return <Codex key={entry} entryId={entry} />
      },
    }),
    createRoute({ getParentRoute: () => shellRoute, path: '/music', component: MyMusic }),
    createRoute({ getParentRoute: () => shellRoute, path: '/progress', component: Progress }),
    createRoute({ getParentRoute: () => shellRoute, path: '/achievements', component: Achievements }),
    createRoute({ getParentRoute: () => shellRoute, path: '/orchestra', component: Orchestra }),
    createRoute({ getParentRoute: () => shellRoute, path: '/film', component: Film }),
    createRoute({ getParentRoute: () => shellRoute, path: '/wardrobe', component: Wardrobe }),
    createRoute({ getParentRoute: () => shellRoute, path: '/lab', component: Lab }),
    createRoute({
      getParentRoute: () => shellRoute,
      path: '/skills',
      validateSearch: (search: Record<string, unknown>): { focus?: string } =>
        typeof search.focus === 'string' && search.focus ? { focus: search.focus } : {},
      component: SkillTree,
    }),
    createRoute({ getParentRoute: () => shellRoute, path: '/settings', component: Settings }),
    // The developer pages exist only in a development build.
    ...(import.meta.env.DEV
      ? [
          createRoute({
            getParentRoute: () => shellRoute,
            path: '/dev/components',
            component: ComponentGallery,
          }),
          createRoute({ getParentRoute: () => shellRoute, path: '/dev/engine', component: EngineLab }),
        ]
      : []),
  ]),
  // Full-window screens.
  createRoute({ getParentRoute: () => rootRoute, path: '/welcome', component: Welcome }),
  createRoute({ getParentRoute: () => rootRoute, path: '/setup/calibrate', component: Calibrate }),
  createRoute({ getParentRoute: () => rootRoute, path: '/play', component: PlayView }),
  createRoute({ getParentRoute: () => rootRoute, path: '/play/results', component: PlayResults }),
])

export const router = createRouter({
  routeTree,
  history: createHashHistory(),
  defaultPreload: 'intent',
  defaultErrorComponent: ({ error, reset }) => (
    <ErrorScreen error={error} reset={reset} onHome={() => router.navigate({ to: '/' })} />
  ),
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
