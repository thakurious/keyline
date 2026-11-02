import { describe, expect, it } from 'vitest'
import { isBlack } from '@/lib/music'
import { chordTarget } from '../generators/chords'
import {
  chordName,
  chordSymbol,
  chordTones,
  parseChordSymbol,
  polychordUpper,
  QUALITIES,
  type Quality,
  voiceClose,
} from './chord'
import { ALL_KEYS, CIRCLE, keyName, parseKey, relative, signature } from './key'
import { noteText, parseNote, pc, toMidi, transpose } from './note'
import { diatonicChord, isSpecialNumeral, numeralOf, parseNumeral } from './numeral'
import { leftHandFingering, rightHandFingering, scaleNotes } from './scale'

const spell = (notes: { letter: string; acc: number }[]) =>
  notes.map((n) => noteText(n as Parameters<typeof noteText>[0])).join(' ')

describe('notes', () => {
  it('parses and prints every spelling', () => {
    expect(noteText(parseNote('F#'))).toBe('F♯')
    expect(noteText(parseNote('Bb'))).toBe('B♭')
    expect(noteText(parseNote('E♭'))).toBe('E♭')
    expect(noteText(parseNote('Cs'))).toBe('C♯')
    expect(noteText(parseNote('Fx'))).toBe('F𝄪')
  })

  it('spells by letter, not by key', () => {
    expect(noteText(transpose(parseNote('D'), 2, 4))).toBe('F♯') // a major 3rd above D
    expect(noteText(transpose(parseNote('E♭'), 2, 3))).toBe('G♭') // a minor 3rd above E♭
  })

  it('places notes in octaves, including B♯ and C♭', () => {
    expect(toMidi(parseNote('C'), 4)).toBe(60)
    expect(toMidi(parseNote('B#'), 3)).toBe(60)
    expect(toMidi(parseNote('Cb'), 4)).toBe(59)
  })
})

describe('scales', () => {
  it('spells major and minor scales correctly', () => {
    expect(spell(scaleNotes(parseNote('D'), 'major'))).toBe('D E F♯ G A B C♯')
    expect(spell(scaleNotes(parseNote('Eb'), 'major'))).toBe('E♭ F G A♭ B♭ C D')
    expect(spell(scaleNotes(parseNote('F#'), 'major'))).toBe('F♯ G♯ A♯ B C♯ D♯ E♯')
    expect(spell(scaleNotes(parseNote('C'), 'naturalMinor'))).toBe('C D E♭ F G A♭ B♭')
    expect(spell(scaleNotes(parseNote('A'), 'harmonicMinor'))).toBe('A B C D E F G♯')
    expect(spell(scaleNotes(parseNote('D'), 'dorian'))).toBe('D E F G A B C')
    expect(spell(scaleNotes(parseNote('F'), 'lydian'))).toBe('F G A B C D E')
  })

  it('spells the scales outside major and minor', () => {
    expect(spell(scaleNotes(parseNote('E'), 'phrygianDominant'))).toBe('E F G♯ A B C D')
    expect(spell(scaleNotes(parseNote('A'), 'blues'))).toBe('A C D E♭ E G')
    expect(spell(scaleNotes(parseNote('C'), 'wholeTone'))).toBe('C D E F♯ G♯ B♭')
    expect(spell(scaleNotes(parseNote('C'), 'octatonic'))).toBe('C D E♭ F G♭ A♭ A B')
    expect(spell(scaleNotes(parseNote('Eb'), 'octatonic'))).toBe('E♭ F G♭ A♭ A B C D')
  })

  it('never needs a double sharp or flat, from any of the twelve tonics', () => {
    for (const tonic of ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']) {
      for (const scale of ['blues', 'wholeTone', 'octatonic']) {
        const notes = scaleNotes(parseNote(tonic), scale)
        for (const n of notes) expect(Math.abs(n.acc), `${tonic} ${scale}`).toBeLessThanOrEqual(1)
        expect(pc(notes[0] as (typeof notes)[0])).toBe(pc(parseNote(tonic)))
      }
    }
    // Phrygian dominant is played from the twelve minor tonics, where the letters work out.
    for (const key of ALL_KEYS.filter((k) => k.endsWith('m'))) {
      for (const n of scaleNotes(parseKey(key).tonic, 'phrygianDominant'))
        expect(Math.abs(n.acc), key).toBeLessThanOrEqual(1)
    }
    expect(spell(scaleNotes(parseNote('F#'), 'wholeTone'))).toBe('F♯ G♯ A♯ C D E')
  })

  it('has the right intervals and symmetry', () => {
    const steps = (scale: string) => {
      const notes = scaleNotes(parseNote('C'), scale).map(pc)
      return notes.map((n, i) => ((notes[(i + 1) % notes.length] as number) - n + 12) % 12 || 12)
    }
    expect(steps('wholeTone')).toEqual([2, 2, 2, 2, 2, 2])
    expect(steps('octatonic')).toEqual([2, 1, 2, 1, 2, 1, 2, 1])
    expect(steps('blues')).toEqual([3, 2, 1, 1, 3, 2])
    expect(steps('phrygianDominant')).toEqual([1, 3, 1, 2, 1, 2, 2])
    // Octatonic from C and from E♭ is the same set of notes.
    const set = (t: string) => [...scaleNotes(parseNote(t), 'octatonic').map(pc)].sort((a, b) => a - b)
    expect(set('Eb')).toEqual(set('C'))
  })

  it('keeps pentatonic spelling from the parent scale', () => {
    expect(spell(scaleNotes(parseNote('A'), 'minorPentatonic'))).toBe('A C D E G')
    expect(spell(scaleNotes(parseNote('Bb'), 'majorPentatonic'))).toBe('B♭ C D F G')
  })
})

