import type { Snapshot } from '@shared/progress'
import { missionById } from '@/content'
import { CODEX, type CodexEntry } from '@/content/codex'
import { chapterHead } from '@/content/theory'
import { DEFAULT_DRILL, type DrillConfig, prettyNumerals } from './practice'

/** Skill ids are written with ♭ in mission data and with b in Practice; both mean the same chord. */
export function normaliseSkill(id: string): string {
  return id.replace(/♭/g, 'b').replace(/♯/g, '#')
}

function hasSkill(snapshot: Snapshot, concept: string): boolean {
  const want = normaliseSkill(concept)
  return Object.entries(snapshot.skills).some(([id, s]) => {
    if (!s.tier) return false
    const [name] = normaliseSkill(id).split('@')
    return name === want
  })
}

/** Whether the player has learned what the entry is about: any one of its skills, missions or chapters. */
export function codexEarned(entry: CodexEntry, snapshot: Snapshot): boolean {
  return (
    entry.unlock.skills.some((s) => hasSkill(snapshot, s)) ||
    (entry.unlock.missions ?? []).some((m) => (snapshot.missions[m]?.stars ?? 0) >= 1) ||
    entry.unlock.chapters.some((c) => snapshot.theory[c] !== undefined)
  )
}

/** Entries the player has earned that aren't stored as unlocked yet. */
export function newlyEarned(snapshot: Snapshot): string[] {
  return CODEX.filter((e) => !snapshot.codex[e.id] && codexEarned(e, snapshot)).map((e) => e.id)
}

export function isUnlocked(entry: CodexEntry, snapshot: Snapshot): boolean {
  return Boolean(snapshot.codex[entry.id]) || codexEarned(entry, snapshot)
}

function chapterName(id: string): string | undefined {
  const head = chapterHead(id)
  if (!head) return undefined
  return head.course === 'crash'
    ? `Crash Course ${head.label} (${head.title})`
    : `Deep Theory ${head.label} (${head.title})`
}

function either(parts: string[]): string {
  if (parts.length <= 1) return parts[0] ?? ''
  return `${parts.slice(0, -1).join(', ')} or ${parts.at(-1)}`
}

/** How a locked entry opens, in a teacher's words. */
export function unlockText(entry: CodexEntry): string {
  const ways = [`play ${prettyNumerals(entry.drill.progression)} once without a wrong note`]
  for (const m of entry.unlock.missions ?? []) {
    const title = missionById(m)?.title
    ways.push(`finish mission ${m}${title ? ` (${title})` : ''}`)
  }
  for (const c of entry.unlock.chapters) {
    const name = chapterName(c)
    if (name) ways.push(`read ${name}`)
  }
  return `This entry opens once you have met its sound. To open it, ${either(ways)}.`
}

/** The same, short enough for a card. */
export function unlockHint(entry: CodexEntry): string {
  return `Opens when you play ${prettyNumerals(entry.drill.progression)} once without a wrong note${entry.unlock.chapters.length ? ', or read its chapter' : ''}.`
}

/** The Practice drill behind an entry's "Practise this" button. */
export function codexDrill(entry: CodexEntry): DrillConfig {
  return {
    ...DEFAULT_DRILL,
    kind: 'progressions',
    keys: entry.drill.keys,
    order: 'circle',
    progressions: [entry.drill.progression],
    voicing: 'voiceLed',
    mode: 'wait',
    length: entry.drill.keys.length * 2,
    difficulty: 'gentle',
  }
}
