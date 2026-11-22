export const meta = {
  name: 'ui-redesign',
  description: 'Apply the approved UI audit: system first, then each screen group, then review against the benchmark',
  whenToUse:
    'After ui-audit has written docs/12-ui-audit.md and the product owner has recorded the decisions in .claude/skills/keyline-ui/references/decisions.md.',
  phases: [
    { title: 'Prepare', detail: 'complete the before screenshots' },
    { title: 'System', detail: 'tokens, app.css and shared components' },
    { title: 'Screens', detail: 'one fixer per screen group, page files only' },
    { title: 'Verify', detail: 'build, checks, after screenshots' },
    { title: 'Review', detail: 'fresh-eyes review per screen and across screens' },
    { title: 'Refix', detail: 'only groups the review failed' },
    { title: 'Benchmark', detail: 'record the result as the new bar' },
  ],
}

const OUT = (args && args.out) || 'app/e2e/out/ui'

const BENCHMARK = `The benchmark is the keyline-ui skill: read .claude/skills/keyline-ui/SKILL.md and every file in its references/ folder first. The plan is docs/12-ui-audit.md; the product owner's answers are in references/decisions.md. Items still marked open there stay frozen: skip findings that depend on them.`

const RULES = `Keep behaviour: routes, stores, IPC, tests and the e2e scripts keep working. No information-architecture changes (sidebar items, which page holds what) beyond decision 9: those belong to the roadmap's progressive reveal. Do not commit. After your changes, from app/: pnpm lint, pnpm typecheck, pnpm test and pnpm ui:check must pass (the ui:check baseline may only go down; run pnpm ui:check --write-baseline when you remove findings).`
const PARALLEL_RULES = `Keep behaviour: routes, stores, IPC, tests and the e2e scripts keep working. No information-architecture changes beyond decision 9. Do not commit. Other groups are editing other files at the same moment: do not touch app/scripts/ui-baseline.json, and if lint, typecheck or a test fails in a file outside your group, that is someone else's work in progress, so ignore it. Your own files must lint, typecheck and pass their tests, and pnpm ui:check must show no new findings in them.`

const GROUPS = [
  { id: 'home-course', label: 'Today, Course, missions, Review', files: 'pages/Today.tsx, pages/Course.tsx, pages/MissionBrief.tsx, pages/Review.tsx, components/course/*' },
  { id: 'play', label: 'Play view, results, Practice, first run', files: 'pages/play/*, pages/Practice.tsx, pages/Calibrate.tsx, pages/Welcome.tsx, components/setup/*' },
  { id: 'theory', label: 'Theory, chapters, glossary, placement, Map of ideas', files: 'pages/theory/*, components/theory/*, components/canvas/*, content/theory/* and app/scripts/import-theory.mjs (chapter title capitals, decision 10)' },
  { id: 'library', label: 'Mood Codex, Orchestra, Your Film, Engine lab, My music', files: 'pages/Codex.tsx, pages/Orchestra.tsx, pages/Film.tsx, pages/Lab.tsx, pages/MyMusic.tsx, components/film/*' },
  { id: 'you', label: 'Progress, Skill Tree, Achievements, Wardrobe, Settings', files: 'pages/Progress.tsx, pages/SkillTree.tsx, pages/Achievements.tsx, pages/Wardrobe.tsx, pages/Settings.tsx, components/skills/*, components/wardrobe/*, components/settings/*, app/src/shared/achievements.ts (names and copy only)' },
]

const FIXED = {
  type: 'object',
  properties: {
    group: { type: 'string' },
    done: { type: 'array', items: { type: 'string' } },
    skipped: { type: 'array', items: { type: 'string' }, description: 'Finding and reason' },
    sharedRequests: {
      type: 'array',
      items: { type: 'string' },
      description: 'Changes needed in shared components or tokens that this group may not make itself',
    },
    checksPass: { type: 'boolean' },
  },
  required: ['group', 'done', 'skipped', 'sharedRequests', 'checksPass'],
}

const REVIEW = {
  type: 'object',
  properties: {
    groups: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          group: { type: 'string' },
          pass: { type: 'boolean' },
          problems: { type: 'array', items: { type: 'string' }, description: 'file:line or screenshot, problem, fix' },
          best: { type: 'array', items: { type: 'string' }, description: 'After-screenshots worth keeping as the benchmark' },
        },
        required: ['group', 'pass', 'problems', 'best'],
      },
    },
  },
  required: ['groups'],
}

