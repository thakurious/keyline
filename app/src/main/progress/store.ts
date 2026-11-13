import { DatabaseSync } from 'node:sqlite'
import { type Card, createEmptyCard, fsrs, Rating } from 'ts-fsrs'
import { newlyEarned } from '../../shared/achievements'
import {
  type DailyTask,
  type DayStats,
  EMPTY_SNAPSHOT,
  type FilmProject,
  type FilmProjectInput,
  type FilmTake,
  type FilmTakeInput,
  type MissionProgress,
  type Outcome,
  type PieceInput,
  type PieceSummary,
  type ReviewRating,
  type SessionRecord,
  type SkillProgress,
  type Snapshot,
  type TheoryOutcome,
  type TheoryProgress,
  type TierUp,
} from '../../shared/progress'
import { addDays, earnedTier, maxTier, sessionXp, tierRank } from '../../shared/rules'

const SCHEMA = `
create table if not exists meta (key text primary key, value text);
create table if not exists mission_progress (
  id text primary key, stars integer not null, best_accuracy real not null, attempts integer not null,
  last_played text not null, tested_out integer not null default 0);
create table if not exists skill_state (
  id text primary key, attempts integer not null, clean integer not null, clean_days text not null,
  tempo_clean integer not null, tier text, card text, due text, first_review text, last_review text,
  lapses integer not null default 0, reviews integer not null default 0, best_tempo integer);
create table if not exists session (
  id integer primary key, kind text not null, mission_id text, stars integer, accuracy real, prove_it integer,
  task_id text, date text not null, started_at text, ended_at text, xp integer not null);
create table if not exists attempt (
  id integer primary key, session_id integer not null references session(id), skills text not null,
  hits integer, wrong integer, missed integer, clean integer, first_try integer, tempo integer, on_time real,
  legato_breaks integer, rating text, attempts integer);
create table if not exists day_stats (
  date text primary key, minutes real not null, new_minutes real not null, hits integer not null,
  notes integer not null, sessions integer not null, clean_notes integer not null);
create table if not exists chapter (n integer primary key, at text not null);
create table if not exists achievement (id text primary key, at text not null);
create table if not exists counter (key text primary key, value integer not null);
create table if not exists xp_ledger (id integer primary key, at text not null, amount integer not null, reason text);
create table if not exists theory_progress (id text primary key, state text not null, score real, at text not null);
create table if not exists placement (id integer primary key, date text not null, passed text not null);
create table if not exists practice_preset (id text primary key, name text not null, data text not null,
  created_at text not null);
create table if not exists daily_task (date text not null, id text not null, data text not null,
  done integer not null default 0, primary key (date, id));
create table if not exists codex_unlock (id text primary key, at text not null, seen integer not null default 0);
create table if not exists piece (id text primary key, name text not null, source text not null, meta text not null,
  units integer not null, data text not null, best text not null default '{}', created_at text not null,
  played_at text);
create table if not exists film_project (id text primary key, title text not null, params text not null,
  created_at text not null);
create table if not exists film_take (reel text not null, slot text not null, kind text not null, tempo real not null,
  score real not null, notes text not null, raw text, at text not null, primary key (reel, slot, kind));
`

const RATING: Record<ReviewRating, Rating.Again | Rating.Hard | Rating.Good | Rating.Easy> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
}

/** Sessions of these kinds are new material and count against the daily budget. */
const NEW_MATERIAL = new Set(['learn', 'drill', 'ear', 'create', 'cue'])

type Row = Record<string, string | number | null>

/**
 * The player's progress in SQLite. Attempts are the source of truth; the other tables are kept up to date
 * as each session is recorded, in one transaction.
 */
export class ProgressStore {
  private db: DatabaseSync
  private scheduler = fsrs()

  constructor(path: string) {
    this.db = new DatabaseSync(path)
    this.db.exec('pragma journal_mode = wal; pragma foreign_keys = on;')
    this.db.exec(SCHEMA)
    // Progress kept before the tempo trials has no best tempo.
    const columns = this.all('pragma table_info(skill_state)').map((c) => c.name)
    if (!columns.includes('best_tempo')) this.db.exec('alter table skill_state add column best_tempo integer')
  }

