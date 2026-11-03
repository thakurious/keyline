/** Choosing the right MIDI port and recognising common keyboards. */

export interface PortInfo {
  id: string
  name: string
  manufacturer?: string
}

// Ports that carry DAW control, plugin or software traffic rather than the keys themselves.
const NON_KEY_PORT = /\b(daw|plugin|software|control|through|midi through|editor)\b/i

/** Linux's virtual loop-back port: something to test with, never a keyboard, so it is not offered as an input. */
export const isLoopbackPort = (name: string) => /midi through/i.test(name)

/**
 * The input a player most likely means: the first port that isn't a control or loop-back port,
 * preferring one that says "MIDI Port" or "Keyboard". Loop-back ports such as Linux's "Midi Through" are not keyboards, so
 * with nothing else plugged in there is no input; `allowVirtual` (for testing with a virtual port) lets them through.
 */
export function pickPreferredInput(ports: PortInfo[], allowVirtual = false): PortInfo | undefined {
  const candidates = ports.filter((p) => !NON_KEY_PORT.test(p.name))
  const found = candidates.find((p) => /midi port|keyboard|keys/i.test(p.name)) ?? candidates[0]
  return found ?? (allowVirtual ? ports[0] : undefined)
}

// Key counts of keyboards whose name tells us their size. Calibration still confirms the range.
const KNOWN_SIZES: [RegExp, number][] = [
  [/mpk\s*mini|launchkey\s*mini|keystep\b|minilab|microkey(?!.*\b(37|49|61))|nanokey/i, 25],
  [/keystep\s*37|microkey.*37|launchkey\s*37|mpk\s*225/i, 37],
  [/49|mpk\s*249|keylab\s*essential\s*49/i, 49],
  [/61|mpk\s*261/i, 61],
  [/88|keystation\s*88|mpk\s*288/i, 88],
]

export function knownKeyCount(name: string): number | undefined {
  return KNOWN_SIZES.find(([pattern]) => pattern.test(name))?.[1]
}

/** Strips the port suffix so "MPK mini IV MIDI Port" reads as "MPK mini IV". */
export function deviceDisplayName(portName: string): string {
  return portName
    .replace(/:.*$/, '')
    .replace(/\s+(midi\s*\d*\s*)?(port|in|input)([\s-]*\d+)?$/i, '')
    .replace(/\s+midi(\s*\d+)?$/i, '')
    .trim()
}
