import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, useSettings } from './settings'

describe('settings', () => {
  it('keeps what was bought for the Studio when the settings are reset, and clears the rest', () => {
    const studio = { room: 'hall', mic: 'stage', owned: ['room:hall', 'mic:stage'] }
    useSettings.getState().update({ studio, instrument: 'cellos', playerName: 'Sam', soundOctave: 1 })
    useSettings.getState().reset()
    const s = useSettings.getState()
    expect(s.studio).toEqual(studio)
    expect(s.instrument).toBe(DEFAULT_SETTINGS.instrument)
    expect(s.soundOctave).toBe(0)
  })
})
