import { describe, expect, it } from 'vitest'
import { composeFilm } from '../compose/compose'
import type { Mood } from '../compose/fantasy'
import { check } from './playability'

describe('the composer writes only what its instruments can play', () => {
  it('passes the playability check on every lane of every film, with no repair for range or chord size', () => {
    const MOODS: Mood[] = ['wonder', 'adventure', 'dark']
    let lanes = 0
    for (const mood of MOODS)
      for (let seed = 1; seed <= 40; seed++)
        for (const tonic of [0, 2, 7, 9]) {
          const film = composeFilm({ genre: 'fantasy', mood, tonic, reels: 5, seed })
          for (const reel of film.reels)
            for (const lane of reel.lanes) {
              lanes++
              const found = check(lane.notes, lane.instrument, reel.tempo)
              expect(found, `${mood} ${seed} ${tonic} reel ${reel.id} ${lane.id}`).toEqual([])
            }
        }
    expect(lanes).toBeGreaterThan(1000)
  })
})