  close(): void {
    this.db.close()
  }

  private all(sql: string, ...params: (string | number | null)[]): Row[] {
    return this.db.prepare(sql).all(...params) as Row[]
  }

  private run(sql: string, ...params: (string | number | null)[]): void {
    this.db.prepare(sql).run(...params)
  }

  private transaction<T>(fn: () => T): T {
    this.db.exec('begin')
    try {
      const out = fn()
      this.db.exec('commit')
      return out
    } catch (err) {
      this.db.exec('rollback')
      throw err
    }
  }

  // ---------------------------------------------------------------- Reading

  snapshot(today?: string): Snapshot {
    const missions: Record<string, MissionProgress> = {}
    for (const r of this.all('select * from mission_progress')) {
      missions[String(r.id)] = {
        stars: Number(r.stars),
        bestAccuracy: Number(r.best_accuracy),
        attempts: Number(r.attempts),
        lastPlayed: String(r.last_played),
        testedOut: Boolean(r.tested_out),
      }
    }
    const skills: Record<string, SkillProgress> = {}
    for (const r of this.all('select * from skill_state')) skills[String(r.id)] = this.toSkill(r)
    const days: Record<string, DayStats> = {}
    for (const r of this.all('select * from day_stats order by date desc limit 400')) {
      days[String(r.date)] = {
        minutes: Number(r.minutes),
        newMinutes: Number(r.new_minutes),
        hits: Number(r.hits),
        notes: Number(r.notes),
        sessions: Number(r.sessions),
        cleanNotes: Number(r.clean_notes),
      }
    }
    const counters: Record<string, number> = {}
    for (const r of this.all('select * from counter')) counters[String(r.key)] = Number(r.value)
    const achievements: Record<string, string> = {}
    for (const r of this.all('select * from achievement')) achievements[String(r.id)] = String(r.at)
    const xpRow = this.all('select coalesce(sum(amount), 0) as xp from xp_ledger')[0]

    let dailyTasks: Snapshot['dailyTasks'] = null
    if (today) {
      const rows = this.all('select data, done from daily_task where date = ? order by rowid', today)
      if (rows.length) {
        dailyTasks = {
          date: today,
          tasks: rows.map((r) => ({ ...(JSON.parse(String(r.data)) as DailyTask), done: Boolean(r.done) })),
        }
      }
    }
    return {
      missions,
      skills,
      chapters: this.all('select n from chapter order by n').map((r) => Number(r.n)),
      xp: Number(xpRow?.xp ?? 0),
      achievements,
      days,
      counters,
      dailyTasks,
      theory: Object.fromEntries(
        this.all('select * from theory_progress').map((r): [string, TheoryProgress] => [
          String(r.id),
          {
            state: r.state === 'passed' ? 'passed' : 'read',
            score: r.score === null ? null : Number(r.score),
            at: String(r.at),
          },
        ]),
      ),
      placement: (() => {
        const r = this.all('select * from placement order by id desc limit 1')[0]
        return r ? { date: String(r.date), passed: JSON.parse(String(r.passed)) as number[] } : null
      })(),
      presets: this.all('select * from practice_preset order by created_at desc').map((r) => ({
        id: String(r.id),
        name: String(r.name),
        drill: JSON.parse(String(r.data)) as Record<string, unknown>,
        createdAt: String(r.created_at),
      })),
      codex: Object.fromEntries(
        this.all('select * from codex_unlock').map((r) => [
          String(r.id),
          { at: String(r.at), seen: Boolean(r.seen) },
        ]),
      ),
      pieces: this.all(
        'select id, name, source, meta, units, best, created_at, played_at from piece order by created_at desc',
      ).map(
        (r): PieceSummary => ({
          id: String(r.id),
          name: String(r.name),
          source: r.source === 'midi' ? 'midi' : 'progression',
          meta: String(r.meta),
          units: Number(r.units),
          best: JSON.parse(String(r.best)) as Record<string, number>,
          createdAt: String(r.created_at),
          playedAt: r.played_at === null ? null : String(r.played_at),
        }),
      ),
    }
  }

  // ---------------------------------------------------------------- Weekly challenge (docs/03 §9.10)

