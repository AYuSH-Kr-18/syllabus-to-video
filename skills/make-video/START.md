# Before the first minute of video (Grill-style Upfront Intake)

In the ideal run, **the user answers everything upfront and has zero involvement during the build**. Run this phase like a design-tree interview (`grilling`): gather facts silently first, interview in crisp numbered rounds until no branch of the tree is left silently assumed, check hardware and limits, present one complete AFK Pre-Flight Card, and then build end-to-end without stopping.

## Gather facts silently first (never ask what you can read)
Before asking a single question:
1. Read `~/.cache/make-video/preferences.md` (or legacy `./preferences.md`) and scan every page/outline of the input materials so you know topics, complexity, diagram/code/math/finance density, and likely missing pieces.
2. Run `python3 <skill_template>/tools/setup.py check` to learn CPU, RAM, NVIDIA GPU / Vulkan support, Gemini CLI availability, and whether `~/.cache/make-video/` runtime and `benchmark.json` are already cached.

## Grill rounds (clear the entire design frontier)
Ask each round in plain numbered chat questions, mapping every unsettled branch whose prerequisites are already met. Word every question so `"yes"` or `"defaults"` accepts your recommended answer, while inviting nuance in the user's own words:

```markdown
❓ **Q1 - <Title>:** <concise question with trade-offs & options>

➡️ Recommended: <exact default>
```

Keep probing downstream branches across tight follow-up rounds until the frontier is empty (no silent assumptions about scope, viewer background, or delivery):

### Frontier Round 1 — Context, Scope & Destination
Cover every unsettled item on this first frontier:
- **Destination & cleanup (`output_dir` / `keep`):** Where to save `<video>.mp4` (suggest `./` or `~/Videos`), whether to keep **only the MP4** (`"keep": "video"`, subtitles embedded inside `.mp4`, temp folder auto-deleted once approved) or **MP4 + `_notes.md` study notes** (`"keep": "video+notes"`).
- **Domain mode (`modes/<mode>.md`) & goal:** Auto-detected (`coding`, `hardware`, `finance`, `math`, or `story`) paired with `"goal"` (`deep-mastery`, `exam`, or `curiosity`).
- **Audience context, emphasis & exclusions:** Exactly what the viewer already knows vs what pre-training basics to include first (avoiding Expertise Reversal), what misconceptions/exam traps to hit hardest, and whether any parts of the materials should be skipped or added.
- **Connected running specimen & length:** Propose **one concrete running specimen** carried end-to-end across all chapters, an estimated duration, and **one connected video** vs split parts.
- **Language & material gaps:** Settle spoken language (English tested; Spanish/French/Hindi/Italian/Brazilian Portuguese exist in voice, though bundled Sora font is Latin-only so Hindi needs another font) and any missing source files.

### Setup, Benchmark & Voice/Look Sampling (between Round 1 and Round 2)
Once Round 1 answers land:
1. Run `python3 <skill_template>/tools/new_video.py <video> --out "<output_dir>" --keep <keep>` to create `<work>` (`<output_dir>/.make-video-tmp-<video>/`), copy source materials into `<work>/videos/<video>/materials/`, and write initial `cool`, `height`, `language`, `mode`, `goal` into `settings.json`.
2. Show the hardware summary and ask consent only if packages/models in `~/.cache/make-video/` still need downloading (`python3 tools/setup.py install --yes`), then run `python3 tools/setup.py benchmark` if `benchmark.json` does not exist yet.
3. Generate real audio samples on their topic:
   `python3 tools/say.py --samples videos/<video>/samples "<two or three sentences from their topic>"`
   Note the default `look` from `modes/<mode>.md` and list the paths of `looks/storybook.png`, `looks/night.png`, and `looks/slate.png`.

### Frontier Round 2 — Autonomy, Quality, Style & Overnight Plan
Cover all remaining unsettled branches:
- **Hands-off AFK vs manual checkpoints (`stops`):** Default **`"afk"` (zero mid-build involvement—runs Topic Map → Script → Reviews → Sample Check → All Renders → Verify unattended, stopping ONLY at the finished video)** vs `2 stops` (script, final) vs `4 stops`.
- **Voice & Look:** Pick from the generated topic audio clips and look PNGs (`storybook`, `night`, `slate`, or custom). Speed (`0.93`), sound effects (`true`), subtitles (`true`).
- **Compute, Resolution & Reviewer:** `cool: true` (2/3 cores) vs full speed, `gpu: "auto"` (auto `--gl=vulkan`/`angle` on 3D scenes), `1080p` vs `720p`, Gemini CLI first-review if installed (offloads first pass and trims Claude token usage; sends script to Google) vs Claude-only.
- **AFK / Overnight continuity plan:** Ask whether the user expects to walk away or leave long builds running overnight (so you include the unattended `python3 tools/afk.py <video>` watcher instructions on the pre-flight sheet).

If answers open any final nuance (e.g. a custom font, part cutoff, or specific exam diagram emphasis), ask one quick clarifying round until **nothing is silently assumed**. Save `"mode"`, `"goal"`, `"stops"`, and style fields to `settings.json` and the complete context to `videos/<video>/brief.md`.

## The AFK Pre-Flight Card (before starting)
Run `python3 tools/setup.py estimate <minutes>`, then present **one complete summary page** before any build step begins:
1. **Locked plan & paths:** Domain mode, goal, running specimen, chapter estimate, `<output_dir>/<video>.mp4`, `"keep"` rule, temporary workspace `<work>` (deleted after your final approval), and `"stops": "afk"`.
2. **Checked system state:** CPU threads used, RAM, GPU / Vulkan 3D status, shared cache ready in `~/.cache/make-video/`, Gemini CLI status.
3. **Time & AFK ETA:** Computer time range (`voice` + `layout check` + `render` + `join`), Claude authoring/review range, and **total AFK wall-clock range**.
4. **Usage limit & token budget check:** Estimated output tokens (`~Nk` + source reading) and realistic 5-hour quota-window outlook (whether it fits cleanly in 1 window, or spans multiple windows). State honestly:
   - **Running in this interactive session:** I will work hands-off until the finished `.mp4` is verified (`status.md` saves after every beat/chapter), *though if an interactive session hits a hard quota cap the chat UI waits until your limit resets*.
   - **Unattended overnight auto-resume (`claude` CLI):** To leave it completely unattended overnight even across usage-limit resets, run `python3 tools/afk.py <video>` inside `<work>`—it launches headless `claude -p` steps from `status.md`, sleeps cleanly until the limit resets, and keeps resuming until `Rendered, joined and checked` completes.
5. **Alternatives (only where relevant):** Own voice recording vs Kokoro, Manim vs Remotion for heavy symbolic math, `720p` or shorter length on slower PCs.
6. **Known limits:** Claude cannot hear audio or watch live motion, two reviews can still miss a subtle error, and source materials + scripts go to Claude (plus Google if Gemini CLI review is enabled).

End by confirming **"Ready to start hands-off?"** (or handing over the exact `afk.py` command if they prefer launching overnight from terminal).
