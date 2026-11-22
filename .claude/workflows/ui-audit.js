export const meta = {
  name: 'ui-audit',
  description: 'Audit every Keyline screen against the keyline-ui benchmark and write a ranked redesign plan',
  whenToUse:
    'Before a redesign pass, or after a large UI change, to measure the whole app against the keyline-ui skill. Read-only for app code; adds the screenshot script and the mechanical UI check.',
  phases: [
    { title: 'Capture', detail: 'screenshot every screen; build the mechanical UI check' },
    { title: 'Audit', detail: 'one auditor per screen group, one for the shared system' },
    { title: 'Synthesis', detail: 'dedupe, challenge and rank findings into docs/12-ui-audit.md' },
  ],
}

const OUT = (args && args.out) || 'app/e2e/out/ui'

const BENCHMARK = `The benchmark is the keyline-ui skill: read .claude/skills/keyline-ui/SKILL.md and every file in its references/ folder before anything else, and judge only against it. Respect its order of authority (Keyline's design system and docs/06-writing-style.md beat outside guidance) and references/decisions.md (open items are frozen: report evidence and a recommendation for them, never treat them as plain defects).`

const GROUPS = [
  {
    id: 'home-course',
    label: 'Today, Course, missions, Review',
    routes: ['/', '/course', '/course?tab=keys', '/mission/1.3', '/mission/1.C', '/mission/2.4', '/review'],
    code: 'pages/Today.tsx, pages/Course.tsx, pages/MissionBrief.tsx, pages/Review.tsx, components/course/*, components/game/NextUp.tsx, components/game/CueCard.tsx, components/game/LessonNode.tsx',
  },
  {
    id: 'play',
    label: 'Play view, results, Practice, first run',
    routes: ['/play', '/play/results', '/practice', '/setup/calibrate', '/welcome'],
    code: 'pages/play/*, pages/Practice.tsx, pages/Calibrate.tsx, pages/Welcome.tsx, components/setup/*, components/music/*, components/game/StageFx.tsx, components/game/CueCinematic.tsx',
  },
  {
    id: 'theory',
    label: 'Theory, chapters, glossary, placement, Map of ideas',
    routes: [
      '/theory',
      '/theory/cc.1',
      '/theory/cc.9',
      '/theory/dt.v1-02.11.05',
      '/theory/glossary',
      '/theory/placement',
      '/theory/deep/I',
      '/theory/graph',
    ],
    code: 'pages/theory/*, components/theory/*, components/canvas/*',
  },
  {
    id: 'library',
    label: 'Mood Codex, Orchestra, Your Film, Engine lab, My music',
    routes: ['/codex', '/orchestra', '/film', '/lab', '/music'],
    code: 'pages/Codex.tsx, pages/Orchestra.tsx, pages/Film.tsx, pages/Lab.tsx, pages/MyMusic.tsx, components/film/*, components/game/StudioPanel.tsx',
  },
  {
    id: 'you',
    label: 'Progress, Skill Tree, Achievements, Wardrobe, Settings',
    routes: ['/progress', '/skills', '/achievements', '/wardrobe', '/settings'],
    code: 'pages/Progress.tsx, pages/SkillTree.tsx, pages/Achievements.tsx, pages/Wardrobe.tsx, pages/Settings.tsx, components/skills/*, components/wardrobe/*, components/settings/*, components/game/MasteryHeatmap.tsx, components/game/rewards.tsx',
  },
]

const FINDINGS = {
  type: 'object',
  properties: {
    group: { type: 'string' },
    works: { type: 'array', items: { type: 'string' }, description: 'What is good and must survive a redesign' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          severity: { type: 'string', enum: ['P1', 'P2', 'P3'] },
          kind: {
            type: 'string',
            enum: ['a11y', 'mechanics', 'tell', 'hierarchy', 'states', 'copy', 'motion', 'consistency', 'perf'],
          },
          scope: { type: 'string', enum: ['system', 'local'], description: 'system = tokens, app.css or a shared component' },
          where: { type: 'string', description: 'file:line, and the screenshot file it shows in' },
          evidence: { type: 'string', description: 'What exactly is wrong and which benchmark rule it breaks' },
          fix: { type: 'string' },
          openDecision: { type: 'number', description: 'Number of the open item in decisions.md this touches, if any' },
        },
        required: ['title', 'severity', 'kind', 'scope', 'where', 'evidence', 'fix'],
      },
    },
    decisionNotes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          item: { type: 'number' },
          recommendation: { type: 'string' },
          evidence: { type: 'string' },
        },
        required: ['item', 'recommendation', 'evidence'],
      },
    },
  },
  required: ['group', 'works', 'findings', 'decisionNotes'],
}

