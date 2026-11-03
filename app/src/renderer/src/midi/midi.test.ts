import { describe, expect, it } from 'vitest'
import { parseNoteName } from '@/lib/music'
import { median, medianAbsoluteDeviation } from '@/lib/stats'
import { deviceDisplayName, knownKeyCount, pickPreferredInput } from './devices'
import { parseMidiMessage } from './messages'
import { inferOctaveShift, toPhysical } from './octave'

describe('parseMidiMessage', () => {
  it('reads note on and note off', () => {
    expect(parseMidiMessage([0x90, 60, 100])).toEqual({ type: 'noteon', channel: 0, note: 60, velocity: 100 })
    expect(parseMidiMessage([0x81, 60, 40])).toEqual({ type: 'noteoff', channel: 1, note: 60, velocity: 40 })
  })

  it('treats note on with velocity 0 as note off', () => {
    expect(parseMidiMessage([0x90, 64, 0])).toMatchObject({ type: 'noteoff', note: 64 })
  })

  it('reads the sustain pedal and pitch bend', () => {
    expect(parseMidiMessage([0xb0, 64, 127])).toEqual({ type: 'cc', channel: 0, controller: 64, value: 127 })
    expect(parseMidiMessage([0xe0, 0, 64])).toEqual({ type: 'pitchbend', channel: 0, value: 0 })
    expect(parseMidiMessage([0xe0, 0x7f, 0x7f])).toMatchObject({ value: 8191 })
  })

  it('ignores clock and other system messages', () => {
    expect(parseMidiMessage([0xf8])).toEqual({ type: 'other' })
  })
})

describe('pickPreferredInput', () => {
  const mpk = [
    { id: '1', name: 'MPK mini IV DAW Port' },
    { id: '2', name: 'MPK mini IV MIDI Port' },
    { id: '3', name: 'MPK mini IV Software Control Port' },
    { id: '4', name: 'Midi Through Port-0' },
  ]

  it('chooses the port that carries the keys', () => {
    expect(pickPreferredInput(mpk)?.id).toBe('2')
  })

  it('skips the loop-back port when it comes first', () => {
    expect(
      pickPreferredInput([
        { id: '4', name: 'Midi Through Port-0' },
        { id: '9', name: 'Arturia KeyLab 61' },
      ])?.id,
    ).toBe('9')
  })

  it('does not mistake the loop-back port for a keyboard, unless asked to', () => {
    const only = [{ id: '4', name: 'Midi Through Port-0' }]
    expect(pickPreferredInput(only)).toBeUndefined()
    expect(pickPreferredInput(only, true)?.id).toBe('4')
  })

  it('returns undefined when there are no ports', () => {
    expect(pickPreferredInput([])).toBeUndefined()
  })
})

describe('knownKeyCount', () => {
  it('recognises common keyboards', () => {
    expect(knownKeyCount('MPK mini IV')).toBe(25)
    expect(knownKeyCount('Launchkey Mini MK3')).toBe(25)
    expect(knownKeyCount('Launchkey 49 MK3')).toBe(49)
    expect(knownKeyCount('Arturia KeyLab 61')).toBe(61)
    expect(knownKeyCount('Keystation 88 MK3')).toBe(88)
  })

  it('leaves unknown keyboards to calibration', () => {
    expect(knownKeyCount('Generic USB MIDI')).toBeUndefined()
  })
})

describe('deviceDisplayName', () => {
  it('drops the port suffix', () => {
    expect(deviceDisplayName('MPK mini IV MIDI Port')).toBe('MPK mini IV')
    expect(deviceDisplayName('Launchkey Mini MK3 MIDI 1')).toBe('Launchkey Mini MK3')
    expect(deviceDisplayName('MPK mini IV:MPK mini IV MIDI Port 20:0')).toBe('MPK mini IV')
    expect(deviceDisplayName('Midi Through Port-0')).toBe('Midi Through')
  })
})

describe('inferOctaveShift', () => {
  const range: [number, number] = [48, 72] // a 25-key keyboard, calibrated at octave 0

  it('keeps the current shift when the note fits', () => {
    expect(inferOctaveShift(60, range, 0)).toBe(0)
    // 72 fits both shift 0 and shift +1; staying put is the right guess.
    expect(inferOctaveShift(72, range, 1)).toBe(1)
  })

  it('follows the octave buttons up and down', () => {
    expect(inferOctaveShift(80, range, 0)).toBe(1)
    expect(inferOctaveShift(30, range, 0)).toBe(-2)
    expect(inferOctaveShift(40, range, 1)).toBe(-1)
  })

  it('maps played notes back to physical keys', () => {
    expect(toPhysical(72, 1)).toBe(60)
  })
})

describe('parseNoteName', () => {
  it('reads sample file names', () => {
    expect(parseNoteName('C4')).toBe(60)
    expect(parseNoteName('A0')).toBe(21)
    expect(parseNoteName('Cs4')).toBe(61)
    expect(parseNoteName('Ds1')).toBe(27)
    expect(parseNoteName('Bb3')).toBe(58)
    expect(parseNoteName('C8')).toBe(108)
    expect(parseNoteName('nonsense')).toBeUndefined()
  })
})

describe('stats', () => {
  it('finds the median and spread', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([4, 1, 2, 3])).toBe(2.5)
    expect(medianAbsoluteDeviation([10, 12, 14, 100])).toBe(2)
  })
})