  /**
   * Pays out a finished weekly challenge, once. `week` is the Monday the week began (YYYY-MM-DD); a week already
   * claimed gives nothing, so asking twice, or from two windows, is harmless.
   */
  claimWeekly(week: string, xp: number, today: string, goalMinutes: number, now = new Date()): TheoryOutcome {
    const before = this.snapshot(today)
    if (before.counters[`weekly:${week}`])
      return { xpGained: 0, xpBefore: before.xp, achievements: [], snapshot: before }
    const iso = now.toISOString()
    const earned = this.transaction(() => {
      this.bump(`weekly:${week}`, 1)
      this.bump('weeklyChallenges', 1)
      this.run('insert into xp_ledger (at, amount, reason) values (?, ?, ?)', iso, xp, `weekly:${week}`)
      const list = newlyEarned({ snapshot: this.snapshot(today), goalMinutes, today })
      for (const a of list) this.run('insert into achievement (id, at) values (?, ?)', a, iso)
      return list
    })
    return { xpGained: xp, xpBefore: before.xp, achievements: earned, snapshot: this.snapshot(today) }
  }

  // ---------------------------------------------------------------- Mood Codex

  /** Stores newly unlocked Codex entries. Entries already unlocked keep their date. */
  unlockCodex(ids: string[], now = new Date()): void {
    this.transaction(() => {
      for (const id of ids)
        this.run('insert or ignore into codex_unlock (id, at, seen) values (?, ?, 0)', id, now.toISOString())
    })
  }

  markCodexSeen(ids: string[]): void {
    this.transaction(() => {
      for (const id of ids) this.run('update codex_unlock set seen = 1 where id = ?', id)
    })
  }

  // ---------------------------------------------------------------- My music

  savePiece(piece: PieceInput, now = new Date()): string {
    const id = `m${now.getTime().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`
    this.run(
      'insert into piece (id, name, source, meta, units, data, created_at) values (?, ?, ?, ?, ?, ?, ?)',
      id,
      piece.name.trim().slice(0, 120) || 'My music',
      piece.source,
      piece.meta.slice(0, 200),
      Math.max(1, Math.round(piece.units)),
      JSON.stringify(piece.data),
      now.toISOString(),
    )
    return id
  }

  loadPiece(id: string): Record<string, unknown> | null {
    const row = this.all('select data from piece where id = ?', id)[0]
    return row ? (JSON.parse(String(row.data)) as Record<string, unknown>) : null
  }

  deletePiece(id: string): void {
    this.run('delete from piece where id = ?', id)
  }

  // ---------------------------------------------------------------- The film

  /** Keeps a take: the first in its slot is kept for good, and the best replaces the last best when it scores as well. */
  saveTake(take: FilmTakeInput, now = new Date()): void {
    const at = now.toISOString()
    const put = (kind: 'first' | 'best') =>
      this.run(
        'insert or replace into film_take (reel, slot, kind, tempo, score, notes, raw, at) values (?, ?, ?, ?, ?, ?, ?, ?)',
        take.reel,
        take.slot,
        kind,
        take.tempo,
        take.score,
        JSON.stringify(take.notes),
        take.raw === undefined ? null : JSON.stringify(take.raw),
        at,
      )
    const have = (kind: string) =>
      this.all(
        'select score from film_take where reel = ? and slot = ? and kind = ?',
        take.reel,
        take.slot,
        kind,
      )[0]
    this.transaction(() => {
      if (!have('first')) put('first')
      const best = have('best')
      if (!best || take.score >= Number(best.score)) put('best')
    })
  }

  takes(): FilmTake[] {
    return this.all('select * from film_take order by reel, slot, kind').map((r) => ({
      reel: String(r.reel),
      slot: String(r.slot),
      kind: r.kind === 'first' ? 'first' : 'best',
      tempo: Number(r.tempo),
      score: Number(r.score),
      notes: JSON.parse(String(r.notes)),
      raw: r.raw === null ? undefined : JSON.parse(String(r.raw)),
      at: String(r.at),
    }))
  }

