// The mechanical half of the keyline-ui benchmark (.claude/skills/keyline-ui). Scans the renderer's .tsx and .css
// files and lists, rule by rule, every line that breaks a rule a machine can check. Run with `pnpm ui:check`.
//
//   pnpm ui:check                      print findings and the summary table
//   pnpm ui:check out.json             also write every finding to out.json
//   pnpm ui:check --write-baseline     lower scripts/ui-baseline.json to the current counts (never raises a Fix rule)
//
// Verdicts follow the skill's order of authority: references/decisions.md beats references/tells.md, so a pattern
// that decisions.md lists as open is reported with its evidence but never fails the check. Only "fix" rules fail, and
// only when they have more findings than the baseline, so the check can run in CI now and the baseline only goes down.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { parse } from '@babel/parser'

const APP = join(import.meta.dirname, '..')
const ROOT = join(APP, 'src/renderer/src')
const BASELINE = join(APP, 'scripts/ui-baseline.json')
/** Dev-only pages the player never sees. */
const EXCLUDED_FILES = new Set(['ComponentGallery.tsx', 'EngineLab.tsx'])

/**
 * verdict "fix": wrong here, fails the check above the baseline. "open": frozen by decisions.md, listed with evidence
 * and tracked in the baseline, never a failure. "count": an open pattern from decisions.md, counted only.
 */
export const RULES = [
  { id: 'transition-all', verdict: 'fix', title: 'transition-all or transition: all (list the properties)' },
  { id: 'outline-none', verdict: 'fix', title: 'outline removed without a focus-visible replacement' },
  { id: 'click-on-div', verdict: 'fix', title: 'onClick on a div or span (use <button> or <Link>)' },
  { id: 'icon-button-label', verdict: 'fix', title: 'icon-only button without aria-label (best effort)' },
  { id: 'raw-hex', verdict: 'fix', title: 'raw hex colour outside the token definitions' },
  { id: 'arbitrary-z', verdict: 'fix', title: 'arbitrary z-index class (z-[..])' },
  {
    id: 'arbitrary-px',
    verdict: 'fix',
    title:
      'arbitrary pixel class, e.g. text-[13px] (decision 5: tokens; geometry and shadows are the exceptions)',
  },
  { id: 'ellipsis', verdict: 'fix', title: '"..." in visible text (use …)' },
  { id: 'straight-quotes', verdict: 'fix', title: 'straight quotes in visible text (use ‘ ’ “ ”)' },
  { id: 'sharp-flat-ascii', verdict: 'fix', title: '# or b as sharp or flat in visible text (use ♯ ♭)' },
  { id: 'arrow-suffix', verdict: 'fix', title: '"→" appended to button or link text' },
  { id: 'exclamation', verdict: 'fix', title: 'exclamation mark in visible text' },
  { id: 'title-case', verdict: 'fix', title: 'Title Case in a heading or button label (best effort)' },
  { id: 'eyebrow', verdict: 'fix', title: 'eyebrow labels (decision 1: sentence-case headings instead)' },
  { id: 'uppercase', verdict: 'fix', title: 'uppercase text (decision 1: only MIDI, BPM and the like)' },
  {
    id: 'middle-dot',
    verdict: 'fix',
    title: 'middle-dot strings (decision 2: short metadata about one object)',
  },
  { id: 'font-mono', verdict: 'fix', title: 'font-mono (decision 3: play surface and number tables)' },
  { id: 'panel', verdict: 'fix', title: '<Panel> blocks (decision 4: a box means one object)' },
]

// ---------------------------------------------------------------------------------------------------------------
// Matchers on plain strings. Exported for the tests.

