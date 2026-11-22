# Tells of a generated interface, judged for Keyline

A tell is a choice made by default rather than for this product. The lists below come from Anthropic's frontend-design
guidance, taste-skill (v1 and its redesign audit) and Keyline's own audits. Each has a verdict for Keyline:

- **Fix**: wrong here; remove or replace when you touch the code.
- **Open**: Keyline's design system currently does this on purpose, but it is also a known tell. Frozen until the UI audit
  decides (see `decisions.md`): add no new instances, remove none piecemeal.
- **Keep**: a deliberate Keyline choice; it stays.
- **N/A**: written for marketing websites; ignore.

Counts in brackets are from the code on 2026-11-19 (`app/src/renderer/src`, `.tsx` files).

**Every Open item below was decided on 2026-11-19; `decisions.md` items 1 to 5 give the rule that now applies.**

## Structure and layout

| Tell | Verdict | For Keyline |
|---|---|---|
| Content chopped into identical rounded cards, one radius and one soft shadow on everything | **Open** | `Panel` is used for almost every block (21 pages). Cards should exist where a boundary carries meaning; elsewhere use spacing, a divider or a surface step |
| A label above every heading or block ("eyebrow"), tracked-out ALL CAPS | **Open** | The system defines `ui-label` eyebrows; the app uses them heavily (56 `eyebrow`, 67 `uppercase`). Keep only where the label tells the player something the heading does not |
| Meta strings joined with middle dots ("A · B · C") | **Open** | 82 instances. Fine for genuine metadata rows; a tell when used as decoration or to cram facts into a line |
| Monospace for small data labels | **Open** | The system assigns IBM Plex Mono to measurement (BPM, timing, XP, numerals). Keep it for numbers that are compared or that change live; question it for static labels (91 `font-mono`) |
| Numbered markers (01 / 02 / 03) on content that is not a sequence | **Fix** | Numbers only for real sequences: passes, steps, missions |
| Three equal cards in a row as the default layout | **Fix** | Let the content decide the grid; a dashboard row of equal tiles is the generic answer |
| Everything centred and symmetrical | **Fix** | Keyline pages are left-aligned; centred text only for short moments (a result, a celebration) |
| Uniform radius on every element | **Fix** | Use the radius scale by role (`radius-xs` notes and keys … `radius-lg` dialogs) |
| Cards in a group with buttons at different heights; misaligned baselines across columns | **Fix** | Pin actions to the bottom; align shared elements across siblings |
| Hard-coded pixel sizes instead of the scale | **Fix** | 381 arbitrary `[..px]` classes. Use the spacing and type tokens; add a token if one is truly missing |
| A left sidebar for every app | **Keep** | Keyline's sidebar is right for a desktop tool; what it lists is a product question (see the roadmap's progressive reveal) |

## Colour and surface

| Tell | Verdict | For Keyline |
|---|---|---|
| Near-black ground with one bright accent | **Keep, with care** | The stage colours and brass are the brand. The tell is in the execution: brass on everything, glows as decoration. One brass action per view |
| Purple or blue "AI gradient", gradient text, neon outer glows | **Fix** | Glows are reserved for musical moments (hit line, a key while it sounds, a level-up) |
| More than one accent competing | **Fix** | Brass is the accent; sky is guidance; feedback colours mean feedback only |
| Warm and cool greys mixed | **Fix** | One stage family; check any new grey against the tokens |
| Shadows for depth everywhere | **Fix** | Depth comes from surface steps; `shadow-raised` only for dialogs, popovers and the HUD |
| Pure `#000` | **Fix** | Use `stage-0` |
| Raw hex values in components (7) | **Fix** | Tokens only |

## Type

| Tell | Verdict | For Keyline |
|---|---|---|
| One word in a headline set in italic, bold or another colour | **Fix** | Display italic carries feeling (moods, judgement words, scene text), not emphasis tricks |
| ALL CAPS labels everywhere | **Open** | See eyebrows above |
| Unnecessary labels above content | **Fix** | If the heading says it, drop the label |
| Display face used in many places on one screen | **Fix** | Bodoni at most twice per screen (the system's own rule) |
| Only regular and bold weights | **Fix** | Use 500 and 600 for quiet hierarchy |
| Proportional figures in numbers that are compared | **Fix** | Tabular figures for any number in a column, a counter or a live readout |
| Long lines of reading text | **Fix** | Reading text at about 68 characters (`Prose`); interface text shorter |
| Widows in headings | **Fix** | `text-wrap: balance` on headings, `pretty` on short paragraphs |

## Motion

| Tell | Verdict | For Keyline |
|---|---|---|
| Fade-and-slide-up on every section, staggered entry on every list | **Fix** | One orchestrated moment per screen at most; motion that answers an action is welcome |
| Hover transitions on every card | **Fix** | Hover on what can be operated; cards that are not links do not lift |
| Perpetual loops (pulses, shimmers, floating) for "life" | **Fix** | Loops only for what is live (a note sounding, recording); everything stops under reduced motion |
| No press feedback on buttons | **Fix** | Buttons respond on press; quick (80–150 ms) as the system says |

## Copy

| Tell | Verdict | For Keyline |
|---|---|---|
| "Elevate", "seamless", "unleash", "journey", "level up your…" | **Fix** | Plain verbs, producer vocabulary (`06-writing-style.md`) |
| Exclamation marks, "Oops", apologies | **Fix** | Say what happened and the next step |
| Title Case On Headings | **Fix** | Sentence case (this overrides Vercel's guideline) |
| "→" appended to button and link text | **Fix** | The button's verb is enough (2 instances) |
| Generic button labels ("Continue", "Submit") | **Fix** | Verb and object: "Start lesson", "Score this cue" |
| Empty states that only say "Nothing here" | **Fix** | Say what will appear and how to get it |

## Not relevant here (marketing-site advice)

Hero sections, real photographs and stock imagery, testimonials, pricing tables, cookie banners, legal footers, 404 pages,
meta and social tags, `100dvh` hero bugs, grain overlays, glassmorphism, magnetic buttons, parallax and scroll-jacking.