  createProject(input: FilmProjectInput, now = new Date()): FilmProject {
    const id = `f${now.getTime().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`
    const title = input.title.trim().slice(0, 80) || 'Untitled film'
    this.run(
      'insert into film_project (id, title, params, created_at) values (?, ?, ?, ?)',
      id,
      title,
      JSON.stringify(input.params),
      now.toISOString(),
    )
    return { id, title, params: input.params, createdAt: now.toISOString() }
  }

  projects(): FilmProject[] {
    return this.all('select * from film_project order by created_at').map((r) => ({
      id: String(r.id),
      title: String(r.title),
      params: JSON.parse(String(r.params)),
      createdAt: String(r.created_at),
    }))
  }

  /** Removes a film and every take kept for its reels. */
  deleteProject(id: string): void {
    this.transaction(() => {
      this.run('delete from film_take where reel like ?', `${id}:%`)
      this.run('delete from film_project where id = ?', id)
    })
  }

  // ---------------------------------------------------------------- Practice presets

  savePreset(name: string, drill: Record<string, unknown>, now = new Date()): string {
    const id = `p${now.getTime().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`
    this.run(
      'insert into practice_preset (id, name, data, created_at) values (?, ?, ?, ?)',
      id,
      name.trim().slice(0, 80) || 'My drill',
      JSON.stringify(drill),
      now.toISOString(),
    )
    return id
  }

  deletePreset(id: string): void {
    this.run('delete from practice_preset where id = ?', id)
  }

  private toSkill(r: Row): SkillProgress {
    return {
      attempts: Number(r.attempts),
      clean: Number(r.clean),
      cleanDays: JSON.parse(String(r.clean_days)) as string[],
      tempoClean: Number(r.tempo_clean),
      bestTempo: r.best_tempo === null || r.best_tempo === undefined ? null : Number(r.best_tempo),
      tier: (r.tier as SkillProgress['tier']) ?? null,
      card: r.card === null ? null : String(r.card),
      due: r.due === null ? null : String(r.due),
      firstReview: r.first_review === null ? null : String(r.first_review),
      lastReview: r.last_review === null ? null : String(r.last_review),
      lapses: Number(r.lapses),
      reviews: Number(r.reviews),
    }
  }

  // ---------------------------------------------------------------- Writing

  private bump(key: string, by: number): void {
    if (!by) return
    this.run(
      'insert into counter (key, value) values (?, ?) on conflict(key) do update set value = value + excluded.value',
      key,
      by,
    )
  }

  private writeSkill(id: string, s: SkillProgress): void {
    this.run(
      `insert into skill_state (id, attempts, clean, clean_days, tempo_clean, tier, card, due, first_review, last_review, lapses, reviews, best_tempo)
       values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       on conflict(id) do update set attempts = excluded.attempts, clean = excluded.clean, clean_days = excluded.clean_days,
         tempo_clean = excluded.tempo_clean, tier = excluded.tier, card = excluded.card, due = excluded.due,
         first_review = excluded.first_review, last_review = excluded.last_review, lapses = excluded.lapses,
         reviews = excluded.reviews, best_tempo = excluded.best_tempo`,
      id,
      s.attempts,
      s.clean,
      JSON.stringify(s.cleanDays),
      s.tempoClean,
      s.tier,
      s.card,
      s.due,
      s.firstReview,
      s.lastReview,
      s.lapses,
      s.reviews,
      s.bestTempo,
    )
  }

