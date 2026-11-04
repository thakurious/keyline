/**
 * Theory chapters as data. Both courses are written as Markdown in this repository, the Crash Course in
 * `app/content/crash/` and Deep Theory in `app/content/deep-chapters/`; `scripts/import-theory.mjs` turns them into JSON
 * with `parse.ts`.
 *
 * Text fields hold a small inline Markdown: **bold**, *italic*, `code` (a chord symbol, numeral or glossary term,
 * which the reader turns into a TheoryTerm), and [text](ch:chapter-id) links between chapters.
 */

export type CalloutKind = 'summary' | 'keys' | 'orchestra' | 'warning' | 'example' | 'prereq' | 'later'

/** A keyboard diagram drawn live by the theory engine, so it can be heard and played along with. */
export type FigureSpec =
  | { chord: string; inversion?: number }
  | { scale: string; scaleName?: string }
  | { progression: string; key: string }
  /** Notes played one after another, or `together` as one sound (a cluster). */
  | { notes: string[]; together?: boolean }
  | { circle: true }

export type Block =
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; id: string; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'callout'; kind: CalloutKind; title?: string; blocks: Block[] }
  | { type: 'figure'; figure: FigureSpec; title?: string; caption?: string }
  | { type: 'quote'; text: string }

export type Question =
  | { kind: 'choice'; prompt: string; options: string[]; answer: number; explain: string }
  /** Answered on the keyboard: the player holds down these notes, in any octave. */
  | {
      kind: 'play'
      prompt: string
      notes: string[]
      explain: string
      /** The note that must be lowest, for questions about inversions. */
      bass?: string
    }

export interface Chapter {
  /** `cc.9` for Crash Course chapters, `dt.v1-04.02` for Deep Theory. */
  id: string
  course: 'crash' | 'deep'
  /** What the reader shows: "Chapter 9", "III.2". */
  label: string
  title: string
  /** A line or two for the table of contents and the graph. */
  summary?: string
  /** Deep Theory: where the chapter says the idea turns up in real music, from the chapter itself. */
  uses?: { label: string; text: string }
  minutes: number
  /** Chapters this one builds on, by id. */
  buildsOn: string[]
  /** Chapters it mentions that come later, by id. */
  later: string[]
  blocks: Block[]
  questions: Question[]
  /** Crash Course: the part of the playing course it opens. */
  unlocks?: string
  /** Deep Theory: the part it belongs to (I to X). */
  part?: string
  /** Deep Theory: the vault note it was imported from. */
  source?: string
}

/** The contents of a course without the chapter bodies, so the table of contents loads instantly. */
export type ChapterHead = Omit<Chapter, 'blocks' | 'questions'> & { questionCount: number }

export interface DeepPart {
  n: string
  title: string
  description: string
  chapters: ChapterHead[]
}
