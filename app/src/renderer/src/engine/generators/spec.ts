import type { Quality } from '../theory/chord'
import type { KeyId } from '../theory/key'
import type { ScaleName } from '../theory/scale'

/**
 * What a mission asks for. Specs are plain data, so missions can be written as JSON-like objects and a seed
 * turns a spec into a concrete exercise.
 */
export type GeneratorSpec =
  | {
      kind: 'scale'
      key: KeyId
      /** Defaults to the key's own scale (major or natural minor). */
      scale?: ScaleName
      octaves?: 1 | 2
      hand?: 'right' | 'left'
      direction?: 'up' | 'down' | 'updown'
      /** The scale on the way down for `updown`, when it differs (melodic minor comes down as natural minor). */
      descend?: ScaleName
    }
  | { kind: 'findNotes'; names?: string[]; count?: number }
  | { kind: 'chord'; root: string; quality: Quality; inversion?: number }
  | {
      kind: 'chords'
      roots: string[]
      qualities: Quality[]
      inversions?: number[]
      count?: number
      /**
       * `open`: root and fifth low, the other notes an octave up, the spread voicing of a string pad. `wide`: the same
       * with the root doubled an octave up, a bass octave under the chord (two hands, on a big keyboard).
       */
      voicing?: 'close' | 'open' | 'wide'
      /** Ear training: the chords are heard first and played back by ear (`ear.chord.*` skills). */
      hidden?: boolean
    }
  | {
      kind: 'diatonic'
      key: KeyId
      degrees?: number[]
      size?: 'triad' | 'seventh'
      inversions?: number[]
      order?: 'up' | 'down' | 'random'
      count?: number
      /** Minor keys: use the harmonic minor's raised 7th (major V, vii°). */
      raisedSeventh?: boolean
      /** Show the chord name, the numeral, or both. */
      call?: 'symbol' | 'numeral' | 'both'
    }
  | {
      kind: 'progression'
      key: KeyId
      numerals: string[]
      voicing?: 'block' | 'voiceLed'
      beatsPerChord?: number
      repeat?: number
      /** Inversion of the first chord when voice-led. */
      startInversion?: number
      /** Ear training: the progression is heard first and played back by ear (`ear.progression.*` skills). */
      hidden?: boolean
      /**
       * The left hand under the chords (the Two Hands branch): `root` puts each chord's root in the bass, an octave
       * or more below the right hand's chord; `octave` doubles it an octave lower still.
       */
      bass?: 'root' | 'octave'
    }
  | {
      kind: 'melody'
      key: KeyId
      /** Scale-degree tokens, in the vault's melody grammar: "3/q 3/q 4/q 5/q | 5/q 4/q 3/q 2/q". */
      tokens: string
      title?: string
      beatsPerBar?: number
      /**
       * A chord bed under the tune, one numeral per bar, repeating. Notes that belong to the chord of their bar are
       * coloured by their role in it, so chord notes and passing notes look different.
       */
      chords?: string[]
      /** Ear work: hear it first, the notes appear only afterwards. */
      hidden?: boolean
      /** A tune of the melody library: playing it counts towards that tune's skill in this key. */
      tune?: string
      /** Double every note an octave above (a melody in octaves) or below (a bass in octaves). */
      double?: 'up' | 'down'
      /** Dynamics, one per note (rests excluded): p, mf or f. Each note must land in its velocity band. */
      dynamics?: ('p' | 'mf' | 'f')[]
      /** The MIDI note degree 1 sounds at, kept in that register (orchestration): the octave buttons may be needed. */
      register?: number
    }
  /**
   * A tune in the right hand over an accompaniment in the left (the Piano Sketch branch): `block` strikes each bar's
   * chord once, `rock` plays it broken low-high-middle-high (an Alberti bass), `arpeggio` plays it rising, one tone to
   * the beat. One chord per bar, as for a melody over a chord bed.
   */
  | {
      kind: 'sketch'
      key: KeyId
      title?: string
      tokens: string
      chords: string[]
      pattern: 'block' | 'rock' | 'arpeggio'
      beatsPerBar?: number
      tempo?: number
    }
  /**
   * Several passes played as one, with both hands (the Orchestral Reduction branch): each pass is generated as it
   * would be on its own, moved by whole octaves so that its notes sit around `at` (a MIDI note: the register of its
   * instrument), and the notes struck together become one step.
   */
  | {
      kind: 'reduction'
      title?: string
      passes: { spec: GeneratorSpec; at: number }[]
      tempo?: number
    }
  /** Play freely over a backing, to a brief; checked for key and chord fit (Create missions). */
  | {
      kind: 'create'
      key: KeyId
      numerals: string[]
      brief: 'improvise' | 'questionAnswer' | 'theme'
      /** Defaults to the key's own scale. */
      scale?: ScaleName
      repeat?: number
      beatsPerChord?: number
      tempo?: number
    }
  /** `dictation`: the phrase counts towards the `ear.dictation.N` skill of its length (the ear trials). */
  | { kind: 'echo'; key: KeyId; length?: number; maxLeap?: number; dictation?: boolean }
  /** `hidden`: the pair is heard first and played back by ear (`ear.interval.*` skills). */
  | { kind: 'interval'; root?: string; intervals: IntervalName[]; count?: number; hidden?: boolean }
  | { kind: 'velocity'; note?: string; bands?: ('soft' | 'medium' | 'loud')[]; count?: number }
  /** A five-finger line. `joined` (default true) grades legato overlap. */
  | { kind: 'legato'; key: KeyId; degrees?: number[]; joined?: boolean }
  | { kind: 'rhythm'; note?: string; pattern: number[]; repeat?: number; tempo?: number }
  /** Notes from the player's own music (My music): one pass of a section, with the other passes as ghosts. */
  | {
      kind: 'passage'
      title: string
      key?: KeyId
      notes: PassageNote[]
      /** The rest of the music, shown in the lane behind the notes to play and heard with "Hear it". */
      ghosts?: PassageNote[]
      beatsPerBar?: number
      tempo?: number
      hand?: 'right' | 'left'
      /** Keep the notes in the register written (orchestration exercises), using the octave buttons if needed. */
      keepRegister?: boolean
      /** Skill ids the passage trains, when it belongs to the course rather than to the player's own music. */
      skills?: string[]
    }

