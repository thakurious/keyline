import type { DailyTask, Snapshot } from '@shared/progress'
import { tierRank } from '@shared/rules'
import { CONCEPTS, keysFor, skillId } from './concepts'
import { dueSkills, skillLabel, splitSkill } from './review'
import { type KeyId, keyName, parseKey } from './theory/key'

/** A number from a string, so the same day always picks the same tasks. */
function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

/**
 * Three small tasks for the day, built from real progress (docs/03 §9.10):
 * reviews that are due, something known taken into a new key, and one weak spot to polish.
 * A brand-new player gets two warm-up tasks instead.
 */
export function dailyTasks(
  snapshot: Snapshot,
  date: string,
  openKeys: KeyId[],
  now = new Date(),
): DailyTask[] {
  const tasks: DailyTask[] = []
  const seed = hash(date)

  const due = dueSkills(snapshot, now)
  if (due.length) {
    const skills = due.slice(0, 6)
    tasks.push({
      id: 'review',
      kind: 'review',
      title: `Review ${skills.length} ${skills.length === 1 ? 'skill' : 'skills'}`,
      detail: 'Things you have learned, brought back just before they start to fade.',
      skills,
      xp: 40,
      done: false,
    })
  }

  // The frontier: a main-path concept the player knows somewhere, in an open key where they haven't played it yet.
  const known = CONCEPTS.filter((c) => c.path === 'main' && c.keying !== 'none')
    .map((c) => ({
      concept: c,
      done: keysFor(c).filter((k) => tierRank(snapshot.skills[skillId(c, k)]?.tier) >= 1),
      next: keysFor(c).filter(
        (k) => openKeys.includes(k) && tierRank(snapshot.skills[skillId(c, k)]?.tier) === 0,
      ),
    }))
    .filter((x) => x.done.length > 0 && x.next.length > 0)
    .sort((a, b) => a.done.length - b.done.length)
  const frontier = known[seed % Math.max(1, Math.min(3, known.length))] ?? known[0]
  if (frontier) {
    const key = frontier.next[seed % frontier.next.length] as KeyId
    tasks.push({
      id: 'frontier',
      kind: 'frontier',
      title: `${frontier.concept.label} in ${keyName(parseKey(key))}`,
      detail: `You know this in ${frontier.done.length === 1 ? 'one key' : `${frontier.done.length} keys`}. Take it somewhere new.`,
      skills: [skillId(frontier.concept, key)],
      xp: 50,
      done: false,
    })
  }

  // The weak spot: the skill with the lowest share of clean attempts, if it is below 80%.
  const weak = Object.entries(snapshot.skills)
    .filter(([id, s]) => s.attempts >= 2 && s.clean / s.attempts < 0.8 && !due.slice(0, 6).includes(id))
    .sort(([, a], [, b]) => a.clean / a.attempts - b.clean / b.attempts)[0]
  if (weak) {
    tasks.push({
      id: 'weak',
      kind: 'weak',
      title: `Polish: ${skillLabel(weak[0])}`,
      detail: 'This one has tripped you up a few times. Slowly and carefully is the fastest way through it.',
      skills: [weak[0]],
      xp: 50,
      done: false,
    })
  }

  if (!tasks.length) {
    tasks.push(
      {
        id: 'warm-notes',
        kind: 'weak',
        title: 'Find any note',
        detail: 'A two-minute warm-up for your eyes and hands.',
        skills: ['geo.findNotes'],
        xp: 30,
        done: false,
      },
      {
        id: 'warm-touch',
        kind: 'weak',
        title: 'Soft, medium, loud',
        detail: 'Wake up your sense of touch before you start.',
        skills: ['touch.velocity'],
        xp: 30,
        done: false,
      },
    )
  }
  return tasks
}

export { splitSkill }
