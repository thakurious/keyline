import { MISSIONS } from '@/content'
import crashJson from './generated/crash.json'
import deepIndexJson from './generated/deep-index.json'
import type { Chapter, ChapterHead, DeepPart } from './types'

export const CRASH = crashJson as unknown as Chapter[]
export const DEEP = deepIndexJson as unknown as DeepPart[]

const deepLoaders = import.meta.glob<{ default: Chapter[] }>('./generated/deep/*.json')

const HEADS = new Map<string, ChapterHead>()
for (const c of CRASH) HEADS.set(c.id, { ...c, questionCount: c.questions.length })
for (const part of DEEP) for (const c of part.chapters) HEADS.set(c.id, c)

export function chapterHead(id: string): ChapterHead | undefined {
  return HEADS.get(id)
}

/** The Crash Course chapter number of `cc.9`, which is what missions ask for. */
export function crashNumber(id: string): number | undefined {
  const m = /^cc\.(\d+)$/.exec(id)
  return m ? Number(m[1]) : undefined
}

const cache = new Map<string, Chapter[]>()

/** The full chapter, loading its Deep Theory part on first use. */
export async function loadChapter(id: string): Promise<Chapter | undefined> {
  const crash = CRASH.find((c) => c.id === id)
  if (crash) return crash
  const part = HEADS.get(id)?.part
  if (!part) return undefined
  if (!cache.has(part)) {
    const loader = deepLoaders[`./generated/deep/${part}.json`]
    if (!loader) return undefined
    cache.set(part, (await loader()).default)
  }
  return cache.get(part)?.find((c) => c.id === id)
}

/** The chapters before and after this one in its course. */
export function neighbours(id: string): { prev?: ChapterHead; next?: ChapterHead } {
  const head = HEADS.get(id)
  const list: ChapterHead[] =
    head?.course === 'crash'
      ? CRASH.map((c) => ({ ...c, questionCount: c.questions.length }))
      : DEEP.flatMap((p) => p.chapters)
  const i = list.findIndex((c) => c.id === id)
  return { prev: i > 0 ? list[i - 1] : undefined, next: i >= 0 ? list[i + 1] : undefined }
}

/** The missions a Crash Course chapter opens, from each mission's `reads`. */
export function missionsUnlockedBy(n: number): string[] {
  return MISSIONS.filter((m) => m.reads === n).map((m) => m.id)
}
