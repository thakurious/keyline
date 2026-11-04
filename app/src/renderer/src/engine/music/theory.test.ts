import { describe, expect, it } from 'vitest'
import {
  bassAbove,
  bassPc,
  chordName,
  chordPcs,
  isChordTone,
  nearestChordTone,
  parse,
  pitchOf,
  SCALES,
  stepOf,
  voiceLead,
} from './theory'
import { snap } from './time'

describe('time', () => {
  it('lands straight and triplet divisions exactly', () => {
    expect(snap(1 / 3)).toBeCloseTo(1 / 3, 12)
    expect(snap(0.25 + 0.25 + 0.25 + 0.25)).toBe(1)
    expect(snap(0.1)).toBeCloseTo(5 / 48, 12)
  })
})

describe('chords', () => {
  it('reads numerals with sevenths, suspensions and inversions', () => {
    expect(parse('V7')).toMatchObject({ root: 7, triad: 'maj', seventh: '7' })
    expect(parse('ii7')).toMatchObject({ root: 2, triad: 'min', seventh: 'm7' })
    expect(parse('Imaj7')).toMatchObject({ root: 0, seventh: 'maj7' })
    expect(parse('viiø')).toMatchObject({ root: 11, triad: 'dim', seventh: 'm7b5' })
    expect(parse('vii°7'.replace('°', 'o'))).toMatchObject({ seventh: 'dim7' })
    expect(parse('Vsus4')).toMatchObject({ triad: 'sus4' })
    expect(parse('I/3')).toMatchObject({ inversion: 3 })
    expect(parse('bVIImaj7')).toMatchObject({ root: 10, seventh: 'maj7' })
    expect(() => parse('X')).toThrow()
  })
  it('lists the notes of a chord', () => {
    expect(chordPcs(parse('V7'))).toEqual([7, 11, 2, 5])
    expect(chordPcs(parse('ii7'))).toEqual([2, 5, 9, 0])
    expect(chordPcs(parse('Iadd9'))).toEqual([0, 4, 7, 2])
    expect(bassPc(parse('I/3'))).toBe(4)
  })
  it('names them, with flats in flat keys', () => {
    expect(chordName(parse('V7'), 0)).toBe('G7')
    expect(chordName(parse('ii7'), 0)).toBe('Dm7')
    expect(chordName(parse('Imaj7'), 5)).toBe('Fmaj7')
    expect(chordName(parse('bVII'), 5)).toBe('E♭')
    expect(chordName(parse('I/3'), 0)).toBe('C/E')
    expect(chordName(parse('Vsus4'), 7)).toBe('Dsus4')
    // D minor is a flat key (its relative major is F), D major is not.
    expect(chordName(parse('bVI'), 2, 'aeolian')).toBe('B♭')
    expect(chordName(parse('bVI'), 2, 'major')).toBe('B♭')
  })
  it('finds chord tones', () => {
    expect(isChordTone(67, parse('I'), 0)).toBe(true)
    expect(isChordTone(65, parse('I'), 0)).toBe(false)
    expect(nearestChordTone(65, parse('I'), 0)).toBe(64)
  })
})

describe('scales', () => {
  it('places scale steps and finds them again', () => {
    expect(pitchOf(0, 2, 'major')).toBe(62)
    expect(pitchOf(7, 0, 'major')).toBe(72)
    expect(pitchOf(2, 0, 'aeolian')).toBe(63)
    expect(SCALES.phrygian[1]).toBe(1)
    expect(stepOf(64, 0, 'major')).toEqual({ step: 2, exact: true })
    expect(stepOf(63, 0, 'major').exact).toBe(false)
  })
})

describe('voice leading', () => {
  it('moves little between sevenths, and keeps every chord in range', () => {
    const chords = ['ii7', 'V7', 'Imaj7', 'vi7'].map(parse)
    const voiced = voiceLead(chords, 0, 52, 76)
    for (const [i, notes] of voiced.entries()) {
      expect(notes.length).toBe(4)
      expect(notes.every((n) => n >= 52 && n <= 76)).toBe(true)
      expect(notes.map((n) => n % 12).sort((a, b) => a - b)).toEqual(
        chordPcs(chords[i] as never).sort((a, b) => a - b),
      )
    }
    const move = voiced
      .slice(1)
      .map((v, i) => v.reduce((s, n, k) => s + Math.abs(n - ((voiced[i] as number[])[k] as number)), 0))
    expect(Math.max(...move)).toBeLessThanOrEqual(10)
  })
  it('leaves the fifth out when there are three voices for a seventh chord', () => {
    const [notes] = voiceLead([parse('V7')], 0, 52, 76, { voices: 3 })
    expect(notes?.map((n) => n % 12).sort((a, b) => a - b)).toEqual([5, 7, 11])
  })
  it('puts the bass of an inversion at the bottom', () => {
    const [notes] = voiceLead([parse('I/3')], 0, 48, 72, { bassFirst: true })
    expect((notes?.[0] as number) % 12).toBe(4)
    expect(bassAbove(parse('I/3'), 0, 36) % 12).toBe(4)
  })
})
