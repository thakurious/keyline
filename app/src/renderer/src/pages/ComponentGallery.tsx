import { AnimatePresence } from 'motion/react'
import { type ReactNode, useState } from 'react'
import { CueCard } from '@/components/game/CueCard'
import { CueCinematic } from '@/components/game/CueCinematic'
import { LessonNode } from '@/components/game/LessonNode'
import { MasteryHeatmap } from '@/components/game/MasteryHeatmap'
import { AchievementCard, LevelBar, MasteryBadge, StarRating, Streak } from '@/components/game/rewards'
import { ChordReadout } from '@/components/music/ChordReadout'
import { Judgement } from '@/components/music/Judgement'
import { Keyboard } from '@/components/music/Keyboard'
import { type LaneNote, NoteLane } from '@/components/music/NoteLane'
import { DeviceChip } from '@/components/shell/DeviceChip'
import { Callout } from '@/components/theory/Callout'
import {
  ChapterOutline,
  ChapterPager,
  ChapterRow,
  KeyboardFigure,
  QuizCard,
} from '@/components/theory/reading'
import { TheoryTerm } from '@/components/theory/TheoryTerm'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ICON_NAMES, Icon } from '@/components/ui/Icon'
import { SegmentedControl, Select, Slider, Switch, TextField } from '@/components/ui/inputs'
import { Panel } from '@/components/ui/Panel'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { StatTile } from '@/components/ui/StatTile'
import { type Celebration, useCelebrations } from '@/stores/celebrations'
import { PageHeader } from './PageHeader'

const DEMO_CELEBRATIONS: Celebration[] = [
  { kind: 'xp', icon: 'sparkle', title: '+45 XP', detail: 'Clean, careful work.' },
  { kind: 'star', icon: 'star', title: 'Three stars', detail: 'Every note, in time.' },
  { kind: 'tier', icon: 'trophy', title: 'Silver: C major scale', detail: 'Three clean days.' },
  { kind: 'level', icon: 'chart', title: 'Level 6', detail: 'Keep going.' },
  { kind: 'achievement', icon: 'trophy', title: 'Steady hands', detail: 'Ten clean takes in a row.' },
  { kind: 'instrument', icon: 'piano', title: 'New instrument: Oboe', detail: 'Find it in the Orchestra.' },
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-line pt-6">
      <h2 className="m-0 font-display text-display-sm font-medium">{title}</h2>
      {children}
    </section>
  )
}

const LANE: LaneNote[] = [
  { midi: 48, start: 0, dur: 2, role: 'root', state: 'ghost', label: 'C' },
  { midi: 53, start: 2, dur: 2, role: 'root', state: 'ghost', label: 'F' },
  { midi: 60, start: 0, dur: 2, role: 'root', state: 'hit', label: 'R' },
  { midi: 64, start: 0, dur: 2, role: 'third', state: 'hit', label: '3' },
  { midi: 67, start: 0, dur: 2, role: 'fifth', state: 'missed', label: '5' },
  { midi: 60, start: 2, dur: 2, role: 'fifth', label: '5' },
  { midi: 65, start: 2, dur: 2, role: 'root', label: 'R' },
  { midi: 69, start: 2, dur: 2, role: 'third', label: '3' },
  { midi: 71, start: 4, dur: 1, role: 'melody', label: 'B' },
  { midi: 72, start: 5, dur: 1, role: 'melody', label: 'C' },
]