describe('right-hand fingering', () => {
  // The reference table from the user's vault (music-theory-system/tools/build4.py, RH_FING).
  const VAULT: Record<string, string> = {
    C: '1 2 3 1 2 3 4 5',
    G: '1 2 3 1 2 3 4 5',
    D: '1 2 3 1 2 3 4 5',
    A: '1 2 3 1 2 3 4 5',
    E: '1 2 3 1 2 3 4 5',
    B: '1 2 3 1 2 3 4 5',
    F: '1 2 3 4 1 2 3 4',
    Bb: '2 1 2 3 1 2 3 4',
    Eb: '3 1 2 3 4 1 2 3',
    Ab: '3 4 1 2 3 1 2 3',
    Db: '2 3 1 2 3 4 1 2',
    Gb: '2 3 4 1 2 3 1 2',
  }

  for (const [tonic, expected] of Object.entries(VAULT)) {
    it(`matches the vault for ${tonic} major`, () => {
      expect(rightHandFingering(parseNote(tonic), 'major')?.join(' ')).toBe(expected)
    })
  }

  it('never puts the thumb on a black key, in any key', () => {
    for (const id of ALL_KEYS) {
      const key = parseKey(id)
      const scale = key.mode === 'major' ? 'major' : 'naturalMinor'
      const notes = scaleNotes(key.tonic, scale)
      const fingers = rightHandFingering(key.tonic, scale)
      expect(fingers, id).toBeDefined()
      fingers?.slice(0, 7).forEach((f, i) => {
        // E♯ and B♯ are white keys, so the thumb may take them.
        if (f === 1 && notes[i]) expect(isBlack(pc(notes[i])), `${id} degree ${i + 1}`).toBe(false)
      })
    }
  })

  it('gives the standard minor fingerings', () => {
    expect(rightHandFingering(parseNote('A'), 'naturalMinor')?.join(' ')).toBe('1 2 3 1 2 3 4 5')
    expect(rightHandFingering(parseNote('F#'), 'naturalMinor')?.join(' ')).toBe('3 4 1 2 3 1 2 3')
  })

  it('only gives left-hand fingering where the common pattern fits', () => {
    expect(leftHandFingering(parseNote('G'), 'major')?.join(' ')).toBe('5 4 3 2 1 3 2 1')
    expect(leftHandFingering(parseNote('Eb'), 'major')).toBeUndefined()
  })
})

