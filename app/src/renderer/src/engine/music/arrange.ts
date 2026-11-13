import { INSTRUMENTS } from '@/audio/instruments'
import { CAPABILITIES, type PlayRole } from '@/content/instruments/capabilities'
import type { PartTemplate } from '@/content/styles/types'

/**
 * Writing for the band the player chose. A style has its own band: which instrument plays the tune, the pad, the bass. When
 * the player picks instruments, each part goes to the chosen instrument that suits it best, and a part nothing can play is
 * left out. (The sound of the style is kept: the figures and the harmony are the style's; only who plays them changes.)
 */

/** Where each kind of part usually sits, as a middle pitch, so a part goes to an instrument that lives there. */
const REGISTER: Record<PlayRole, number> = {
  melody: 72,
  counter: 66,
  pad: 62,
  bass: 45,
  ostinato: 60,
  colour: 84,
  hit: 44,
}

/** The order parts are given out in: the tune first, so it gets the best instrument. */
const PRIORITY: PlayRole[] = ['melody', 'bass', 'pad', 'counter', 'ostinato', 'hit', 'colour']

const ROLE_LABEL: Record<PlayRole, string> = {
  melody: 'Theme',
  counter: 'Counter-line',
  pad: 'Pad',
  bass: 'Bass',
  ostinato: 'Pattern',
  colour: 'Colour',
  hit: 'Hits',
}

const familyOf = (id: string) => INSTRUMENTS.find((i) => i.id === id)?.family
const labelOf = (id: string) => INSTRUMENTS.find((i) => i.id === id)?.label ?? id

/** How well an instrument suits a part: staying itself, the same kind of instrument, living in the right register, being fresh. */
function suit(template: PartTemplate, id: string, used: Map<string, number>): number {
  const cap = CAPABILITIES[id]
  if (!cap) return Number.NEGATIVE_INFINITY
  const [low, high] = cap.comfortable ?? cap.range
  const middle = template.register
    ? (template.register[0] + template.register[1]) / 2
    : REGISTER[template.role]
  let score = 0
  if (id === template.instrument) score += 100
  if (familyOf(id) === familyOf(template.instrument)) score += 20
  score -= Math.abs((low + high) / 2 - middle) / 3
  // A bass has to reach down; an instrument that starts high cannot be one.
  if (template.role === 'bass' && cap.range[0] > 48) score -= 60
  if (template.role === 'melody' && cap.voices > 4) score -= 10
  score -= 12 * (used.get(id) ?? 0)
  return score
}

/**
 * The parts of a scene for the instruments chosen. With no choice the style's own band is returned as it is. Every part is
 * given to the best chosen instrument for its job (a style has a fixed set of parts, so a large ensemble is not all used); the tune is always kept, on the best one for it; a double that would fall
 * on the instrument already playing the tune is left out.
 */
export function arrange(templates: PartTemplate[], ensemble?: string[]): PartTemplate[] {
  const chosen = (ensemble ?? []).filter((id) => CAPABILITIES[id])
  if (!chosen.length) return templates
  const used = new Map<string, number>()
  const out = new Map<PartTemplate, PartTemplate>()
  const ordered = [...templates].sort((a, b) => PRIORITY.indexOf(a.role) - PRIORITY.indexOf(b.role))
  let tune: string | undefined
  for (const t of ordered) {
    const fits = chosen.filter((id) => CAPABILITIES[id]?.roles.includes(t.role))
    // A tune can always be given to something; any other part nothing suits is left out.
    const pool = fits.length ? fits : t.id === 'theme' ? chosen : []
    const best = [...pool].sort((a, b) => suit(t, b, used) - suit(t, a, used))[0]
    if (!best) continue
    // A double on the instrument that already plays the tune adds nothing.
    if (t.id === 'double' && best === tune) continue
    if (t.id === 'theme') tune = best
    used.set(best, (used.get(best) ?? 0) + 1)
    out.set(
      t,
      best === t.instrument
        ? t
        : { ...t, instrument: best, label: t.id === 'theme' ? t.label : ROLE_LABEL[t.role] },
    )
  }
  // The order the style wrote them in, with a label that names what the part is rather than the old instrument.
  return templates.flatMap((t) => {
    const arranged = out.get(t)
    return arranged
      ? [
          {
            ...arranged,
            label:
              arranged.instrument === t.instrument
                ? arranged.label
                : `${ROLE_LABEL[arranged.role]} · ${labelOf(arranged.instrument)}`,
          },
        ]
      : []
  })
}