/** Developer page: every design-system component in one place, to check them against the design. */
export function ComponentGallery() {
  const [cinema, setCinema] = useState(false)
  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-10 pt-2 pb-16">
      <PageHeader
        title="Components"
        intro="Every Keyline component, rendered with the real code. Compare these against the design system artifact."
      />

      <Section title="Type">
        <div className="flex flex-col gap-3">
          {[56, 40, 32, 26, 22, 18].map((px) => (
            <div key={px} className="flex items-baseline gap-4">
              <span className="w-12 font-mono text-[12px] text-ink-faint">{px}px</span>
              <span className="font-display font-medium text-ink" style={{ fontSize: px, lineHeight: 1.15 }}>
                Measure your keyboard
              </span>
              <span
                className="font-display font-medium text-ink-muted italic"
                style={{ fontSize: px, lineHeight: 1.15 }}
              >
                The Dorian lift
              </span>
            </div>
          ))}
          <p className="m-0 text-body-sm text-ink-muted">
            Display text is Bodoni Moda with its optical size fixed (see the root rule in app.css). It is not
            used under 20 px; smaller display text uses Hanken Grotesk.
          </p>
        </div>
      </Section>

      <Section title="Actions and status">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" icon="play">
            Start lesson
          </Button>
          <Button icon="loop">Loop section</Button>
          <Button variant="ghost" icon="sliders">
            Settings
          </Button>
          <Button variant="danger">Reset progress</Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
          <Button size="sm" icon="metronome" label="Metronome" />
          <Button variant="primary" size="lg" icon="play">
            Score this cue
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge>Wait mode</Badge>
          <Badge tone="brass" icon="sparkle">
            Cue
          </Badge>
          <Badge tone="sky" icon="restart">
            Review
          </Badge>
          <Badge tone="success" icon="check">
            Clean pass
          </Badge>
          <Badge tone="warning" icon="piano">
            Needs 49+ keys
          </Badge>
          <Badge tone="danger">Disconnected</Badge>
          <DeviceChip name="Akai MPK Mini 4" keys={25} octave={1} />
          <DeviceChip connected={false} />
        </div>
        <div className="flex flex-wrap gap-4 text-ink-muted">
          {ICON_NAMES.map((n) => (
            <div key={n} className="flex w-16 flex-col items-center gap-1.5" title={n}>
              <Icon name={n} size={22} />
              <span className="font-mono text-[10px] text-ink-faint">{n}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Inputs">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-6">
          <SegmentedControl
            label="Play mode"
            options={[
              { value: 'wait', label: 'Wait' },
              { value: 'tempo', label: 'Tempo' },
              { value: 'free', label: 'Free play' },
            ]}
          />
          <Switch label="Show finger numbers" defaultChecked />
          <Slider label="Tempo" min={40} max={140} defaultValue={72} format={(v) => `${v} BPM`} />
          <Select
            label="Key"
            defaultValue="d-minor"
            options={[
              { value: 'c-major', label: 'C major' },
              { value: 'd-minor', label: 'D minor' },
              { value: 'eb-major', label: 'E♭ major' },
            ]}
          />
          <TextField label="What should we call you?" placeholder="Your name" />
        </div>
      </Section>

      <AnimatePresence>
        {cinema && <CueCinematic title="Main Titles" onDone={() => setCinema(false)} />}
      </AnimatePresence>
      <Section title="Celebrations">
        <p className="m-0 text-body-sm text-ink-muted">
          Each button pushes a reward into the queue, in the order the player would earn it. Click a card or
          press Escape to move on.
        </p>
        <div className="flex flex-wrap gap-3">
          {DEMO_CELEBRATIONS.map((c) => (
            <Button key={c.kind} size="sm" onClick={() => useCelebrations.getState().push(c)}>
              {c.kind}
            </Button>
          ))}
          <Button size="sm" onClick={() => setCinema(true)}>
            cue cinematic
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => useCelebrations.getState().push(...DEMO_CELEBRATIONS)}
          >
            All of them
          </Button>
        </div>
      </Section>

      <Section title="Progress and rewards">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          <StatTile
            label="Accuracy · 7 days"
            value="96.4"
            unit="%"
            delta="+2.1"
            trend={[88, 90, 89, 92, 94, 95, 96.4]}
          />
          <StatTile
            label="Practice time"
            value="4h 12"
            unit="m"
            delta="-12m"
            trend={[50, 45, 52, 40, 35, 30, 28]}
          />
          <div className="flex items-center gap-6">
            <ProgressRing value={18} max={30} valueText="18m" label="Daily goal" />
            <ProgressRing value={30} max={30} valueText="30m" label="Done" size={96} stroke={6} />
          </div>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-6">
          <Panel eyebrow="Rank">
            <LevelBar level={14} rank="Arranger" nextRank="Orchestrator" xp={2340} next={3000} />
          </Panel>
          <Panel eyebrow="Streak">
            <Streak days={23} best={41} week={['done', 'done', 'frozen', 'done', 'done', 'today', null]} />
          </Panel>
          <Panel eyebrow="Progress bars">
            <ProgressBar value={62} label="Track 3" showValue />
            <ProgressBar value={18} max={30} tone="sky" label="Today" showValue valueText="18 / 30 min" />
          </Panel>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <StarRating stars={0} />
          <StarRating stars={2} />
          <StarRating stars={3} size={22} />
          {(['none', 'bronze', 'silver', 'gold', 'platinum'] as const).map((t) => (
            <MasteryBadge key={t} tier={t} />
          ))}
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
          <AchievementCard
            tier="gold"
            unlocked
            icon="layers"
            title="Divisi"
            description="Record a four-voice string chord in four clean passes."
            date="Oct 28"
          />
          <AchievementCard
            tier="silver"
            icon="ear"
            title="Ears First"
            description="Find 100 melodies by ear without a wrong note."
            progress={[64, 100]}
          />
        </div>
        <MasteryHeatmap
          rows={['C', 'G', 'D', 'A']}
          cols={['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']}
          values={[
            [1, 1, 0.9, 1, 1, 0.9, 0.6],
            [1, 0.9, 0.8, 0.9, 1, 0.8, 0.4],
            [0.9, 0.8, 0.6, 0.8, 0.9, 0.7, 0.3],
            [0.5, 0.3, 0, 0.4, 0.5, 0.2, 0],
          ]}
        />
      </Section>

      <Section title="Course">
        <div className="flex max-w-[640px] flex-col gap-3">
          <LessonNode
            number="C.9"
            kind="reading"
            title="Diatonic chords and Roman numerals"
            state="complete"
            stars={3}
            minutes={8}
          />
          <LessonNode
            number="3.1"
            title="The triads of a major key"
            state="mastered"
            stars={3}
            minutes={12}
          />
          <LessonNode
            number="3.3"
            title="First inversion: smoother moves"
            state="current"
            minutes={14}
            detail="Wait mode"
          />
          <LessonNode
            number="3.4"
            title="Second inversion and the pedal bass"
            state="locked"
            minutes={16}
            requires="3.3"
          />
          <LessonNode
            number="3.C"
            kind="cue"
            title="The Long Road Home"
            state="locked"
            minutes={20}
            requires="3.5"
          />
          <LessonNode number="T2.1" title="Left-hand root, right-hand triad" state="hardware" requires={49} />
        </div>
        <div className="max-w-[560px]">
          <CueCard
            eyebrow="Unit 1 Cue · Boss challenge"
            title="The Long Road Home"
            scene="Dusk. The hero sees the village again. Strings carry I – vi – IV – V in D major, then the melody arrives."
            tags={['D major', '72 BPM', '4 passes']}
            reward="+450 XP · Celesta unlocked"
            onStart={() => {}}
            passes={[
              { name: 'Bass pass', instrument: 'Celli and basses · roots', status: 'done', stars: 3 },
              { name: 'Harmony pass', instrument: 'Violas · inversions', status: 'done', stars: 2 },
              { name: 'Melody pass', instrument: 'Violins I', status: 'current' },
              { name: 'Counter-line', instrument: 'French horn' },
            ]}
          />
        </div>
      </Section>

      <Section title="Playing">
        <div className="relative overflow-hidden rounded-md border border-line">
          <NoteLane notes={LANE} at={0.5} height={300} pxPerBeat={46} />
          <Keyboard
            labels="active"
            keys={{
              60: { status: 'correct' },
              64: { status: 'correct' },
              67: { status: 'target', role: 'fifth', finger: 5 },
              66: { status: 'wrong' },
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between gap-4 bg-[linear-gradient(to_bottom,var(--color-stage-0)_30%,transparent)] px-6 py-5">
            <ChordReadout
              name="C"
              numeral="I"
              keyName="C major"
              notes={[
                { degree: 'R', name: 'C', role: 'root' },
                { degree: '3', name: 'E', role: 'third' },
                { degree: '5', name: 'G', role: 'fifth' },
              ]}
              mood="Home. Nothing missing."
            />
            <Judgement grade="good" detail="+14 ms · vel 84" />
          </div>
        </div>
        <div className="flex flex-wrap gap-8">
          {(['perfect', 'good', 'late', 'soft', 'wrong'] as const).map((g) => (
            <Judgement key={g} grade={g} detail={g === 'wrong' ? 'F♯ for F' : '+22 ms'} />
          ))}
        </div>
      </Section>

      <Section title="Theory">
        <div className="flex flex-wrap gap-10">
          <div className="flex max-w-[680px] flex-1 flex-col gap-4">
            <Callout kind="prereq">
              You will get more out of this chapter if you have already read Chords and Inversions.
            </Callout>
            <Callout kind="summary">
              By the end of this chapter you will be able to look at a chord and say what job it is doing in
              the key, not just what its letter name is.
            </Callout>
            <Callout kind="keys">
              Put your thumb on C, your middle finger on E and your little finger on G. Now slide just the
              middle finger down to E♭, then back up again, and listen each time.
            </Callout>
            <Callout kind="warning" title="A mix-up almost everyone makes">
              C7 and Cmaj7 look nearly the same on paper, but they sound very different.
            </Callout>
            <p className="m-0 pb-48 text-prose">
              Play{' '}
              <TheoryTerm
                term="Dm7"
                reads="D minor seven"
                defaultOpen
                definition="A D minor chord (D, F and A) with a C added on top. In C major it is built on the second note of the scale, which is why it is called the ii chord."
                keys={{
                  62: { role: 'root', label: 'R' },
                  65: { role: 'third', label: 'b3' },
                  69: { role: 'fifth', label: '5' },
                  72: { role: 'seventh', label: 'b7' },
                }}
                chapter="Chapter 10 · Seventh chords"
              />{' '}
              in C major.
            </p>
            <KeyboardFigure
              title="The six chord in C major"
              numeral="vi · A minor"
              listening
              keys={{
                57: { role: 'root', label: 'R' },
                60: { role: 'third', label: 'b3' },
                64: { role: 'fifth', label: '5' },
              }}
              caption="A, C and E, all white keys, built on the sixth note of the scale."
            />
            <QuizCard
              count="1 / 5"
              question="In D major, which chord is IV?"
              options={['G', 'Gm', 'A', 'Em']}
              answer={0}
              explanation="The fourth note of the D major scale is G, and IV is written with a capital numeral, so the chord is major."
            />
            <QuizCard
              eyebrow="Play it"
              count="2 / 5"
              mode="play"
              question="Play vi in G major."
              playPrompt="Listening for E, G and B"
            />
            <ChapterRow
              number="9"
              title="Diatonic chords and Roman numerals"
              summary="How musicians name a chord by the job it does."
              minutes={8}
              quiz={5}
              state="reading"
              progress={40}
            />
            <ChapterPager prev="Reading chord symbols" next="Seventh chords and inversions" />
          </div>
          <ChapterOutline
            current={1}
            progress={45}
            sections={[
              { id: 'a', label: 'Seven chords from seven notes', done: true },
              { id: 'b', label: 'Why we use Roman numerals' },
              { id: 'c', label: 'Hearing what each chord does' },
            ]}
          />
        </div>
      </Section>
    </div>
  )
}
