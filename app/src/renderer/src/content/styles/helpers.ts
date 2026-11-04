import type { PartTemplate, SectionPlan } from './types'

/** The pieces packs are written from. */

export const theme = (instrument: string, extra: Partial<PartTemplate> = {}): PartTemplate => ({
  id: 'theme',
  label: 'Theme',
  instrument,
  role: 'melody',
  figure: 'melody',
  ...extra,
})

export const double = (instrument: string, minEnergy: number, transpose = 0): PartTemplate => ({
  id: 'double',
  label: 'Theme doubled',
  instrument,
  role: 'melody',
  figure: 'melody-double',
  minEnergy,
  transpose,
  level: -4,
})

export const bass = (
  instrument: string,
  figure: string,
  fromBar = 0,
  extra: Partial<PartTemplate> = {},
): PartTemplate => ({
  id: 'bass',
  label: 'Bass',
  instrument,
  role: 'bass',
  figure,
  fromBar,
  ...extra,
})

export const pad = (
  instrument: string,
  label: string,
  register: [number, number],
  velocity = 44,
  id = 'pad',
  extra: Partial<PartTemplate> = {},
): PartTemplate => ({
  id,
  label,
  instrument,
  role: 'pad',
  figure: 'pad',
  register,
  velocity,
  ...extra,
})

/** A form of sections, each of `bars` bars (eight unless said). */
export const form = (...sections: (Omit<SectionPlan, 'bars'> & { bars?: number })[]): SectionPlan[] =>
  sections.map((s) => ({ ...s, bars: s.bars ?? 8 }))
