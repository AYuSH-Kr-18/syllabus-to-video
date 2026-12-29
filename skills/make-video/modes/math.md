# Mode: `math` (Mathematics, ML Foundations, Statistics, Physics, Chemistry)

Soft preset built on Concrete → Representational → Abstract (`CRA`) progression and Muller's misconception-first learning: viewers **see the geometry, symmetry, or physical clash** before touching symbols.

## 1. Causal Spine & Connected Story (`01_topic_map.md` & `02_script.md`)
- **Running specimen:** Anchor all chapters to **one concrete mathematical/scientific object with small compute-by-hand numbers** (e.g., *one `[2, 1]` vector & 2×2 shear matrix*, *one 3-point noisy dataset*, *one spring or heat-transfer system*) pushed further each chapter until the framework demands the next tool.
- **Causal chain rule (`Broken Guess / Edge Paradox → Visual Geometry → Symbolic Rule → New Dimension/Limit`):**
  1. Present an intuitive guess or simple rule that works on trivial cases (`x^2`, fair coin, equilibrium).
  2. Hit a striking counterexample or breakdown (straight line failing curved path, flat gradient, non-commutative rotation, extreme outlier skewing mean).
  3. Ask the learner to predict or spot the invariant (`PAUSE` + `RECALL`) while looking at the live graph/3D space.
  4. Animate the geometric mechanism (`Chart2D` tangent/area/distribution, or `Scene3D` vector/plane/molecule) *first*, then place each algebraic symbol directly beside the visual piece it measures.
  5. Show where that theorem breaks or scales to higher dimensions -> **forces the next chapter**.
- **Opening every chapter `N > 1`:** Start right at the paradox/boundary discovered at the end of Chapter `N-1` (*"The derivative nailed the slope in 1D—now step onto a mountain ridge where walking East goes down while North goes up..."*).
- **Final chapter ("The Whole Engine"):** Connect every piece on a complete end-to-end derivation or full pipeline (data/forces in -> transformation -> invariant/solution out) so formulas feel like one unified machine, not memorized recipes.

## 2. Visual Default Kit (overridable via `preferences.md` or `settings.json`)
- **Look & Chrome:** `storybook` for clean textbook intuition or `slate`/`night` for luminous vectors & 3D manifolds; full-canvas `banners: [...]` (switch to `pages` for formal theorem/proof cheat-cards when `goal: "exam"`).
- **Primary widgets (`Draw.tsx` + `Three.tsx`):**
  - 2D Curves & Distributions (`Draw.tsx`): `<Chart2D>` (functions, secant->tangent limits, Riemann bar sums converging to area, probability distributions, loss convergence curves, labeled `markers` on roots/extrema/inflection points).
  - 3D Geometry & Science (`Three.tsx`): `<Scene3D>` with `addAxes3D`, `addArrow3D` (3D vectors, basis spans, cross products, gradients), `addBlock` / `addGrid3D` (matrices, tensors, integration slabs), `addMolecule3D` (lattices/bonds), `orbitCamera`, and crisp 2D projected `labels`. (`"gpu": "auto"` automatically uses WebGL GPU on 3D chapters.)
  - Symbolic & step traces (`Draw.tsx`): `<TableBox>` (iteration tables, truth tables, numerical stepping), `<MetricBox>`, `<Callout>` (geometric meaning of one symbol), `<Glass>`, `<Scales>`.
- **Hybrid borrowing:** Include `<CodeBox>` for numerical verification (e.g., 5 lines of gradient descent in Python verifying the calculus curve on `<Chart2D>`).

## 3. Goal Adjustments
- **`deep-mastery`:** Derive rather than assert formulas; highlight *why* definitions choose exact constants/assumptions and where Edge Cases fail.
- **`exam`:** Include exact theorem conditions, standard exam graph transformations (`TableBox`), and timed problem-solving `PAUSE` checkpoints before revealing algebraic steps.
- **`curiosity`:** Prioritize visual paradoxes, geometric beauty (`Scene3D` + `Chart2D` animations), and light notation.
