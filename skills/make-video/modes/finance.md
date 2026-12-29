# Mode: `finance` (Accounting, Valuation, Corporate Finance, Markets, Unit Economics)

Soft preset built to expose *where money actually moves*—preventing accounting fog, disconnected formulas, and metric worship by tying every chapter to one real enterprise/portfolio.

## 1. Causal Spine & Connected Story (`01_topic_map.md` & `02_script.md`)
- **Running specimen:** Invent **one vivid business or portfolio with concrete currency numbers** (e.g., *Priya's ₹10L bakery opening 2 shops*, *one $50 SaaS order from ad click to bank cash*, *one ₹1L bond vs equity portfolio across 5 years*) and update its exact books/charts every chapter.
- **Causal chain rule (`Naive Metric Trap → Cash/Risk Reality → Accounting/Market Mechanism → Trade-off`):**
  1. Start with a deceptive headline number (*"Sales doubled and P&L says ₹4L profit—so why did the bank account bounce payroll?"*).
  2. Build the visual flow (`Money`, `Scales`, `TableBox` ledger, `Chart2D` cash timing curve) showing how accrual/leverage/time changes real risk or cash.
  3. Ask the viewer to predict the real outcome (`PAUSE` + `RECALL`: *"Profitable on paper, broke in cash—where did the ₹4L go?"*) before revealing the mechanism.
  4. Formalize the ratio, statement line, or pricing formula *after* the visual ledger reconciles to the rupee/dollar.
  5. Surface the new blind spot or risk (illiquidity, dilution, duration mismatch, customer churn) -> **forces the next chapter**.
- **Opening every chapter `N > 1`:** Bridge directly from the remaining blind spot (*"Cash flow kept the lights on—but if every new customer costs ₹1,800 to win and leaves in 4 months, scaling makes us poorer faster..."*).
- **Final chapter ("The Whole Engine"):** Put Income Statement, Cash Flow, Balance Sheet / Unit Economics / Payoff Curve together on the single running business so every lever visibly propagates end-to-end.

## 2. Visual Default Kit (overridable via `preferences.md` or `settings.json`)
- **Look & Chrome:** `storybook` (default warm editorial feel; or `night`/`slate` for trading/quant), full-canvas `banners: [...]`, and `QuestionMap` (`CHAPTERS` with `group` & `tag` tracing *Survival -> Efficiency -> Valuation*).
- **Primary widgets (`Draw.tsx`):**
  - Quantitative plots: `<Chart2D>` (monthly cash-flow bars with `zeroLine`, compounding area/line curves, option/risk payoff lines, CAC vs LTV break-even `markers`, custom `formatY` like `v => \`₹${v}L\`` or `\`$${v}k\``).
  - Ledgers & comparisons: `<TableBox>` (P&L vs Cash Flow vs Balance Sheet rows with `active` highlight, `bad` deficit row, `bold` total row, `o` per-row animation), `<MetricBox>`, `<MeterBar>` (margin / runway / debt ratio), `<Scales>` (Assets vs Liabilities+Equity), `<Money>`, `<Paper>`, `<ColumnCard>` (`GAAP Profit vs Free Cash`, `Debt vs Equity`).
- **Hybrid borrowing:** Add `<CodeBox>` for algorithmic/quant formulas or `<Scene3D>` if modeling multi-factor surfaces (e.g., yield/volatility surfaces).

## 3. Goal Adjustments
- **`deep-mastery`:** Connect the 3 statements / risk-return drivers mechanically; challenge vanity metrics (`Revenue`, `EBITDA`, `IRR`) with edge-case stress tests.
- **`exam`:** Emphasize standard conventions, exact ratios, journal/statement classifications (`TableBox`), and step-by-step numerical worked problems with `PAUSE`.
- **`curiosity`:** Keep tables short (3–5 rows), center dramatic real-world stories/collapses, and use `Chart2D` curves + `Scales` to deliver intuitive "aha" flips.
