# Mode: `story` (History, Law, Policy, Product, Biology/General Concepts)

The default narrative storyboard preset: turns abstract principles, rules, and timelines into vivid human conflicts, cause-and-effect chains, and memorable visual metaphors—all still tightly connected end-to-end.

## 1. Causal Spine & Connected Story (`01_topic_map.md` & `02_script.md`)
- **Running specimen:** Follow **one persistent cast and concrete scenario** (e.g., *Mira and Dev's bakery lease*, *one contested court rule*, *one lake from autumn to winter*) across every chapter so each rule, exception, or event lands on characters the viewer already cares about.
- **Causal chain rule (`Human Problem → Naive Attempt → Unintended Consequence → Rule/Mechanism → Remaining Tension`):**
  1. Open every topic inside a concrete human dilemma, dispute, or surprising observation.
  2. Test the obvious intuitive answer and watch it backfire (`Card` + `Cross`, `Scales` tipping, broken promise).
  3. Ask the viewer what should happen (`PAUSE` + `RECALL`) *before* introducing the legal rule, biological law, or historical turning point.
  4. Name the rule/concept once its real-world job is obvious.
  5. Show the loophole, edge case, or historical reaction it creates -> **forces the next chapter**.
- **Opening every chapter `N > 1`:** Resume directly from the consequence left at the end of Chapter `N-1` (*"That contract protected the deposit—until Dev delivered the oven three weeks late and claimed a storm excused him..."*).
- **Final chapter ("The Whole Engine"):** Walk the running specimen cleanly from start to finish using the full checklist, test, or connected causal chain so the viewer sees how all rules work together in practice.

## 2. Visual Default Kit (overridable via `preferences.md` or `settings.json`)
- **Look & Chrome:** `storybook` (default) or `night`, with `banners: [...]` for flowing visual chapters and `pages: [...]` (`Facts`) when summarizing statutory clauses or exam rubrics.
- **Chapter map:** Fill `group` & `tag` in `CHAPTERS` so `<Path />` displays the connected Causal Question Map instead of isolated numbered stops.
- **Primary widgets (`Draw.tsx`):**
  - Cast & physical scenes: `<Person>` / `<Who>` (`mira`, `dev`, `lin`, with `prop="phone" | "cake" | "letter" | "laptop"`), `<Days>`, `<Money>`, `<Scales>`, `<Paper>`, `<Court>`, `<Glass>`, `<Lock>`, `<Clock>`, `<Checklist>`.
  - Flow & structured comparisons: `<Diamond>` + `<Overlay><Connect /></Overlay>` for decision tests, `<ColumnCard>` for contrasting doctrines/cases, `<TableBox>` for rule/exception matrices or timelines, `<Banner>` / `<Facts>`.
- **Hybrid borrowing:** Freely mix `<Chart2D>` (historical/demographic trends, thresholds), `<CodeBox>` (civic tech / rules engine), or `<Scene3D>` (`addMolecule3D`, spatial diagrams) whenever a specific chapter benefits.

## 3. Goal Adjustments
- **`deep-mastery`:** Focus on *why* each rule/system evolved from real failures, contrasting edge cases side-by-side (`ColumnCard`, `TableBox`).
- **`exam`:** Add verbatim statutory/syllabus definitions, landmark case/date distinctions, redrawn course diagrams, and structured `Facts` + `RECALL` exam checks.
- **`curiosity`:** Lean into storytelling, surprising twists, light `Facts`, and memorable everyday metaphors.