  /** Records a finished session and returns what it earned. */
  recordSession(record: SessionRecord, now = new Date()): Outcome {
    const before = this.snapshot()
    const iso = now.toISOString()

    const outcome = this.transaction(() => {
      // Skills: counts, clean days, tempo evidence, spaced-repetition schedule and tier.
      const tierUps: TierUp[] = []
      const skills = { ...before.skills }
      const exerciseTiersBefore: SkillProgress['tier'][][] = []
      for (const ex of record.exercises) {
        exerciseTiersBefore.push(ex.skills.map((id) => before.skills[id]?.tier ?? null))
        for (const id of ex.skills) {
          const prev: SkillProgress = skills[id] ?? {
            attempts: 0,
            clean: 0,
            cleanDays: [],
            tempoClean: 0,
            bestTempo: null,
            tier: null,
            card: null,
            due: null,
            firstReview: null,
            lastReview: null,
            lapses: 0,
            reviews: 0,
          }
          const onTime = ex.clean && ex.tempo && (ex.onTime ?? 0) >= 0.9
          const card: Card = prev.card ? (JSON.parse(prev.card) as Card) : createEmptyCard(now)
          if (prev.card) {
            card.due = new Date(card.due)
            if (card.last_review) card.last_review = new Date(card.last_review)
          }
          // Only a review that is due counts as spaced practice. Playing a skill again before it is due (several
          // exercises in one session, or a second session the same day) keeps its attempts and clean runs, but
          // does not push its schedule out or count as a review, unless the player got it wrong (that is a lapse).
          const dueNow = !prev.card || now.getTime() >= new Date(card.due).getTime()
          const counts = dueNow || ex.rating === 'again'
          const next = counts ? this.scheduler.next(card, now, RATING[ex.rating]).card : card
          const updated: SkillProgress = {
            attempts: prev.attempts + ex.attempts,
            clean: prev.clean + (ex.clean ? 1 : 0),
            cleanDays:
              ex.clean && !prev.cleanDays.includes(record.date)
                ? [...prev.cleanDays, record.date]
                : prev.cleanDays,
            tempoClean: prev.tempoClean + (onTime ? 1 : 0),
            bestTempo: onTime && ex.bpm ? Math.max(prev.bestTempo ?? 0, ex.bpm) : prev.bestTempo,
            tier: prev.tier,
            card: JSON.stringify(next),
            due: next.due.toISOString(),
            firstReview: prev.firstReview ?? iso,
            lastReview: counts ? iso : (prev.lastReview ?? iso),
            lapses: next.lapses,
            reviews: prev.reviews + (counts ? 1 : 0),
          }
          updated.tier = maxTier(prev.tier, earnedTier(updated))
          if (tierRank(updated.tier) > tierRank(prev.tier) && updated.tier) {
            tierUps.push({ skill: id, from: prev.tier, to: updated.tier })
          }
          skills[id] = updated
          this.writeSkill(id, updated)
        }
      }

      // Mission stars. "Prove it" completes a mission at two stars, or changes nothing.
      let starsBefore = 0
      let starsAfter = 0
      if (record.missionId) {
        const prev = before.missions[record.missionId]
        starsBefore = prev?.stars ?? 0
        const earned = record.proveIt ? (record.stars >= 2 ? 2 : 0) : record.stars
        starsAfter = Math.max(starsBefore, earned)
        this.run(
          `insert into mission_progress (id, stars, best_accuracy, attempts, last_played, tested_out) values (?, ?, ?, 1, ?, ?)
           on conflict(id) do update set stars = ?, best_accuracy = max(best_accuracy, excluded.best_accuracy),
             attempts = attempts + 1, last_played = excluded.last_played, tested_out = max(tested_out, excluded.tested_out)`,
          record.missionId,
          starsAfter,
          record.accuracy,
          iso,
          record.proveIt && earned > 0 ? 1 : 0,
          starsAfter,
        )
      }

      // A warm-up proves several missions at once. Like "Prove it", each is completed at two stars.
      for (const id of record.testOuts ?? []) {
        if (typeof id !== 'string' || id === record.missionId) continue
        this.run(
          `insert into mission_progress (id, stars, best_accuracy, attempts, last_played, tested_out) values (?, 2, ?, 1, ?, 1)
           on conflict(id) do update set stars = max(stars, 2), best_accuracy = max(best_accuracy, excluded.best_accuracy),
             attempts = attempts + 1, last_played = excluded.last_played, tested_out = 1`,
          id,
          record.accuracy,
          iso,
        )
      }

      // XP, the session log and every attempt.
      let xp = sessionXp({
        kind: record.kind,
        missionItems: record.missionItems,
        proveIt: record.proveIt,
        starsBefore,
        starsAfter,
        exercises: record.exercises.map((ex, i) => ({
          accuracy: ex.hits + ex.wrongNotes + ex.missed ? ex.hits / (ex.hits + ex.wrongNotes + ex.missed) : 0,
          skillTiersBefore: exerciseTiersBefore[i] ?? [],
        })),
      })
      if (record.taskId) {
        const task = this.all(
          'select data, done from daily_task where date = ? and id = ?',
          record.date,
          record.taskId,
        )[0]
        if (task && !task.done) {
          xp += (JSON.parse(String(task.data)) as DailyTask).xp
          this.run('update daily_task set done = 1 where date = ? and id = ?', record.date, record.taskId)
        }
      }
      this.run(
        'insert into session (kind, mission_id, stars, accuracy, prove_it, task_id, date, started_at, ended_at, xp) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        record.kind,
        record.missionId ?? null,
        record.stars,
        record.accuracy,
        record.proveIt ? 1 : 0,
        record.taskId ?? null,
        record.date,
        record.startedAt,
        record.endedAt,
        xp,
      )
      const sessionId = Number(this.all('select last_insert_rowid() as id')[0]?.id)
      for (const ex of record.exercises) {
        this.run(
          'insert into attempt (session_id, skills, hits, wrong, missed, clean, first_try, tempo, on_time, legato_breaks, rating, attempts) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          sessionId,
          JSON.stringify(ex.skills),
          ex.hits,
          ex.wrongNotes,
          ex.missed,
          ex.clean ? 1 : 0,
          ex.firstTryClean ? 1 : 0,
          ex.tempo ? 1 : 0,
          ex.onTime ?? null,
          ex.legatoBreaks,
          ex.rating,
          ex.attempts,
        )
      }
      if (xp > 0)
        this.run(
          'insert into xp_ledger (at, amount, reason) values (?, ?, ?)',
          iso,
          xp,
          record.missionId ?? record.kind,
        )

      // Day stats: practice time, notes and clean notes. Time is capped so a forgotten open session can't inflate it.
      const minutes = Math.min(
        90,
        Math.max(0, (Date.parse(record.endedAt) - Date.parse(record.startedAt)) / 60000),
      )
      const hits = record.exercises.reduce((a, e) => a + e.hits, 0)
      const notes = record.exercises.reduce((a, e) => a + e.hits + e.wrongNotes + e.missed, 0)
      const cleanNotes = record.exercises.filter((e) => e.clean).reduce((a, e) => a + e.hits, 0)
      this.run(
        `insert into day_stats (date, minutes, new_minutes, hits, notes, sessions, clean_notes) values (?, ?, ?, ?, ?, 1, ?)
         on conflict(date) do update set minutes = minutes + excluded.minutes, new_minutes = new_minutes + excluded.new_minutes,
           hits = hits + excluded.hits, notes = notes + excluded.notes, sessions = sessions + 1, clean_notes = clean_notes + excluded.clean_notes`,
        record.date,
        minutes,
        NEW_MATERIAL.has(record.kind) ? minutes : 0,
        hits,
        notes,
        cleanNotes,
      )
      this.bump('sessions', 1)
      this.bump('cleanNotes', cleanNotes)
      this.bump('notes', notes)
      if (record.kind === 'review') this.bump('reviewSessions', 1)

      // My music: the best accuracy for the section and pass that was played.
      if (record.piece) {
        const row = this.all('select best from piece where id = ?', record.piece.id)[0]
        if (row) {
          const best = JSON.parse(String(row.best)) as Record<string, number>
          best[record.piece.unit] = Math.max(best[record.piece.unit] ?? 0, record.accuracy)
          this.run(
            'update piece set best = ?, played_at = ? where id = ?',
            JSON.stringify(best),
            iso,
            record.piece.id,
          )
        }
      }

      // Achievements, judged on the progress as it now stands.
      const after = this.snapshot(record.date)
      const earned = newlyEarned({ snapshot: after, goalMinutes: record.goalMinutes, today: record.date })
      for (const id of earned) this.run('insert into achievement (id, at) values (?, ?)', id, iso)
      return { xpGained: xp, tierUps, achievements: earned }
    })

    return { ...outcome, xpBefore: before.xp, snapshot: this.snapshot(record.date) }
  }

