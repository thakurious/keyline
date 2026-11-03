import type { FilmTake, FilmTakeInput } from '@shared/progress'
import { create } from 'zustand'

interface FilmState {
  takes: FilmTake[]
  loaded: boolean
  load: () => Promise<void>
  save: (take: FilmTakeInput) => Promise<void>
}

/** The takes kept for the player's film, as stored by the main process. */
export const useFilm = create<FilmState>((set) => ({
  takes: [],
  loaded: false,
  load: async () => {
    const api = window.keyline?.film
    set({ takes: api ? await api.takes() : [], loaded: true })
  },
  save: async (take) => {
    const api = window.keyline?.film
    if (api) set({ takes: await api.save(take), loaded: true })
  },
}))