const HEX = /(?<![\w&#])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g

/** Hex colours in a string. */
export function findHex(text) {
  return [...text.matchAll(HEX)].map((m) => ({ index: m.index, match: m[0] }))
}

/** The utility after any variants: `hover:md:text-[13px]` gives `text-[13px]`. */
function utility(token) {
  let depth = 0
  let last = 0
  for (let i = 0; i < token.length; i++) {
    const c = token[i]
    if (c === '[' || c === '(') depth++
    else if (c === ']' || c === ')') depth--
    else if (c === ':' && depth === 0) last = i + 1
  }
  return token.slice(last).replace(/^!/, '')
}

/** Splits a class string into tokens with their offsets. */
export function classTokens(text) {
  return [...text.matchAll(/\S+/g)].map((m) => ({ token: m[0], index: m.index, utility: utility(m[0]) }))
}

/** `text-[13px]`, `p-[18px]`, `w-[min(860px,100%)]`, `text-[26px]/[32px]`: an arbitrary value holding pixels. */
export function isArbitraryPx(token) {
  const u = utility(token)
  return /^-?[a-z][\w-]*-\[[^\]]*\d(?:\.\d+)?px[^\]]*\]/.test(u) || /\/\[[^\]]*\dpx[^\]]*\]$/.test(u)
}

/** `z-[60]`, `-z-[1]`. */
export function isArbitraryZ(token) {
  return /^-?z-\[[^\]]+\]$/.test(utility(token))
}

export function isTransitionAll(token) {
  return utility(token) === 'transition-all'
}

const OUTLINE_OFF = new Set(['outline-none', 'outline-hidden', 'outline-0'])

/** True when a class list removes the outline. */
export function removesOutline(classes) {
  return classTokens(classes).some((t) => OUTLINE_OFF.has(t.utility))
}

/** True when a class list (or, for a `group`, its subtree) gives a focus-visible style back. */
export function hasFocusVisibleReplacement(classes, subtree = '') {
  const own = classTokens(classes).some(
    (t) => /(^|:)focus-visible:/.test(t.token) && !OUTLINE_OFF.has(t.utility),
  )
  const group = classTokens(classes).some((t) => t.token === 'group') && /group-focus-visible:/.test(subtree)
  return own || group
}

export function hasEllipsisDots(text) {
  return text.includes('...')
}