// ---------------------------------------------------------------- Prepare
phase('Prepare')
await agent(
  `Before any app code changes, complete the "before" screenshot set. Read docs/12-ui-audit.md section 5 ("Prerequisites for the after set"). Extend app/e2e/shots.mjs so the progressed profile also reads some theory chapters, opens a Codex entry, saves a My music piece, shows a composed film, and captures the import review, the chapter reward, the placement result, the Skill Tree node panel, the full Map of ideas canvas and the Wardrobe Title and Effects tabs (use the same seeding approach as the rest of the script). Do not change any app code. Then from app/: pnpm build && node e2e/shots.mjs ${OUT}/before, confirm the new images are not blank (open a few with the Read tool), and make sure pnpm lint passes for the script. Return the list of states added.`,
  { label: 'prepare:before-shots', phase: 'Prepare' },
)

// ---------------------------------------------------------------- System
phase('System')
const tokens = await agent(
  `${BENCHMARK}

Apply section 3.1 of docs/12-ui-audit.md (tokens and global styles) and the token side of decisions 1 to 12: design-system/project/tokens.css (and tokens.json if it mirrors it), app/src/renderer/src/styles/app.css and the Tailwind theme the app builds from it. Add the missing type steps, spacing steps, named layout widths, radii by role, z-index scale and motion durations; fix the reduced-motion leaks, glows and loops listed there. Do not change components or pages yet, except where a token rename forces a mechanical update of its uses. Update design-system/project/README.md so the written system says the same as decisions.md (it still describes uppercase eyebrows, monospace for every numeral, and selection colours).

${RULES}

Return what you changed (especially the new token names, so the next agents use them), what you skipped and why.`,
  { label: 'system:tokens', phase: 'System', schema: { ...FIXED } },
)
const components = await agent(
  `${BENCHMARK}

The tokens are done (summary: ${JSON.stringify(tokens)}). Apply section 3.2 of docs/12-ui-audit.md (shared components): the new and changed shared components it lists (Page, Dialog, Popover, ConfirmDialog, ChoiceCard and Chip, SegmentedControl, TextField, Meta, Notice, LiveRegion, Panel tones and heading levels, Badge, Keyboard, LevelBar, StatTile, the tier encoding, and the rest), components/shell/* (the sidebar, including decision 9 and sentence-case page names from decision 10), and the shared states. Apply decisions 1 to 12 at their source: for example the Panel eyebrow prop and the Eyebrow component stop rendering uppercase labels, Meta enforces the middle-dot rule, selection is neutral in every shared control. Keep component APIs compatible where you can so pages keep compiling; where a page must change because an API changed, make the smallest mechanical change. Pages themselves are redesigned next, by other agents.

${RULES}

Return what you changed (especially new components and props, so the screen fixers use them), what you skipped and why.`,
  { label: 'system:components', phase: 'System', schema: { ...FIXED } },
)
const system = { tokens, components }

// ---------------------------------------------------------------- Screens
phase('Screens')
const fixes = (
  await parallel(
    GROUPS.map(
      (g) => () =>
        agent(
          `${BENCHMARK}

The shared system has already been updated (summary: ${JSON.stringify(system)}). Now apply, for one screen group (${g.label}), the plan's local findings in section 4 of docs/12-ui-audit.md and decisions 1 to 12 wherever they show up in your files (eyebrows, uppercase, middle dots, monospace, boxes and lists, pixel values to tokens, one brass action, motion, capitals, selection, chord type). Edit only these files (under app/src/renderer/src): ${g.files}. Other groups are being edited at the same time, so do not touch shared components, tokens or app.css: when you need a shared change, add it to sharedRequests instead.

For each screen, follow the skill's process: look at the before screenshots in ${OUT}/before, plan in words (the screen's one job, its one primary action), then build with the tokens and shared components. Cover empty, loading, error and first-run states. Copy follows docs/06-writing-style.md.

${PARALLEL_RULES} Do not run pnpm build or the e2e scripts (one verifier does that for everyone afterwards).

Return what you did, what you skipped and why, and any shared requests.`,
          { label: `fix:${g.id}`, phase: 'Screens', schema: FIXED },
        ),
    ),
  )
).filter(Boolean)

const requests = fixes.flatMap((f) => f.sharedRequests.map((r) => `${f.group}: ${r}`))
if (requests.length) {
  await agent(
    `${BENCHMARK}

The screen fixers asked for these shared changes (tokens, app.css or shared components):
${requests.join('\n')}

Make the ones that fit the plan and the decisions, in the shared code, and update every use so nothing else breaks. Reject the rest with a reason. ${RULES}`,
    { label: 'shared-requests', phase: 'Screens' },
  )
} else log('No shared changes requested by the screen fixers.')