// ---------------------------------------------------------------- Capture
phase('Capture')
const [capture, gate] = await parallel([
  () =>
    agent(
      `Write app/e2e/shots.mjs and use it to screenshot every Keyline screen, for a UI audit.

Model it on app/e2e/sweep.mjs (same Playwright loading through KEYLINE_PLAYWRIGHT, same throw-away --user-data-dir, same way of seeding progress through window.keyline). It must:
- take two profiles: "fresh" (onboarded but no progress, so empty states show) and "progressed" (seeded like sweep.mjs, a few Acts in, a film, due reviews);
- visit every route below at 1440x900 and 1100x720, waiting for the page to settle, and save a full-page PNG to <out>/<profile>-<width>/<route-slug>.png;
- also capture the play view mid-exercise (start a session through the session store as Today does, then send or simulate a few notes so the lane has hits and a wrong note) and the results screen after it, in both profiles at 1440x900;
- also capture open states that matter: a dialog (New film), the Next Up panel open, a chord TheoryTerm popover;
- write <out>/manifest.json listing every file with route, profile, size and state;
- take the output folder from argv[2] (default app/e2e/out/ui/before).

Routes by group: ${JSON.stringify(GROUPS.map((g) => ({ group: g.id, routes: g.routes })))}

Then run: cd app && pnpm build && node e2e/shots.mjs ${OUT}/before . Fix the script until every route produces a non-blank image (open a few PNGs with the Read tool to confirm). Do not change any app code. Add one line about shots.mjs to app/e2e/README.md.

Return the manifest path and, per group, the list of screenshot files.`,
      { label: 'capture:screenshots', phase: 'Capture' },
    ),
  () =>
    agent(
      `${BENCHMARK}

Build the mechanical half of that benchmark as a script: app/scripts/ui-check.mjs, run by a new "ui:check" script in app/package.json (node scripts/ui-check.mjs). It scans app/src/renderer/src (.tsx and .css, excluding tests and the dev-only ComponentGallery and EngineLab pages) and reports, as file:line lines grouped by rule, every case of:
- transition-all or transition: all;
- outline-none / outline: none without a focus-visible replacement on the same element;
- onClick on a div or span;
- icon-only buttons without aria-label (best effort);
- raw hex colours outside the token files;
- arbitrary pixel classes such as text-[13px], p-[18px], rounded-[10px], z-[..];
- "..." in visible strings instead of …; straight quotes in visible copy; # or b used as sharp or flat in copy;
- " →" appended to button or link text; exclamation marks in visible strings;
- Title Case in headings and button labels (best effort, allow proper nouns);
- counts only (not failures) of the open patterns in references/decisions.md: eyebrow labels, uppercase, middle-dot strings, font-mono.
It prints a summary table, writes JSON to argv[2] if given, and exits non-zero only when a "Fix" rule has more findings than the baseline stored in app/scripts/ui-baseline.json (create it from the current counts), so the check can run in CI now and the baseline only ever goes down.
Add a short test for the rule matchers next to it (vitest, like the other tests), run pnpm ui:check, pnpm lint and pnpm test, and fix anything you broke. Do not change app code.

Return the counts per rule.`,
      { label: 'capture:ui-check', phase: 'Capture' },
    ),
])
if (!capture) log('Screenshot capture failed: auditors will work from the code alone.')

