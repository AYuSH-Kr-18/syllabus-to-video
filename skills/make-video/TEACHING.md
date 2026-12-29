# How the videos teach

Every rule here combines bottleneck-driven engineering explainers with cognitive science so viewers actually understand and retain new ideas.

## 1. Structure & narrative spine (strict across ALL modes)
1. **Causal Question Tree (Advance Organizer):** Group chapters into 2–5 driving questions showing why each chapter is forced by the previous chapter's limit or failure—**never a disconnected topic list**, whether teaching `coding`, `hardware`, `finance`, `math`, or `story`. Open Chapter 1 with the full map (`<Path current={0} />`), and return to it between chapters with causal arrows (`→`) and only the active node lit.
2. **One running specimen with real numbers:** Anchor the whole video to one concrete system, codebase, ledger, equation, or human story (e.g., *Sam's chatbot on one GPU*, *one 30-line order loop*, *Priya's ₹10L bakery cashflow*, *one 2×2 matrix*) and trace real values (`ms`, `bytes`, `%`, currency, coordinates) end-to-end.
3. **Chapter loop (Bridge → Bottleneck/Conflict → Intuition → Worked Trace → Formalism → Cost → Recall):**
   - **Causal bridge (`N > 1`):** Open directly from the exact failure, cost, or paradox left unsolved at the end of Chapter `N-1`.
   - **Concrete hook / Misconception trap:** State a plausible naive guess and show where it breaks (*cognitive conflict* before the fix).
   - **Representational intuition before formalism:** Let the viewer see *how* and *why* the mechanism moves visually before naming formulas, terms, or syntax.
   - **Worked trace:** Walk step-by-step through one concrete example (`17 × 53`, `"Write a haiku"`, one cash ledger, one failed request) with code, numbers, and state updating together.
   - **Exact name, definition & Cost of Speed:** Give the formal term/equation once intuition clicks, plus the new trade-off or blind spot that forces the next chapter.
   - **Chapter Recap & Freeze Beat (notes-friendly close):** End each chapter with one calm synthesis board (core equation/code/table + 2–4 `WRITE` points + `PAUSE: 4`) so viewers have one clean frame to copy notes from without constantly rewinding—and `assemble.py` captures that frame into `<video>_notes.md`.
4. **Segmenting & length:** Keep each chapter a focused **3–6 minute** causal arc; attention drops in monolithic stretches.
5. **End with "The Whole Engine":** Dedicate the final chapter in every mode to zooming out and tracing the entire connected system, ledger, proof-graph, or story end-to-end on the running specimen.

## 2. Domain modes & orthogonal goals
Modes live in `modes/<mode>.md` and act as **lazy-loaded soft presets** (only read the chosen mode; scenes remain free to borrow widgets across modes):
- **`coding`** (`modes/coding.md`): software/APIs/DSA — bug-to-invariant spine, `slate`, synchronized `CodeBox` + `Terminal` + state.
- **`hardware`** (`modes/hardware.md`): systems/GPU/OS/AI infra — bottleneck-to-physics spine, `slate`, `Scene3D` + `BlockGrid` + `MetricBox` (auto `--gl=vulkan`).
- **`finance`** (`modes/finance.md`): accounting/valuation/markets — metric-trap-to-cash spine, `storybook`/`night`, `TableBox` + `Chart2D` + `Money`/`Scales`.
- **`math`** (`modes/math.md`): math/ML/statistics/science — `CRA` paradox-to-geometry spine, `Chart2D` + `Scene3D` (`addAxes3D`/`addMolecule3D`) + `TableBox`.
- **`story`** (`modes/story.md`): law/history/policy/general — human conflict & unintended-consequence spine.

Combine any mode orthogonally with **`goal`** in `settings.json`: `deep-mastery` (first-principles trace & comparisons), `exam` (exact conventions, redrawn exam diagrams, formula/rubric checks), or `curiosity` (fast intuition, crisp story hooks).

## 3. Calibrating to the learner
6. **Pre-training vs Expertise Reversal:** For beginners, teach the names, roles, and shapes of core building blocks *before* running the complex loop. When the brief specifies prior experience, skip basics—over-scaffolding hurts intermediate learners.
7. **Spiral retrieval & contrastive interleaving:** Bring back earlier objects, rules, and edge cases in later chapters, and compare similar methods side-by-side (`vLLM vs SGLang`, `TaskGroup vs gather`) so the viewer learns *when* to pick each.

## 4. On-screen cognitive load & active retention
8. **Full-canvas Spatial Contiguity (no Split-Attention):** Place labels, values, and callouts directly on or beside the diagram element they explain. Prefer full-canvas diagrams + a concise bottom synthesis `Banner` over permanent sidebars that split attention.
9. **No Redundancy & Coherence ("weeding"):** Never mirror the full narration on screen; keep visuals clean of decorative clutter or background music, dim inactive context, and highlight only the part being spoken about right now (`Signaling`).
10. **Beat the Transient Information Effect:** Because speech and motion vanish immediately, keep `Banner` takeaways visible from mid-beat through any `PAUSE`, end each chapter on a copyable Recap frame, and generate a visual study sheet (`<video>_notes.md` + `_notes_assets/ch*.jpg`) with exact timestamps, misconception `TRAP`s, and Feynman checks.
11. **Active Recall & Elaborative Interrogation (`PAUSE` + `RECALL`):** Before revealing a mechanism or fix, show a mystery (`?`) or prediction question, wait with `PAUSE` so the learner must retrieve or guess *why*, then reveal and verify.
12. **Tone & exam fidelity:** Match tone to the moment—curious for a problem, casual for intuition, exact for definitions. Redraw likely exam diagrams faithfully in their original layout, and explicitly correct material errors (noting if an exam expects the printed version).

Background: [Cognitive load](https://en.wikipedia.org/wiki/Cognitive_load), [Split-attention](https://en.wikipedia.org/wiki/Split-attention_effect), [Dual-coding](https://en.wikipedia.org/wiki/Dual-coding_theory), [Worked-example](https://en.wikipedia.org/wiki/Worked-example_effect), [Expertise reversal](https://en.wikipedia.org/wiki/Expertise_reversal_effect), [Testing effect](https://en.wikipedia.org/wiki/Testing_effect), [Desirable difficulty](https://en.wikipedia.org/wiki/Desirable_difficulty), [Elaborative interrogation](https://en.wikipedia.org/wiki/Elaborative_interrogation), [Advance organizer](https://en.wikipedia.org/wiki/Graphic_organizer#History), [Spiral approach](https://en.wikipedia.org/wiki/Spiral_approach), Mayer's 12 multimedia principles, Muller (2008) misconception-first learning, Brame (2016) / Guo et al. (2014).