  // ---------------------------------------------------------------- Theory

  /**
   * Records a chapter finished (`read`) or its check questions passed. A passed chapter never goes back to read.
   * Crash Course chapters also open the missions that need them. XP is given once per chapter and state.
   */
  recordTheory(
    id: string,
    state: 'read' | 'passed',
    score: number | null,
    today: string,
    goalMinutes: number,
    now = new Date(),
  ): TheoryOutcome {
    const before = this.snapshot(today)
    const iso = now.toISOString()
    const result = this.transaction(() => {
      const existing = before.theory[id]
      const upgrade = !existing || (existing.state === 'read' && state === 'passed')
      let xp = 0
      if (upgrade) {
        this.run(
          `insert into theory_progress (id, state, score, at) values (?, ?, ?, ?)
           on conflict(id) do update set state = excluded.state, score = excluded.score, at = excluded.at`,
          id,
          state,
          score,
          iso,
        )
        const crash = /^cc\.(\d+)$/.exec(id)
        if (crash) this.markChapterKnown(Number(crash[1]), now)
        xp = crash ? (state === 'passed' ? 60 : 30) : 20
        if (existing) xp = state === 'passed' && crash ? 30 : 0
        if (xp)
          this.run(
            'insert into xp_ledger (at, amount, reason) values (?, ?, ?)',
            iso,
            xp,
            `theory:${id}:${state}`,
          )
      } else if (existing && score !== null && score > (existing.score ?? 0)) {
        this.run('update theory_progress set score = ? where id = ?', score, id)
      }
      const after = this.snapshot(today)
      const earned = newlyEarned({ snapshot: after, goalMinutes, today })
      for (const a of earned) this.run('insert into achievement (id, at) values (?, ?)', a, iso)
      return { xpGained: xp, achievements: earned }
    })
    return { ...result, xpBefore: before.xp, snapshot: this.snapshot(today) }
  }