// ---------------------------------------------------------------- Audit
phase('Audit')
const groupAudits = GROUPS.map(
  (g) => () =>
    agent(
      `${BENCHMARK}

Audit this group of Keyline screens: ${g.label}.
Routes: ${g.routes.join(', ')}. Code (under app/src/renderer/src): ${g.code}, plus the shared components they use.
Screenshots: ${OUT}/before (see manifest.json there; fresh and progressed profiles, 1440 and 1100 wide). Open every screenshot of your routes with the Read tool and look at them properly, as a design lead would. Then read the code.

For each screen:
1. Name its one job (the question it answers for the player) and say whether the layout makes that obvious in two seconds.
2. List what works and must survive.
3. List findings with evidence: hierarchy and focus of attention, the number of competing actions, tells from references/tells.md marked Fix, mechanics from references/mechanics.md, missing or weak states (empty, loading, error, first run), copy against docs/06-writing-style.md, motion, consistency with the other screens in your group.
Mark scope "system" when the cause is a token, app.css or a shared component (and name it), "local" otherwise. For the open items in decisions.md, add a decisionNote with your recommendation and the evidence from your screens instead of a finding.

Severity: P1 hurts a player (can't find the next step, unreadable, inaccessible, broken state); P2 is clear friction or a strong tell; P3 is polish. Be concrete and sceptical: no finding without evidence, no "could feel more premium". Do not change any files.`,
      { label: `audit:${g.id}`, phase: 'Audit', schema: FINDINGS },
    ),
)
const systemAudit = () =>
  agent(
    `${BENCHMARK}

Audit Keyline's shared design layer, across the whole app rather than one screen: design-system/project/tokens.css and README.md, app/src/renderer/src/styles/app.css, components/ui/*, components/shell/* (sidebar, header, device chip, notices), components/game/CelebrationLayer.tsx and reveal.tsx, and how pages use them. Use the screenshots in ${OUT}/before to see the system in use (open a sample from every group) and the ui-check counts if app/scripts/ui-check.mjs exists (run pnpm ui:check from app/).

Look for: token gaps that force arbitrary values (and propose the missing scale steps); components with boolean-prop sprawl or near-duplicates; inconsistent radii, spacing, surface steps, focus rings, button hierarchy and press states across screens; type scale and weight use; how often Bodoni appears per screen; glow and shadow use against the system's own rules; motion durations and reduced-motion handling; the sidebar and shell as the frame of every screen.

For every open item in references/decisions.md, give a decisionNote: a recommendation with app-wide evidence (counts and screenshot examples of where the pattern helps and where it is decoration). Findings here are mostly scope "system". Do not change any files.`,
    { label: 'audit:system', phase: 'Audit', schema: { ...FINDINGS } },
  )

const audits = (await parallel([...groupAudits, systemAudit])).filter(Boolean)
const total = audits.reduce((n, a) => n + a.findings.length, 0)
log(`${audits.length} audits returned ${total} findings.`)

// ---------------------------------------------------------------- Synthesis
phase('Synthesis')
const report = await agent(
  `${BENCHMARK}

You are the design lead turning ${audits.length} audits of the Keyline app into one redesign plan. The raw audits (JSON):
${JSON.stringify(audits)}

1. Merge duplicates (the same cause reported on several screens becomes one system finding listing the screens).
2. Challenge every finding: open its file and line, and its screenshot under ${OUT}/before. Drop any that are taste without evidence, contradict Keyline's own design decisions, or are already fine. Say how many you dropped and why, briefly.
3. For each open item in references/decisions.md, write a recommendation with the evidence for and against, so the product owner can decide in a minute.
4. Write docs/12-ui-audit.md in the voice of the other docs (plain, British spelling, no marketing words): status and date line "2026-11-19"; what works and must survive; the decisions needed (numbered, each with a recommended answer); system fixes (tokens, app.css, shared components) in the order of references/redesign.md; then fixes per screen group, each with severity, where, evidence and fix; then what the redesign workflow will and will not change. Link screenshots by path.
5. Do not change app code.

Return the path of the document, the decisions with your recommended answers, and the counts of findings kept by severity and scope.`,
  {
    label: 'synthesis',
    phase: 'Synthesis',
    schema: {
      type: 'object',
      properties: {
        doc: { type: 'string' },
        decisions: {
          type: 'array',
          items: {
            type: 'object',
            properties: { item: { type: 'number' }, question: { type: 'string' }, recommendation: { type: 'string' } },
            required: ['item', 'question', 'recommendation'],
          },
        },
        kept: {
          type: 'object',
          properties: {
            P1: { type: 'number' },
            P2: { type: 'number' },
            P3: { type: 'number' },
            system: { type: 'number' },
            local: { type: 'number' },
          },
          required: ['P1', 'P2', 'P3', 'system', 'local'],
        },
        dropped: { type: 'number' },
      },
      required: ['doc', 'decisions', 'kept', 'dropped'],
    },
  },
)

return { report, gate, screenshots: `${OUT}/before` }