export function hasStraightQuotes(text) {
  return /['"]/.test(text)
}

/** Sharp and flat written with ASCII: C#, F#m, #IV, Bb, Ebmaj7, bVII. */
export function findAsciiAccidentals(text) {
  const re =
    /(?<![\w#])(?:[A-G]#(?:m|maj|min|dim|aug|sus|add|\d)*(?![\w#])|#(?:VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)\b|[A-G]b(?:m|maj|min|dim|aug|sus|add|\d)*\b|b(?:VII|VI|IV|V|III|II|I)\b)/g
  return [...text.matchAll(re)].map((m) => ({ index: m.index, match: m[0] }))
}

export function hasExclamation(text) {
  return /!/.test(text)
}

export function endsWithArrow(text) {
  return /(^|\s)→\s*$/.test(text)
}

const SMALL_WORDS = new Set(
  'a an the and or but nor for of on in to at by up as with from into onto over per via vs your my our its it is be'.split(
    ' ',
  ),
)
/** Names that keep their capital in sentence case (06-writing-style.md "Names of things", plus common proper nouns). */
const PROPER = new Set(
  `Keyline MIDI Cue Cues Act Acts Studio Orchestra Codex Wardrobe Key Map Deep Theory Bodoni Hanken Plex Mono I
  English British American Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May
  June July August September October November December Hollywood Bach Mozart Beethoven Chopin Debussy Satie Zimmer
  Williams Morricone Elfman Shore Horner Desplat Herrmann Ionian Dorian Phrygian Lydian Mixolydian Aeolian Locrian
  Neapolitan Picardy Alberti Tristan Mac Windows Linux Electron Ableton Logic FL Cubase Reaper Bitwig Pro Tools DAW
  OK`.split(/\s+/),
)
/** Names of pages and features that keep their capitals (the sidebar's labels and the course's named parts). */
const NAMES = [
  'Skill Tree',
  'Crash Course',
  'Deep Theory',
  'Mood Codex',
  'Your Film',
  'Key map',
  'My music',
  'Engine lab',
  'Today',
  'Course',
  'Practice',
  'Theory',
  'Review',
  'Progress',
  'Achievements',
  'Settings',
  'Screening',
]
const NAMES_RE = new RegExp(`\\b(?:${NAMES.join('|')})\\b`, 'g')
/** Key names: "Close (Esc)". */
const KEYS = new Set(
  'Esc Escape Enter Return Space Tab Shift Ctrl Control Cmd Command Alt Option Backspace Delete'.split(' '),
)
const ROMAN = /^(?:[♭♯b#]?)(?:VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(?:°|ø|\+|7|maj7)?$/

/** Title Case in a short label: most content words after the first start with a capital. */
export function isTitleCase(text) {
  text = text.replace(NAMES_RE, 'name')
  // Restart at each sentence or clause break: the first word after "Act two:" may be capitalised.
  const clauses = text
    .split(/[.:!?—–]\s+|\s[-–—]\s/)
    .map((c) => c.trim())
    .filter(Boolean)
  let capitals = 0
  let content = 0
  for (const clause of clauses) {
    const words = clause
      .split(/\s+/)
      .map((w) => w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''))
      .filter(Boolean)
    for (const word of words.slice(1)) {
      if (!/^\p{L}/u.test(word)) continue
      if (SMALL_WORDS.has(word.toLowerCase())) continue
      if (PROPER.has(word) || KEYS.has(word) || ROMAN.test(word) || /^[A-G](?:♯|♭|#|b)?m?\d*$/.test(word))
        continue
      if (word.length > 1 && word === word.toUpperCase()) continue // acronyms: BPM, XP
      if (/\p{Lu}/u.test(word.slice(1))) continue // camelCase or names like McCartney
      content++
      if (/^\p{Lu}/u.test(word)) capitals++
    }
  }
  return capitals >= 1 && capitals * 2 >= content
}

// ---------------------------------------------------------------------------------------------------------------
// TSX scanning

/** JSX props and object keys that hold text the player reads (or hears, for aria-label). */
const VISIBLE_KEYS = new Set([
  'title',
  'label',
  'placeholder',
  'alt',
  'aria-label',
  'aria-description',
  'aria-valuetext',
  'description',
  'hint',
  'intro',
  'eyebrow',
  'heading',
  'subtitle',
  'caption',
  'text',
  'message',
  'body',
  'detail',
  'note',
  'lead',
  'tip',
  'blurb',
  'summary',
  'prompt',
  'question',
  'answer',
  'empty',
  'cta',
  'unit',
  'delta',
  'explanation',
  'why',
])
const VISIBLE_SUFFIX = /(Label|Text|Title|Hint|Message|Copy|Caption|Description|Prompt|Heading)$/
const isVisibleKey = (k) => VISIBLE_KEYS.has(k) || VISIBLE_SUFFIX.test(k)
/** Text inside these elements is code or markup, not copy. */
const NOT_COPY = new Set(['code', 'kbd', 'pre', 'style', 'script'])
const BUTTONISH = new Set(['button', 'Button', 'Link', 'a'])
const HEADINGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])
const SKIP_KEYS = new Set([
  'loc',
  'start',
  'end',
  'extra',
  'leadingComments',
  'trailingComments',
  'innerComments',
])

function walk(node, ancestors, visit) {
  visit(node, ancestors)
  ancestors.push(node)
  for (const key of Object.keys(node)) {
    if (SKIP_KEYS.has(key)) continue
    const value = node[key]
    if (Array.isArray(value)) {
      for (const child of value) if (child && typeof child.type === 'string') walk(child, ancestors, visit)
    } else if (value && typeof value.type === 'string') walk(value, ancestors, visit)
  }
  ancestors.pop()
}

function jsxName(name) {
  if (!name) return ''
  if (name.type === 'JSXIdentifier') return name.name
  if (name.type === 'JSXMemberExpression') return `${jsxName(name.object)}.${name.property.name}`
  if (name.type === 'JSXNamespacedName') return `${name.namespace.name}:${name.name.name}`
  return ''
}

function attrName(attr) {
  return attr.name.type === 'JSXNamespacedName'
    ? `${attr.name.namespace.name}:${attr.name.name.name}`
    : attr.name.name
}

function attributes(opening) {
  const map = new Map()
  let spread = false
  for (const a of opening.attributes) {
    if (a.type === 'JSXSpreadAttribute') spread = true
    else map.set(attrName(a), a)
  }
  return { map, spread }
}

/** Every string and template part under a node, joined: the class list of `className={cn('a', x && 'b')}`. */
function stringsUnder(node) {
  const parts = []
  walk(node, [], (n) => {
    if (n.type === 'StringLiteral') parts.push(n.value)
    else if (n.type === 'TemplateElement') parts.push(n.value.cooked ?? n.value.raw)
  })
  return parts.join(' ')
}

function classesOf(opening) {
  const a = opening.attributes.find(
    (x) => x.type === 'JSXAttribute' && (x.name.name === 'className' || x.name.name === 'class'),
  )
  return a?.value ? stringsUnder(a.value) : ''
}

/** Does this JSX subtree say anything in words? `{label}` counts, an <Icon> does not. */
function hasText(children) {
  for (const c of children) {
    if (c.type === 'JSXText' && c.value.trim()) return true
    if (c.type === 'JSXExpressionContainer') {
      const e = c.expression
      if (e.type === 'JSXEmptyExpression') continue
      if (e.type === 'JSXElement' || e.type === 'JSXFragment') {
        if (hasText([e])) return true
        continue
      }
      if (
        e.type === 'LogicalExpression' &&
        (e.right.type === 'JSXElement' || e.right.type === 'JSXFragment')
      ) {
        if (hasText([e.right])) return true
        continue
      }
      return true
    }
    if (c.type === 'JSXFragment' && hasText(c.children)) return true
    if (c.type === 'JSXElement') {
      const { map } = attributes(c.openingElement)
      if (map.has('aria-hidden')) continue
      if (hasText(c.children)) return true
    }
  }
  return false
}

/** Where a string literal ends up: as a JSX child, in a JSX prop, under an object key, or nowhere visible. */
function visibleContext(ancestors) {
  for (let i = ancestors.length - 2; i >= 0; i--) {
    const a = ancestors[i]
    const child = ancestors[i + 1]
    switch (a.type) {
      case 'ConditionalExpression':
        if (child === a.test) return null
        continue
      case 'LogicalExpression':
      case 'TemplateLiteral':
      case 'ParenthesizedExpression':
      case 'TSAsExpression':
      case 'TSSatisfiesExpression':
        continue
      case 'BinaryExpression':
        if (a.operator === '+') continue
        return null
      case 'JSXExpressionContainer': {
        const parent = ancestors[i - 1]
        if (parent?.type === 'JSXElement' || parent?.type === 'JSXFragment') return { kind: 'child' }
        continue
      }
      case 'JSXAttribute':
        return isVisibleKey(attrName(a)) ? { kind: 'attr', name: attrName(a) } : null
      case 'ObjectProperty': {
        if (child !== a.value) return null
        const key =
          a.key.type === 'Identifier' ? a.key.name : a.key.type === 'StringLiteral' ? a.key.value : ''
        return isVisibleKey(key) ? { kind: 'key', name: key } : null
      }
      default:
        return null
    }
  }
  return null
}

/** Names of the JSX elements around a node, innermost first. */
function elementNames(ancestors) {
  const names = []
  for (let i = ancestors.length - 1; i >= 0; i--)
    if (ancestors[i].type === 'JSXElement') names.push(jsxName(ancestors[i].openingElement.name))
  return names
}

function oneLine(text, max = 100) {
  const s = text.replace(/\s+/g, ' ').trim()
  return s.length > max ? `${s.slice(0, max - 1)}…` : s
}

/** Line of an offset inside a node's text value. */
function lineIn(node, value, index) {
  let line = node.loc.start.line
  for (let i = 0; i < index && i < value.length; i++) if (value[i] === '\n') line++
  return line
}

/** Runs every rule over one .tsx source. Returns findings without the file name. */
export function checkTsx(source) {
  const ast = parse(source, { sourceType: 'module', plugins: ['typescript', 'jsx'], errorRecovery: true })
  const out = []
  const add = (rule, line, text) => out.push({ rule, line, text: oneLine(text) })
  const src = (node) => source.slice(node.start, node.end)

  /** Copy rules on a piece of visible text. */
  const copy = (node, value, ctx, ancestors) => {
    const names = elementNames(ancestors)
    if (names.some((n) => NOT_COPY.has(n))) return
    const at = (i) => lineIn(node, value, i)
    if (hasEllipsisDots(value)) add('ellipsis', at(value.indexOf('...')), value)
    const q = value.search(/['"]/)
    if (q >= 0) add('straight-quotes', at(q), value)
    for (const m of findAsciiAccidentals(value))
      add('sharp-flat-ascii', at(m.index), `${m.match} in "${value}"`)
    if (hasExclamation(value)) add('exclamation', at(value.indexOf('!')), value)

    const inButton = names.find((n) => BUTTONISH.has(n))
    const isButtonLabel =
      (ctx.kind === 'child' && inButton) ||
      (ctx.kind === 'attr' && ctx.name === 'label' && names[0] === 'Button')
    const isHeading =
      (ctx.kind === 'child' && names.some((n) => HEADINGS.has(n))) ||
      (ctx.kind === 'attr' &&
        (ctx.name === 'title' || ctx.name === 'heading') &&
        /^[A-Z]/.test(names[0] ?? ''))
    if (isButtonLabel && endsWithArrow(value)) add('arrow-suffix', at(value.indexOf('→')), value)
    if ((isButtonLabel || isHeading) && isTitleCase(value)) add('title-case', at(0), value)
  }

  /** Class-list rules on any string: classes live in className, cn() calls and lookup tables alike. */
  const classes = (node, value) => {
    for (const t of classTokens(value)) {
      const line = lineIn(node, value, t.index)
      if (isTransitionAll(t.token)) add('transition-all', line, t.token)
      if (isArbitraryZ(t.token)) add('arbitrary-z', line, t.token)
      else if (isArbitraryPx(t.token)) add('arbitrary-px', line, t.token)
      if (t.utility === 'uppercase') add('uppercase', line, t.token)
      if (t.utility === 'font-mono') add('font-mono', line, t.token)
      if (t.utility === 'ui-label') add('eyebrow', line, t.token)
    }
    // The eyebrow look written out by hand: the small tracked label in capitals.
    const utilities = new Set(classTokens(value).map((t) => t.utility))
    if (utilities.has('text-label') && utilities.has('uppercase')) add('eyebrow', node.loc.start.line, value)
    for (const h of findHex(value)) add('raw-hex', lineIn(node, value, h.index), h.match)
    const dot = value.indexOf('·')
    if (dot >= 0) add('middle-dot', lineIn(node, value, dot), value)
  }

  walk(ast.program, [], (node, ancestors) => {
    switch (node.type) {
      case 'ImportDeclaration':
      case 'ExportAllDeclaration':
        return
      case 'StringLiteral': {
        const parent = ancestors[ancestors.length - 1]
        if (parent?.type === 'ImportDeclaration' || parent?.type === 'ExportNamedDeclaration') return
        if (parent?.type === 'TSLiteralType') return
        classes(node, node.value)
        const ctx = visibleContext([...ancestors, node])
        if (ctx) copy(node, node.value, ctx, ancestors)
        return
      }
      case 'TemplateLiteral': {
        const parent = ancestors[ancestors.length - 1]
        if (parent?.type === 'TaggedTemplateExpression') return
        for (const q of node.quasis) classes(q, q.value.cooked ?? q.value.raw)
        const ctx = visibleContext([...ancestors, node])
        if (ctx) {
          const value = node.quasis.map((q) => q.value.cooked ?? q.value.raw).join('{}')
          copy(node, value, ctx, ancestors)
        }
        return
      }
      case 'JSXText': {
        const value = node.value
        if (!value.trim()) return
        const dot = value.indexOf('·')
        if (dot >= 0) add('middle-dot', lineIn(node, value, dot), value)
        const lead = value.length - value.trimStart().length
        copy(
          { loc: { start: { line: lineIn(node, value, lead) } } },
          value.trim(),
          { kind: 'child' },
          ancestors,
        )
        return
      }
      case 'ObjectProperty': {
        const key = node.key.type === 'Identifier' ? node.key.name : node.key.value
        const v = node.value
        if (key === 'outline' && v.type === 'StringLiteral' && /^(none|0)\b/.test(v.value))
          add('outline-none', node.loc.start.line, src(node))
        if (key === 'transition' && v.type === 'StringLiteral' && /^all\b/.test(v.value))
          add('transition-all', node.loc.start.line, src(node))
        if (key === 'eyebrow' && v.type === 'StringLiteral') add('eyebrow', node.loc.start.line, src(node))
        return
      }
      case 'JSXElement': {
        const opening = node.openingElement
        const name = jsxName(opening.name)
        const { map, spread } = attributes(opening)
        const line = opening.loc.start.line
        const cls = classesOf(opening)
        if (name === 'Eyebrow') add('eyebrow', line, src(node))
        if (map.has('eyebrow')) add('eyebrow', line, `<${name} eyebrow=…>`)
        if (name === 'Panel') add('panel', line, src(opening))
        if ((name === 'div' || name === 'span') && map.has('onClick')) add('click-on-div', line, src(opening))
        if (
          removesOutline(cls) &&
          !hasFocusVisibleReplacement(cls, src(node)) &&
          !/^-1$|^\{-1\}$/.test(map.get('tabIndex')?.value ? src(map.get('tabIndex').value) : '')
        )
          add('outline-none', line, `<${name} className="${oneLine(cls, 80)}">`)
        const named = map.has('aria-label') || map.has('aria-labelledby')
        if (name === 'button' && !spread && !named && !hasText(node.children))
          add('icon-button-label', line, src(opening))
        if (
          name === 'Button' &&
          map.has('icon') &&
          !spread &&
          !named &&
          !map.has('label') &&
          !hasText(node.children)
        )
          add('icon-button-label', line, src(opening))
        return
      }
      default:
    }
  })
  return out
}

// ---------------------------------------------------------------------------------------------------------------
// CSS scanning

/** Replaces comments with spaces, keeping offsets and line numbers. */
function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))
}

/** The declaration (or selector) text that contains an offset: from the last `;`, `{` or `}` before it. */
function statementAt(css, index) {
  let i = index
  while (i > 0 && !';{}'.includes(css[i - 1])) i--
  return css.slice(i, index).trim()
}

/** The selector of the block that contains an offset. */
function selectorAt(css, index) {
  let depth = 0
  for (let i = index; i >= 0; i--) {
    if (css[i] === '}') depth++
    else if (css[i] === '{') {
      if (depth === 0) return statementAt(css, i)
      depth--
    }
  }
  return ''
}

export function checkCss(source) {
  const css = stripCssComments(source)
  const out = []
  const lineOf = (i) => css.slice(0, i).split('\n').length
  const lines = source.split('\n')
  const add = (rule, i, text) =>
    out.push({ rule, line: lineOf(i), text: oneLine(text ?? lines[lineOf(i) - 1]) })
  const each = (re, fn) => {
    for (const m of css.matchAll(re)) fn(m)
  }

  each(/transition(?:-property)?\s*:\s*all\b/g, (m) => add('transition-all', m.index, m[0]))
  each(/outline(?:-style)?\s*:\s*(?:none|0)\b/g, (m) => {
    const selector = selectorAt(css, m.index)
    const base = selector.replace(/:(?:focus|focus-visible|hover|active)\b/g, '').trim()
    const replaced = [...css.matchAll(/([^{};]+)\{([^}]*)\}/g)].some(
      (b) => b[1].includes(':focus-visible') && b[1].includes(base) && /outline|box-shadow|border/.test(b[2]),
    )
    if (selector.includes(':focus-visible') || !replaced)
      add('outline-none', m.index, `${selector} { ${m[0]} }`)
  })
  each(HEX, (m) => {
    if (statementAt(css, m.index).startsWith('--')) return // a token definition
    add('raw-hex', m.index)
  })
  each(/text-transform\s*:\s*uppercase/g, (m) => add('uppercase', m.index, m[0]))
  each(/font-family\s*:[^;]*(?:--font-mono|Plex Mono)/g, (m) => {
    if (!statementAt(css, m.index + m[0].length).startsWith('--')) add('font-mono', m.index, m[0])
  })
  each(/@apply\s+([^;]+);/g, (m) => {
    for (const t of classTokens(m[1])) {
      const i = m.index + m[0].indexOf(m[1]) + t.index
      if (isTransitionAll(t.token)) add('transition-all', i, t.token)
      if (isArbitraryZ(t.token)) add('arbitrary-z', i, t.token)
      else if (isArbitraryPx(t.token)) add('arbitrary-px', i, t.token)
      if (t.utility === 'uppercase') add('uppercase', i, t.token)
      if (t.utility === 'font-mono') add('font-mono', i, t.token)
    }
  })
  each(/content\s*:\s*["'][^"']*·/g, (m) => add('middle-dot', m.index, m[0]))
  return out
}

// ---------------------------------------------------------------------------------------------------------------
// Running over the renderer

function files(dir) {
  const found = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '__tests__') found.push(...files(path))
    } else if (/\.(tsx|css)$/.test(entry.name) && !/\.test\.tsx$/.test(entry.name)) {
      if (!EXCLUDED_FILES.has(entry.name)) found.push(path)
    }
  }
  return found.sort()
}

export function scan(root = ROOT) {
  const findings = []
  for (const path of files(root)) {
    const source = readFileSync(path, 'utf8')
    const file = relative(APP, path).split(sep).join('/')
    let found
    try {
      found = path.endsWith('.css') ? checkCss(source) : checkTsx(source)
    } catch (error) {
      console.error(`${file}: could not parse (${error.message})`)
      continue
    }
    for (const f of found) findings.push({ file, ...f })
  }
  return findings
}

function readBaseline() {
  try {
    return JSON.parse(readFileSync(BASELINE, 'utf8')).counts ?? {}
  } catch {
    return null
  }
}

function main(argv) {
  const flags = argv.filter((a) => a.startsWith('--'))
  const [jsonOut] = argv.filter((a) => !a.startsWith('--'))
  const quiet = flags.includes('--summary')
  const findings = scan()
  const baseline = readBaseline()

  const rows = RULES.map((rule) => {
    const list = findings.filter((f) => f.rule === rule.id)
    const base = baseline?.[rule.id]
    const over = base !== undefined && list.length > base
    const status =
      base === undefined
        ? 'new'
        : over
          ? rule.verdict === 'fix'
            ? 'FAIL'
            : 'over (not failing)'
          : list.length < base
            ? 'below baseline'
            : 'ok'
    return { ...rule, count: list.length, baseline: base ?? null, status, findings: list }
  })

  if (!quiet) {
    for (const r of rows) {
      if (!r.count) continue
      console.log(`\n## ${r.id} [${r.verdict}] ${r.title}: ${r.count}`)
      for (const f of r.findings) console.log(`${f.file}:${f.line} - ${f.text}`)
    }
    console.log('')
  }

  const pad = (s, n) => String(s).padEnd(n)
  console.log(`${pad('rule', 20)}${pad('verdict', 9)}${pad('count', 7)}${pad('baseline', 10)}status`)
  console.log('-'.repeat(64))
  for (const r of rows)
    console.log(
      `${pad(r.id, 20)}${pad(r.verdict, 9)}${pad(r.count, 7)}${pad(r.baseline ?? '-', 10)}${r.status}`,
    )

  if (jsonOut) {
    const report = { generated: new Date().toISOString(), root: 'src/renderer/src', rules: rows }
    writeFileSync(jsonOut, `${JSON.stringify(report, null, 2)}\n`)
    console.log(`\nWrote ${jsonOut}`)
  }

  if (flags.includes('--write-baseline') || baseline === null) {
    const counts = {}
    for (const r of rows) {
      // A Fix rule's baseline only ever goes down; open and counted patterns record what is there.
      counts[r.id] = r.verdict === 'fix' && r.baseline !== null ? Math.min(r.baseline, r.count) : r.count
    }
    const note =
      'Counts from scripts/ui-check.mjs. Fix rules fail the check above these numbers; lower them when you remove findings (pnpm ui:check --write-baseline), never raise them.'
    writeFileSync(BASELINE, `${JSON.stringify({ note, counts }, null, 2)}\n`)
    console.log(`\nWrote ${relative(APP, BASELINE)}`)
    return 0
  }

  const failing = rows.filter((r) => r.status === 'FAIL')
  if (failing.length) {
    console.error(
      `\nui:check failed: ${failing.map((r) => `${r.id} ${r.count} > ${r.baseline}`).join(', ')}. Fix the new findings above.`,
    )
    return 1
  }
  if (rows.some((r) => r.verdict === 'fix' && r.status === 'below baseline'))
    console.log('\nSome Fix rules are below the baseline: lower it with pnpm ui:check --write-baseline.')
  return 0
}

if (process.argv[1] === import.meta.filename) process.exitCode = main(process.argv.slice(2))