  /** Stores a placement test: every Crash Course chapter it proved is marked passed. */
  recordPlacement(passed: number[], today: string, goalMinutes: number, now = new Date()): TheoryOutcome {
    const before = this.snapshot(today)
    const iso = now.toISOString()
    const earned = this.transaction(() => {
      this.run('insert into placement (date, passed) values (?, ?)', today, JSON.stringify(passed))
      for (const n of passed) {
        this.run(
          `insert into theory_progress (id, state, score, at) values (?, 'passed', null, ?)
           on conflict(id) do update set state = 'passed', at = excluded.at`,
          `cc.${n}`,
          iso,
        )
        this.markChapterKnown(n, now)
      }
      const after = this.snapshot(today)
      const list = newlyEarned({ snapshot: after, goalMinutes, today })
      for (const a of list) this.run('insert into achievement (id, at) values (?, ?)', a, iso)
      return list
    })
    return { xpGained: 0, xpBefore: before.xp, achievements: earned, snapshot: this.snapshot(today) }
  }

  markChapterKnown(n: number, now = new Date()): void {
    this.run('insert or ignore into chapter (n, at) values (?, ?)', n, now.toISOString())
  }

  /** Stores today's daily tasks if none exist yet; returns what is stored. */
  setDailyTasks(date: string, tasks: DailyTask[]): void {
    const existing = this.all('select count(*) as n from daily_task where date = ?', date)[0]
    if (Number(existing?.n ?? 0) > 0) return
    this.transaction(() => {
      for (const t of tasks)
        this.run(
          'insert into daily_task (date, id, data, done) values (?, ?, ?, 0)',
          date,
          t.id,
          JSON.stringify(t),
        )
    })
  }

  // ---------------------------------------------------------------- Import, backup, reset

  isEmpty(): boolean {
    const n = this.all(
      'select (select count(*) from mission_progress) + (select count(*) from skill_state) + (select count(*) from chapter) as n',
    )[0]
    return Number(n?.n ?? 0) === 0
  }

