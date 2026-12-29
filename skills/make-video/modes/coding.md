# Mode: `coding` (Software, DSA, APIs, Backend, Python/TS/SQL)

Soft preset for code-heavy lessons. Keep topics causally chained like a debugging & architecture story—never a disconnected tour of syntax features.

## 1. Causal Spine & Connected Story (`01_topic_map.md` & `02_script.md`)
- **Running specimen:** Pick **one real working program/service** (e.g., *a 20-line order API*, *one search function on 1M rows*, *one retry worker*) and carry that exact codebase and data payload across every chapter.
- **Causal chain rule (`Forced by → Fix → New Cost`):**
  1. Start with a naive, readable implementation on `1` item (works!).
  2. Hit it with realistic scale, concurrency, or bad input (`10,000` rows, `2` simultaneous checkouts, `NULL` field) until it crashes, hangs, or corrupts state.
  3. Ask the viewer to spot/predict why (`PAUSE` + `RECALL`) *before* showing the fix.
  4. Trace the fix line-by-line while mutating memory/DB/network state beside the code.
  5. Name the new complexity, memory, or race-condition cost left behind -> **forces the next chapter**.
- **Opening every chapter `N > 1`:** Bridge from Chapter `N-1`'s surviving limit (*"Locking the row fixed double-charges—until two orders waited on each other and froze everything..."*).
- **Final chapter ("The Whole Engine"):** Put input payload, router/handler/code path, database/cache, and response timing side-by-side end-to-end, plus one contrastive decision matrix (`when to use A vs B`).

## 2. Visual Default Kit (overridable via `preferences.md` or `settings.json`)
- **Look & Chrome:** `slate` (`settings.look: "slate"`), full-canvas `banners: [...]` by default (use `pages` only for `exam` summary/comparison slides).
- **Chapter map:** Fill `group` and `tag` in `CHAPTERS` so `<Path />` connects the chain visually under driving questions.
- **Primary widgets (`Draw.tsx`):**
  - Left/top code trace: `<CodeBox>` (with per-line `active` highlight + `dim` inactive lines) and `<Terminal>` (with highlighted stdout/errors).
  - Synchronized state beside code: `<TokenRow>` (call frames, inputs/tokens), `<BlockGrid>` (hash buckets, arrays, heap/cache slots), `<DbCylinder>`, `<Server>`, `<Packet>`, `<TableBox>` (Big-O / trace tables), `<Chart2D>` (latency/growth curves), `<Callout>` (zoom-in on one bug/edge case), `<ColumnCard>` (`wrong vs fix`, or `A vs B`).
- **Hybrid borrowing:** If code runs on GPUs/clusters or touches 3D state/tensors, drop in `<Scene3D>` from `Three.tsx`. If teaching fintech/billing logic, bring in `<Money>` or `<TableBox>`.

## 3. Goal Adjustments
- **`deep-mastery`:** Emphasize under-the-hood memory/execution trace, subtle failure modes, and clean architectural trade-offs.
- **`exam`:** Add exact complexity formulas (`O(...)`), corner-case traps (`WRITE`), signature comparison tables (`TableBox`), and dry-run prediction pauses.
- **`curiosity`:** Keep code snippets compact (4–6 lines max), lead with dramatic failure demos, and focus on the big aha moment per beat.
