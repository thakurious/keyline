import type { MissionStatus } from './campaign'

/** An optional short read: a Crash Course chapter that a coming mission builds on. */
export interface OptionalRead {
  chapter: number
  /** The mission it prepares for. */
  forMission: string
}

/**
 * Crash Course chapters worth reading soon: the ones the next few unfinished missions build on that the player has
 * not read. They are offered, never required; a mission that cannot start without its chapter has its own gate.
 */
export function optionalReads(
  status: MissionStatus[],
  read: number[],
  limit = 2,
  lookahead = 4,
): OptionalRead[] {
  const out: OptionalRead[] = []
  const ahead = status.filter((s) => s.state !== 'complete' && s.state !== 'mastered').slice(0, lookahead)
  for (const s of ahead) {
    const chapter = s.mission.reads
    if (chapter === undefined || read.includes(chapter) || s.needsChapter === chapter) continue
    if (out.some((o) => o.chapter === chapter)) continue
    out.push({ chapter, forMission: s.mission.title })
    if (out.length >= limit) break
  }
  return out
}