  /** One-time import of progress kept in local storage before build step 6. */
  importLegacy(legacy: {
    missions?: Record<
      string,
      { stars: number; bestAccuracy: number; attempts: number; lastPlayed: string; testedOut?: boolean }
    >
    skills?: Record<string, { attempts: number; clean: number; cleanDays: string[]; lastPlayed: string }>
    chapters?: number[]
  }): void {
    if (!this.isEmpty()) return
    this.transaction(() => {
      for (const [id, m] of Object.entries(legacy.missions ?? {})) {
        this.run(
          'insert into mission_progress (id, stars, best_accuracy, attempts, last_played, tested_out) values (?, ?, ?, ?, ?, ?)',
          id,
          m.stars,
          m.bestAccuracy,
          m.attempts,
          m.lastPlayed,
          m.testedOut ? 1 : 0,
        )
      }
      for (const [id, s] of Object.entries(legacy.skills ?? {})) {
        const skill: SkillProgress = {
          attempts: s.attempts,
          clean: s.clean,
          cleanDays: s.cleanDays,
          tempoClean: 0,
          bestTempo: null,
          tier: null,
          card: null,
          due: null,
          firstReview: null,
          lastReview: s.lastPlayed,
          lapses: 0,
          reviews: 0,
        }
        skill.tier = earnedTier(skill)
        this.writeSkill(id, skill)
      }
      for (const n of legacy.chapters ?? [])
        this.run('insert or ignore into chapter (n, at) values (?, ?)', n, new Date().toISOString())
    })
  }

  private static TABLES = [
    'mission_progress',
    'skill_state',
    'session',
    'attempt',
    'day_stats',
    'chapter',
    'achievement',
    'counter',
    'xp_ledger',
    'daily_task',
    'theory_progress',
    'placement',
    'practice_preset',
    'codex_unlock',
    'piece',
    'film_take',
    'film_project',
  ]

  /**
   * Reset clears progress but keeps saved drills and the player's own music, which are their own material rather
   * than progress. How well each piece has been played is progress, so that is cleared.
   */
  private static PROGRESS_TABLES = ProgressStore.TABLES.filter(
    (t) => t !== 'practice_preset' && t !== 'piece' && t !== 'film_project',
  )

  /** The player's settings (name, keyboard measurement, instrument, Studio purchases...) as the interface keeps them. */
  settingsJson(): string | null {
    const row = this.all("select value from meta where key = 'settings'")[0]
    return row ? String(row.value) : null
  }

  saveSettings(json: string): void {
    this.run("insert or replace into meta (key, value) values ('settings', ?)", json)
  }

  /** Everything, as plain JSON, for a backup file: progress, films and the settings that go with them. */
  exportAll(): {
    app: 'keyline'
    version: 1
    exportedAt: string
    tables: Record<string, Row[]>
    settings?: string
  } {
    const tables: Record<string, Row[]> = {}
    for (const t of ProgressStore.TABLES) tables[t] = this.all(`select * from ${t}`)
    const settings = this.settingsJson()
    return {
      app: 'keyline',
      version: 1,
      exportedAt: new Date().toISOString(),
      tables,
      ...(settings ? { settings } : {}),
    }
  }

  /** Replaces all progress with a backup. Throws, changing nothing, if the file isn't a Keyline backup. */
  importAll(data: unknown): void {
    const backup = data as {
      app?: string
      version?: number
      tables?: Record<string, Row[]>
      settings?: unknown
    }
    if (backup?.app !== 'keyline' || backup.version !== 1 || typeof backup.tables !== 'object') {
      throw new Error('This file isn’t a Keyline progress backup.')
    }
    const settings =
      typeof backup.settings === 'string' && backup.settings.length < 200_000 ? backup.settings : undefined
    if (settings) JSON.parse(settings)
    this.transaction(() => {
      if (settings) this.saveSettings(settings)
      // Children before parents, so foreign keys hold.
      for (const t of [...ProgressStore.TABLES].reverse()) this.run(`delete from ${t}`)
      for (const t of ProgressStore.TABLES) {
        for (const row of backup.tables?.[t] ?? []) {
          const cols = Object.keys(row)
          if (!cols.every((c) => /^[a-z_]+$/.test(c))) throw new Error('The backup has an unexpected column.')
          this.run(
            `insert into ${t} (${cols.join(', ')}) values (${cols.map(() => '?').join(', ')})`,
            ...cols.map((c) => row[c] ?? null),
          )
        }
      }
    })
  }

  reset(): void {
    this.transaction(() => {
      for (const t of [...ProgressStore.PROGRESS_TABLES].reverse()) this.run(`delete from ${t}`)
      this.run(`update piece set best = '{}', played_at = null`)
    })
  }
}

export { addDays, EMPTY_SNAPSHOT }