describe('keys', () => {
  it('names keys and counts their signatures', () => {
    expect(keyName(parseKey('F#m'))).toBe('F♯ minor')
    expect(signature(parseKey('A'))).toBe(3)
    expect(signature(parseKey('Eb'))).toBe(-3)
    expect(signature(parseKey('Gm'))).toBe(-2)
  })

  it('finds relative keys', () => {
    expect(keyName(relative(parseKey('Eb')))).toBe('C minor')
    expect(keyName(relative(parseKey('Bm')))).toBe('D major')
  })

  it('has all 24 keys in its rings and circle', () => {
    expect(new Set(ALL_KEYS).size).toBe(24)
    for (const { major, minor } of CIRCLE) {
      expect(ALL_KEYS).toContain(major)
      expect(ALL_KEYS).toContain(minor)
      // At the bottom of the circle the minor is shown enharmonically (E♭ minor beside F♯ major).
      expect(pc(relative(parseKey(major)).tonic)).toBe(pc(parseKey(minor).tonic))
    }
  })
})

describe('chords', () => {
  it('spells chord tones', () => {
    const tones = (root: string, quality: Parameters<typeof chordTones>[0]['quality']) =>
      spell(chordTones({ root: parseNote(root), quality }).map((t) => t.note))
    expect(tones('D', 'm7')).toBe('D F A C')
    expect(tones('F#', 'dim')).toBe('F♯ A C')
    expect(tones('Bb', 'dom7')).toBe('B♭ D F A♭')
    expect(tones('C', 'dim7')).toBe('C E♭ G♭ B𝄫')
    expect(tones('E', 'sus4')).toBe('E A B')
    expect(tones('G', 'add9')).toBe('G A B D')
  })

  it('writes chord symbols', () => {
    expect(chordSymbol({ root: parseNote('D'), quality: 'm7' })).toBe('Dm7')
    expect(chordSymbol({ root: parseNote('Ab'), quality: 'major' })).toBe('A♭')
    expect(chordSymbol({ root: parseNote('C'), quality: 'major', bass: parseNote('E') })).toBe('C/E')
  })

  it('voices inversions in close position', () => {
    const c = { root: parseNote('C'), quality: 'major' as const }
    expect(voiceClose(c, 0, 60).map((v) => v.midi)).toEqual([60, 64, 67])
    expect(voiceClose(c, 1, 60).map((v) => v.midi)).toEqual([64, 67, 72])
    expect(voiceClose(c, 2, 60).map((v) => v.midi)).toEqual([67, 72, 76])
    expect(voiceClose(c, 1, 60).map((v) => v.role)).toEqual(['third', 'fifth', 'root'])
  })
})

