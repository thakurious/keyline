// @vitest-environment node
// The design system (design-system/project/tokens.json and tokens.css) and the app's Tailwind theme
// (src/renderer/src/styles/app.css) carry the same tokens under different names. This keeps them from drifting apart.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const APP = join(import.meta.dirname, '..')
const DS = join(APP, '../design-system/project')
const json = JSON.parse(readFileSync(join(DS, 'tokens.json'), 'utf8'))
const dsCss = readFileSync(join(DS, 'tokens.css'), 'utf8')
const appCss = readFileSync(join(APP, 'src/renderer/src/styles/app.css'), 'utf8')

/** Every `--name: value;` declaration in a style sheet (the last one wins). */
function declarations(css) {
  const out = new Map()
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g))
    out.set(m[1], m[2].replace(/\s+/g, ' ').trim())
  return out
}
const app = declarations(appCss)
const ds = declarations(dsCss)

/** A tokens.json value as the app writes it: `{brass}` is `var(--color-brass)`. */
const asApp = (value, prefix) => value.replace(/\{([\w-]+)\}/g, (_, n) => `var(--${prefix}${n})`)
const asDs = (value) => value.replace(/\{([\w-]+)\}/g, (_, n) => `var(--${n})`)
const same = (a, b) => a?.toLowerCase().replace(/\s+/g, '') === b?.toLowerCase().replace(/\s+/g, '')

/** tokens.json type style → the app's text token. */
const TYPE = {
  'display-italic': 'display-sm',
  'ui-title': 'title',
  'ui-heading-lg': 'heading-lg',
  'ui-heading': 'heading',
  'ui-body-lg': 'body-lg',
  'ui-body': 'body',
  'ui-body-sm': 'body-sm',
  'ui-caption': 'caption',
  'ui-label': 'label',
  'data-note': 'note',
  'prose-lede': 'lede',
}

describe('design tokens', () => {
  it('has the same colours in tokens.json, tokens.css and the app', () => {
    for (const t of json.color.tokens) {
      expect(same(app.get(`--color-${t.name}`), asApp(t.value, 'color-')), `app --color-${t.name}`).toBe(true)
      expect(same(ds.get(`--${t.name}`), asDs(t.value)), `tokens.css --${t.name}`).toBe(true)
    }
  })

  it('has the same type scale', () => {
    for (const group of json.type.groups)
      for (const s of group.styles) {
        if (s.name === 'ui-button') continue // a component style, not a size token
        const name = TYPE[s.name] ?? s.name
        expect(app.get(`--text-${name}`), `--text-${name}`).toBe(s.fontSize)
        expect(app.get(`--text-${name}--line-height`), `--text-${name}--line-height`).toBe(s.lineHeight)
      }
  })

  it('keeps labels in sentence case without tracking (decisions.md 1)', () => {
    expect(app.has('--text-label--letter-spacing')).toBe(false)
    const label = json.type.groups.flatMap((g) => g.styles).find((s) => s.name === 'ui-label')
    expect(label.letterSpacing).toBeUndefined()
    expect(dsCss).not.toMatch(/\.ui-label[^}]*letter-spacing/)
    expect(dsCss).not.toMatch(/text-transform/)
  })

  it('has the same radii, widths, layers and motion', () => {
    for (const t of json.radius.tokens) {
      expect(app.get(`--${t.name}`), t.name).toBe(t.value)
      expect(ds.get(`--${t.name}`), t.name).toBe(t.value)
    }
    for (const t of json.layout.tokens) {
      const name = t.name.replace(/^width-/, '')
      expect(app.get(`--container-${name}`), t.name).toBe(t.value)
      expect(ds.get(`--${t.name}`), t.name).toBe(t.value)
    }
    for (const t of json.zIndex.tokens) {
      expect(app.get(`--z-index-${t.name.replace(/^z-/, '')}`), t.name).toBe(t.value)
      expect(ds.get(`--${t.name}`), t.name).toBe(t.value)
    }
    for (const t of json.motion.tokens) {
      const key = t.name.startsWith('duration-') ? `--transition-${t.name}` : `--${t.name}`
      expect(same(app.get(key), t.value), t.name).toBe(true)
      expect(same(ds.get(`--${t.name}`), t.value), t.name).toBe(true)
    }
  })

  it('has the same named spacing', () => {
    const scale = new Map(
      json.spacing.tokens.filter((t) => !t.value.startsWith('{')).map((t) => [t.name, t.value]),
    )
    for (const t of json.spacing.tokens.filter((t) => t.value.startsWith('{'))) {
      const value = scale.get(t.value.slice(1, -1))
      expect(app.get(`--spacing-${t.name.replace(/^space-/, '')}`), t.name).toBe(value)
    }
  })

  it('has the same shadows and glows', () => {
    for (const t of json.shadow.tokens) {
      const key = t.name.startsWith('glow-') ? `--shadow-${t.name}` : `--${t.name}`
      const norm = (v) => v?.replace(/rgba\(([^)]*)\)/g, (_, a) => `rgba(${a.replace(/\s+/g, '')})`)
      expect(same(norm(app.get(key)), norm(asApp(t.value, 'color-'))), key).toBe(true)
    }
  })

  it('motion durations in lib/motion.ts match the CSS tokens', () => {
    const motion = readFileSync(join(APP, 'src/renderer/src/lib/motion.ts'), 'utf8')
    for (const t of json.motion.tokens.filter((x) => x.name.startsWith('duration-'))) {
      const key = t.name.replace(/^duration-/, '')
      const seconds = motion.match(new RegExp(`\\b${key}: ([\\d.]+),`))?.[1]
      expect(Math.round(Number(seconds) * 1000), key).toBe(Number.parseInt(t.value, 10))
    }
  })
})