export interface PassageNote {
  midi: number
  /** Start and length, in beats. */
  start: number
  dur: number
  velocity?: number
  /** The instrument that plays it as accompaniment; the player's own when absent. */
  instrument?: string
}

export type IntervalName = 'm2' | 'M2' | 'm3' | 'M3' | 'P4' | 'TT' | 'P5' | 'm6' | 'M6' | 'm7' | 'M7' | 'P8'

/** Letter steps and semitones for each interval, so the upper note is spelled correctly. */
export const INTERVALS: Record<IntervalName, { steps: number; semitones: number; name: string }> = {
  m2: { steps: 1, semitones: 1, name: 'minor 2nd' },
  M2: { steps: 1, semitones: 2, name: 'major 2nd' },
  m3: { steps: 2, semitones: 3, name: 'minor 3rd' },
  M3: { steps: 2, semitones: 4, name: 'major 3rd' },
  P4: { steps: 3, semitones: 5, name: 'perfect 4th' },
  TT: { steps: 3, semitones: 6, name: 'tritone' },
  P5: { steps: 4, semitones: 7, name: 'perfect 5th' },
  m6: { steps: 5, semitones: 8, name: 'minor 6th' },
  M6: { steps: 5, semitones: 9, name: 'major 6th' },
  m7: { steps: 6, semitones: 10, name: 'minor 7th' },
  M7: { steps: 6, semitones: 11, name: 'major 7th' },
  P8: { steps: 7, semitones: 12, name: 'octave' },
}