describe('numerals', () => {
  const C = parseKey('C')
  const Am = parseKey('Am')

  it('builds the seven chords of a major key', () => {
    const symbols = [1, 2, 3, 4, 5, 6, 7].map((d) => chordSymbol(diatonicChord(C, d) as never))
    expect(symbols.join(' ')).toBe('C Dm Em F G Am B°')
    const numerals = [1, 2, 3, 4, 5, 6, 7].map((d) => numeralOf(diatonicChord(C, d) as never, C))
    expect(numerals.join(' ')).toBe('I ii iii IV V vi vii°')
  })

  it('builds minor-key chords, with the raised seventh for V', () => {
    const natural = [1, 3, 5, 6, 7].map((d) => numeralOf(diatonicChord(Am, d) as never, Am))
    expect(natural.join(' ')).toBe('i ♭III v ♭VI ♭VII')
    expect(chordSymbol(diatonicChord(Am, 5, 'triad', true) as never)).toBe('E')
  })

  it('builds diatonic sevenths', () => {
    const sevenths = [1, 2, 5, 7].map((d) => chordSymbol(diatonicChord(C, d, 'seventh') as never))
    expect(sevenths.join(' ')).toBe('Cmaj7 Dm7 G7 Bm7♭5')
  })

  it('parses numerals in any key', () => {
    const sym = (n: string, k: string) => chordSymbol(parseNumeral(n, parseKey(k)))
    expect(sym('ii7', 'C')).toBe('Dm7')
    expect(sym('♭VI', 'C')).toBe('A♭')
    expect(sym('bVII', 'Dm')).toBe('C')
    expect(sym('♭III', 'Am')).toBe('C')
    expect(sym('V7', 'Eb')).toBe('B♭7')
    expect(sym('vii°', 'G')).toBe('F♯°')
    expect(sym('iv', 'C')).toBe('Fm')
    expect(sym('Imaj7', 'F')).toBe('Fmaj7')
    expect(sym('iiø7', 'Am')).toBe('Bm7♭5')
    expect(sym('Vsus4', 'D')).toBe('Asus4')
  })

  it('round-trips numerals, with inversion figures', () => {
    const D = parseKey('D')
    for (const n of ['I', 'ii', 'IV', 'V7', 'vi', 'vii°', '♭VI', '♭VII', 'iv']) {
      expect(numeralOf(parseNumeral(n, D), D)).toBe(n)
    }
    expect(numeralOf(parseNumeral('I', D), D, 1)).toBe('I6')
    expect(numeralOf(parseNumeral('V7', D), D, 1)).toBe('V65')
    expect(numeralOf(parseNumeral('V7', D), D, 3)).toBe('V42')
  })
})

describe('the chord collection', () => {
  const tones = (symbol: string) => {
    const chord = parseChordSymbol(symbol)
    if (!chord) throw new Error(symbol)
    return chordTones(chord)
      .map((t) => noteText(t.note))
      .join(' ')
  }

  it('spells ninths, elevenths and thirteenths the way they are played', () => {
    expect(tones('Cmaj9')).toBe('C E G B D')
    expect(tones('G9')).toBe('G B D F A')
    expect(tones('Dm9')).toBe('D F A C E')
    expect(tones('C11')).toBe('C G B♭ D F')
    expect(tones('Am11')).toBe('A C E G B D')
    expect(tones('C13')).toBe('C E B♭ D A')
    expect(tones('Fmaj13')).toBe('F A E G D')
    expect(tones('Gm13')).toBe('G B♭ F A E')
    expect(tones('E♭9')).toBe('E♭ G B♭ D♭ F')
  })

  it('spells altered dominants', () => {
    expect(tones('G7♭9')).toBe('G B D F A♭')
    expect(tones('G7#9')).toBe('G B D F A♯')
    expect(tones('G7♯5')).toBe('G B D♯ F')
    expect(tones('G7b5')).toBe('G B D♭ F')
  })

  it('stacks quartal chords in fourths', () => {
    expect(tones('Cquartal')).toBe('C F B♭')
    expect(tones('Cquartal4')).toBe('C F B♭ E♭')
    const voiced = voiceClose({ root: parseNote('C'), quality: 'quartal4' }, 0, 48).map((v) => v.midi)
    expect(voiced).toEqual([48, 53, 58, 63])
  })

  it('writes polychords as two triads, one over the other', () => {
    const poly = (quality: 'polyWhole' | 'polyFlat7' | 'polyTritone', root: string) =>
      ({ root: parseNote(root), quality }) as const
    expect(chordSymbol(poly('polyWhole', 'C'))).toBe('D|C')
    expect(chordName(poly('polyTritone', 'C'))).toBe('F♯ major over C major')
    expect(
      chordTones(poly('polyWhole', 'C'))
        .map((t) => noteText(t.note))
        .join(' '),
    ).toBe('C E G D F♯ A')
    expect(
      chordTones(poly('polyFlat7', 'C'))
        .map((t) => noteText(t.note))
        .join(' '),
    ).toBe('C E G B♭ D F')
    expect(
      chordTones(poly('polyTritone', 'C'))
        .map((t) => noteText(t.note))
        .join(' '),
    ).toBe('C E G B♭ C♯ F♯')
    expect(polychordUpper({ root: parseNote('D♭'), quality: 'polyWhole' })).toEqual(parseNote('E♭'))
    expect(polychordUpper({ root: parseNote('C'), quality: 'major' })).toBeUndefined()
  })

  it('voices every chord of the collection from every root inside 25 keys', () => {
    const qualities = Object.keys(QUALITIES).filter((q) => !['power'].includes(q)) as Quality[]
    for (const quality of qualities) {
      for (const root of ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F']) {
        const target = chordTarget({ root: parseNote(root), quality }, 0, [48, 72])
        const midis = target.notes.map((n) => n.midi)
        expect(Math.min(...midis), `${root} ${quality}`).toBeGreaterThanOrEqual(48)
        expect(Math.max(...midis), `${root} ${quality}`).toBeLessThanOrEqual(72)
      }
    }
  })
})

