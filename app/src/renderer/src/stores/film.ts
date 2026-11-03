import type { FilmProject, FilmProjectInput, FilmTake, FilmTakeInput } from '@shared/progress'
import { create } from 'zustand'

interface FilmState {
  takes: FilmTake[]
  projects: FilmProject[]
  loaded: boolean
  /** Which film and reel the Film page shows, kept so coming back from playing returns to the same place. */
  filmId: string
  reelId: string
  show: (filmId: string, reelId?: string) => void
  load: () => Promise<void>
  save: (take: FilmTakeInput) => Promise<void>
  createProject: (input: FilmProjectInput) => Promise<FilmProject | undefined>
  deleteProject: (id: string) => Promise<void>
}

/** The takes kept for the player's film, as stored by the main process. */
export const useFilm = create<FilmState>((set) => ({
  takes: [],
  projects: [],
  loaded: false,
  filmId: 'campaign',
  reelId: '1',
  show: (filmId, reelId = '1') => set({ filmId, reelId }),
  load: async () => {
    const api = window.keyline?.film
    set({ takes: api ? await api.takes() : [], projects: api ? await api.projects() : [], loaded: true })
  },
  save: async (take) => {
    const api = window.keyline?.film
    if (api) set({ takes: await api.save(take), loaded: true })
  },
  createProject: async (input) => {
    const api = window.keyline?.film
    if (!api) return undefined
    const { project, projects } = await api.createProject(input)
    set({ projects })
    return project
  },
  deleteProject: async (id) => {
    const api = window.keyline?.film
    if (!api) return
    const { projects, takes } = await api.deleteProject(id)
    set({ projects, takes })
  },
}))
