// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  checkCss,
  checkTsx,
  findAsciiAccidentals,
  findHex,
  hasFocusVisibleReplacement,
  isArbitraryPx,
  isArbitraryZ,
  isTitleCase,
  removesOutline,
} from './ui-check.mjs'

const rules = (found) => found.map((f) => f.rule).sort()

describe('ui-check string matchers', () => {
  it('finds arbitrary pixel and z-index classes, through variants', () => {
    expect(isArbitraryPx('text-[13px]')).toBe(true)
    expect(isArbitraryPx('hover:p-[18px]')).toBe(true)
    expect(isArbitraryPx('text-[26px]/[32px]')).toBe(true)
    expect(isArbitraryPx('w-[min(860px,100%)]')).toBe(true)
    expect(isArbitraryPx('h-[16vh]')).toBe(false)
    expect(isArbitraryPx('text-body')).toBe(false)
    expect(isArbitraryZ('z-[5]')).toBe(true)
    expect(isArbitraryZ('z-50')).toBe(false)
  })

  it('finds hex colours but not note names or anchors', () => {
    expect(findHex("bg-[#05060a] '#fff'").map((h) => h.match)).toEqual(['#05060a', '#fff'])
    expect(findHex('C# major, #section, &#039;')).toEqual([])
  })

  it('accepts a focus-visible replacement for a removed outline', () => {
    expect(removesOutline('px-3 outline-none')).toBe(true)
    expect(hasFocusVisibleReplacement('outline-none focus-visible:border-sky')).toBe(true)
    expect(hasFocusVisibleReplacement('focus-visible:outline-none')).toBe(false)
    expect(
      hasFocusVisibleReplacement(
        'group focus-visible:outline-none',
        '<span className="group-focus-visible:outline-2"/>',
      ),
    ).toBe(true)
  })

  it('finds ASCII sharps and flats', () => {
    expect(
      findAsciiAccidentals('Play C#, then Bb and F#m, ending on bVII and Ebmaj7.').map((m) => m.match),
    ).toEqual(['C#', 'Bb', 'F#m', 'bVII', 'Ebmaj7'])
    expect(findAsciiAccidentals('A big band, a bass, an Ab… no: be bold').map((m) => m.match)).toEqual(['Ab'])
    expect(findAsciiAccidentals('C♯ and B♭')).toEqual([])
  })

  it('tells Title Case from sentence case, allowing names', () => {
    expect(isTitleCase('Start Lesson')).toBe(true)
    expect(isTitleCase('Score This Cue')).toBe(true)
    expect(isTitleCase('Start lesson')).toBe(false)
    expect(isTitleCase('Back to Today')).toBe(false)
    expect(isTitleCase('Open the Skill Tree')).toBe(false)
    expect(isTitleCase('Play a C major chord in MIDI')).toBe(false)
    expect(isTitleCase('Close (Esc)')).toBe(false)
  })
})

describe('ui-check on source', () => {
  it('reports the JSX rules with their lines', () => {
    const found = checkTsx(`
      export function A() {
        return (
          <div onClick={go} className="text-[13px] z-[3] transition-all uppercase font-mono">
            <h2>Your Next Steps</h2>
            <button type="button" onClick={x}><Icon name="close" /></button>
            <button type="button" aria-label="Close"><Icon name="close" /></button>
            <Button icon="play" />
            <Button>Continue →</Button>
            <input className="outline-none" />
            <p>Loading... Don't stop! Play C# now · then rest</p>
          </div>
        )
      }
    `)
    expect(rules(found)).toEqual(
      [
        'arbitrary-px',
        'arbitrary-z',
        'arrow-suffix',
        'click-on-div',
        'ellipsis',
        'exclamation',
        'font-mono',
        'icon-button-label',
        'icon-button-label',
        'middle-dot',
        'outline-none',
        'sharp-flat-ascii',
        'straight-quotes',
        'title-case',
        'transition-all',
        'uppercase',
      ].sort(),
    )
    expect(found.find((f) => f.rule === 'click-on-div').line).toBe(4)
    expect(found.find((f) => f.rule === 'title-case').line).toBe(5)
  })

  it('ignores code, class names and imports', () => {
    const found = checkTsx(`
      import x from '../a...b'
      const cls = 'flex gap-2'
      export const B = () => <p className={cls}>Play C♯ now… <code>a...b!</code></p>
    `)
    expect(found).toEqual([])
  })

  it('reports the CSS rules but not token definitions', () => {
    const found = checkCss(`
      :root { --color-stage-0: #07080c; }
      .a { transition: all 200ms; outline: none; color: #fff; text-transform: uppercase; }
    `)
    expect(rules(found)).toEqual(['outline-none', 'raw-hex', 'transition-all', 'uppercase'])
    expect(found.every((f) => f.line === 3)).toBe(true)
  })
})