describe('the harmony lab numerals', () => {
  const tones = (numeral: string, key: string) =>
    chordTones(parseNumeral(numeral, parseKey(key)))
      .map((t) => noteText(t.note))
      .join(' ')

  it('writes secondary dominants as the dominant of another degree', () => {
    expect(tones('V7/V', 'C')).toBe('D F♯ A C')
    expect(tones('V/V', 'C')).toBe('D F♯ A')
    expect(tones('V7/ii', 'C')).toBe('A C♯ E G')
    expect(tones('V7/vi', 'C')).toBe('E G♯ B D')
    expect(tones('vii°7/V', 'C')).toBe('F♯ A C E♭')
    expect(tones('V7/iv', 'Am')).toBe('A C♯ E G')
    expect(tones('V7/V', 'F♯')).toBe('G♯ B♯ D♯ F♯')
  })

  it('keeps a slash and a digit as a bass note', () => {
    expect(parseNumeral('IV/1', parseKey('C')).bass).toEqual(parseNote('C'))
  })

  it('writes the Neapolitan as ♭II, in first inversion for N6', () => {
    expect(tones('N6', 'Cm')).toBe('D♭ F A♭')
    expect(parseNumeral('N6', parseKey('Cm')).inversion).toBe(1)
    expect(parseNumeral('N', parseKey('Cm')).inversion).toBeUndefined()
    expect(tones('N6', 'Am')).toBe('B♭ D F')
  })

  it('writes the three augmented sixths on the flat sixth, in root position', () => {
    expect(tones('It+6', 'Cm')).toBe('A♭ C F♯')
    expect(tones('Ger+6', 'Cm')).toBe('A♭ C E♭ F♯')
    expect(tones('Fr+6', 'Cm')).toBe('A♭ C D F♯')
    expect(tones('Ger+6', 'Am')).toBe('F A C D♯')
    expect(parseNumeral('Ger+6', parseKey('Cm')).inversion).toBe(0)
    expect(chordSymbol(parseNumeral('Ger+6', parseKey('Cm')))).toBe('A♭ Ger+6')
  })

  it('writes the tritone substitute as a dominant seventh on ♭II', () => {
    expect(tones('subV7', 'C')).toBe('D♭ F A♭ C♭')
    expect(tones('♭II7', 'C')).toBe('D♭ F A♭ C♭')
  })

  it('knows which numerals it cannot write back', () => {
    for (const n of ['V7/V', 'vii°7/ii', 'N6', 'It+6', 'subV7']) expect(isSpecialNumeral(n), n).toBe(true)
    for (const n of ['V7', '♭II7', 'IV/1', 'ii7']) expect(isSpecialNumeral(n), n).toBe(false)
  })
})