// ---------------------------------------------------------------- Verify
phase('Verify')
const verify = await agent(
  `From app/: pnpm build, then node e2e/shots.mjs ${OUT}/after (the same states as the before set), node e2e/sweep.mjs layout, node e2e/focus.mjs, pnpm ui:check, pnpm lint, pnpm typecheck and pnpm test. Fix only plain breakages (a type error, a failing test caused by renamed text) and say what you fixed. Compare the layout and focus results with the before run if they exist under ${OUT}.

Return a short report: every check with pass or fail, new layout or focus problems by route, and the after manifest path.`,
  { label: 'verify', phase: 'Verify' },
)

// ---------------------------------------------------------------- Review
phase('Review')
const reviewBrief = `${BENCHMARK}

You did not make these changes; review them with fresh eyes. Before screenshots: ${OUT}/before. After: ${OUT}/after (manifest.json in each). Verification report: ${verify}
Use git diff for the code. Open the before and after images side by side with the Read tool.`
const reviews = (
  await parallel([
    () =>
      agent(
        `${reviewBrief}

Judge each screen group on its own against the skill's definition of done: one job obvious in two seconds, one primary action, tokens only, all states present, keyboard and focus, motion restraint, copy. Fail a group only for a concrete problem you can point at. Groups: ${GROUPS.map((g) => `${g.id} (${g.label})`).join('; ')}.`,
        { label: 'review:screens', phase: 'Review', schema: REVIEW },
      ),
    () =>
      agent(
        `${reviewBrief}

Judge consistency across the whole app and regressions: the same component looks and behaves the same everywhere; spacing, radii, headings and button hierarchy are consistent between groups; nothing that worked before is worse (compare every before and after pair); nothing behaves differently (spot-check navigation, dialogs and the play view). Report per group id: ${GROUPS.map((g) => g.id).join(', ')}.`,
        { label: 'review:consistency', phase: 'Review', schema: REVIEW },
      ),
  ])
).filter(Boolean)

// ---------------------------------------------------------------- Refix
phase('Refix')
const problemsBy = {}
for (const r of reviews)
  for (const g of r.groups) if (!g.pass) problemsBy[g.group] = [...(problemsBy[g.group] || []), ...g.problems]
const failing = GROUPS.filter((g) => problemsBy[g.id] && problemsBy[g.id].length)
if (!failing.length) log('Both reviews passed every group.')
const refixes = await pipeline(failing, (g) =>
  agent(
    `${BENCHMARK}

The review found these problems in ${g.label}:
${problemsBy[g.id].join('\n')}

Fix them. Prefer the files ${g.files}; a fix that must touch shared code is fine now (the parallel fixers are done), but update every use. ${RULES} Then rebuild (pnpm build) and re-run node e2e/shots.mjs ${OUT}/after so the after set is current.`,
    { label: `refix:${g.id}`, phase: 'Refix', schema: FIXED },
  ),
)

// ---------------------------------------------------------------- Benchmark
phase('Benchmark')
const best = reviews.flatMap((r) => r.groups.flatMap((g) => g.best))
const benchmark = await agent(
  `${BENCHMARK}

The redesign is done. Make the result the new bar:
1. Copy the strongest after-screenshots (suggested: ${JSON.stringify(best.slice(0, 20))}) and their before pairs into docs/img/ui/ with plain names (screen-before.png, screen-after.png); keep the set small, one or two per screen group.
2. Add a "Reference screens" section to .claude/skills/keyline-ui/SKILL.md pointing at them: what good looks like in this app.
3. Update references/tells.md counts and verdicts to match the code now, and references/decisions.md with the decisions taken (with today's date, 2026-11-19, or the date the product owner gives).
4. Add a "Status" section to docs/12-ui-audit.md: what was fixed, what was skipped and why, what remains.
5. Confirm pnpm ui:check runs in the normal checks (add it to the test script or the lint step) so the baseline only goes down from here. The open items are now decided, so turn the counted rules (eyebrow, uppercase, middle-dot, font-mono, panel, arbitrary-px) into enforced rules in app/scripts/ui-check.mjs, with the allowed exceptions from decisions.md (abbreviations, the play surface and number tables for mono, commented geometry for pixels), and write the new baseline.
Do not commit.

Return a short summary for the product owner.`,
  { label: 'benchmark', phase: 'Benchmark' },
)

return { system, fixes, verify, reviews, refixes, benchmark }
