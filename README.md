<p align="center">
  <img src="docs/banner.png" alt="syllabus-to-video: your notes in, one narrated, animated explainer video out" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-1f8a7d?style=flat-square" alt="MIT licence"></a>
  <img src="https://img.shields.io/badge/Claude_Code-skill_v2-d9644a?style=flat-square" alt="Claude Code skill v2">
  <img src="https://img.shields.io/badge/3D_scenes-Three.js_%2B_Vulkan-6693cc?style=flat-square" alt="3D scenes with Three.js and Vulkan">
  <img src="https://img.shields.io/badge/layout-zero_overlap_gate-e8a838?style=flat-square" alt="Zero-overlap layout check">
  <img src="https://img.shields.io/badge/build-AFK_overnight_ready-2ab39b?style=flat-square" alt="AFK overnight ready">
</p>

<p align="center">
  <a href="#-see-v2-in-action">See v2</a> ·
  <a href="#-watch-an-example">Watch example</a> ·
  <a href="#-domain-modes--goals">Modes</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="#-install--run">Install</a> ·
  <a href="#-speed-gpu--storage">Speed & GPU</a> ·
  <a href="#-questions">Questions</a>
</p>

Give [Claude Code](https://claude.com/claude-code) notes, slides, code, or a syllabus. It interviews you thoroughly upfront (`grill-me` style), checks your machine and quota budget, and then builds **one connected explainer video completely hands-off** — script, fact checks, local voice narration, synchronized 2D/3D/code/chart scenes, automated overlap verification, chapters, embedded subtitles, and visual study notes — deleting every temporary build file once you approve the result.

> [!TIP]
> **New in v2:**
> - **Causal connection across every mode:** Driving question maps (`→`), persistent running specimens with real numbers, misconception traps before fixes, and "The Whole Engine" final chapters.
> - **Zero-overlap layout gate:** Chromium inspects every beat's bounding boxes, arrow intersections, clipping, text overflow, and subtitle safe zones before rendering begins.
> - **5 Domain Modes + 3 Goals:** `coding`, `hardware`, `finance`, `math`, and `story` paired orthogonally with `deep-mastery`, `exam`, or `curiosity`.
> - **3D & Quant Visuals + Auto GPU:** [Three.js](https://threejs.org) `<Scene3D>` with automatic Vulkan/ANGLE GPU WebGL on 3D chapters, plus `<TableBox>`, `<Chart2D>`, `<CodeBox>`, `<Terminal>`, and `<BlockGrid>`.
> - **Clean Output & AFK Builds:** Everything intermediate stays inside a hidden temp folder while `~/.cache/make-video/` caches shared models/packages once; `tools/cleanup.py` removes temp files cleanly on approval, and `tools/afk.py` auto-resumes overnight runs across usage-limit resets.

---

## ✨ See v2 in Action

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/v2-1.png" alt="Connected Causal Question Map on the slate look"><br><b>Causal Question Map (`QuestionMap`)</b><br><sub>Chapters grouped by driving questions with causal <code>→</code> progression</sub></td>
    <td width="50%" align="center"><img src="docs/v2-2.png" alt="Synchronized CodeBox, Terminal, BlockGrid KV cache and comparison cards"><br><b>Coding Mode (`CodeBox` + `Terminal` + `BlockGrid`)</b><br><sub>Active code lines move in lockstep with memory blocks and traces</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/v2-3.png" alt="3D GPU tensor cluster and NVLink telemetry built with Three.js"><br><b>3D Hardware Mode (`Scene3D` + GPU WebGL)</b><br><sub>Deterministic Three.js racks, meshes, packets, and projected 2D labels</sub></td>
    <td width="50%" align="center"><img src="docs/v2-4.png" alt="Finance TableBox ledger and Chart2D grouped bars with negative zeroLine"><br><b>Finance &amp; Math Modes (`TableBox` + `Chart2D`)</b><br><sub>Ledgers, multi-series bars/curves, zero baselines, and highlighted markers</sub></td>
  </tr>
</table>

### Three visual themes

<table>
  <tr>
    <td width="33%" align="center"><img src="skills/make-video/looks/storybook.png" alt="Storybook look: warm cream paper"><br><b>Storybook</b><br><sub>Warm editorial cream &amp; soft ink</sub></td>
    <td width="33%" align="center"><img src="skills/make-video/looks/night.png" alt="Night look: deep navy dark mode"><br><b>Night</b><br><sub>Deep navy for dark rooms</sub></td>
    <td width="33%" align="center"><img src="skills/make-video/looks/slate.png" alt="Slate look: charcoal architecture studio with amber focus"><br><b>Slate</b><br><sub>Charcoal studio with amber &amp; teal focus</sub></td>
  </tr>
</table>

---

## 🎬 Watch an Example

<p align="center">
  <a href="docs/example.mp4"><img src="docs/clip.gif" alt="A lake, a fish and a question: does ice form at the top or the bottom?" width="720"></a><br>
  <a href="docs/example.mp4"><b>▶ Watch the one-minute example with sound</b></a> ·
  <a href="skills/make-video/template/videos/example/02_script.md">Script</a> ·
  <a href="skills/make-video/template/studio/src/example">Scene code</a>
</p>

<details>
<summary><b>Browse the 4 classic example frames</b></summary>
<br>
<table>
  <tr>
    <td width="50%" align="center"><img src="docs/scene-1.png" alt="Water molecules crowded in liquid and in open rings in ice"><br><b>Ideas drawn, not just listed</b></td>
    <td width="50%" align="center"><img src="docs/scene-2.png" alt="A map with the finished chapter ticked and the next one lit"><br><b>Connected chapter map</b></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/scene-3.png" alt="A scale where a block of water outweighs a block of ice"><br><b>Facts synced to the explanation</b></td>
    <td width="50%" align="center"><img src="docs/scene-4.png" alt="A frozen lake with fish swimming below the ice"><br><b>Concrete intuition tied to theory</b></td>
  </tr>
</table>
</details>

---

## 🎭 Domain Modes & Goals

Every mode loads lazily from [`modes/`](skills/make-video/modes) as a **soft preset** (scenes remain free to borrow widgets from any mode whenever a chapter needs them):

| Mode | Teaching Spine | Signature Toolkit | Default Look & GPU |
|---|---|---|---|
| **`coding`** | Bug / scale failure → live trace → invariant → new cost | `CodeBox`, `Terminal`, `TokenRow`, `BlockGrid`, `ColumnCard` | `slate` · Fast 2D CPU + NVENC |
| **`hardware`** | Bottleneck → physical memory/bus layout → "The Whole Engine" | `Scene3D` (`addNode3D`, `addGrid3D`, `addPacket3D`), `MetricBox`, `MeterBar` | `slate` · Auto `--gl=vulkan` / `--gl=angle` on 3D |
| **`finance`** | Headline metric trap → cash/risk flow → balance reconciliation | `TableBox`, `Chart2D` (`zeroLine`, `markers`), `Money`, `Scales` | `storybook` / `night` · Fast 2D CPU + NVENC |
| **`math`** | Misconception paradox → 2D/3D geometry (`CRA`) → symbolic rule | `Chart2D` curves, `Scene3D` (`addAxes3D`, `addArrow3D`, `addMolecule3D`), `TableBox` | `storybook` / `slate` · Auto GPU when 3D used |
| **`story`** | Human conflict → naive attempt → unintended rule/system | `Person`/`Who`, `Diamond`, `Overlay` `Connect`, `Court`, `Clock`, `Days` | `storybook` / `night` · Fast 2D CPU + NVENC |

Pair any mode independently with **`goal`**:
- **`deep-mastery`** *(default)* — First-principles mechanisms, side-by-side contrasts, and end-to-end system trace
- **`exam`** — Syllabus-exact definitions, redrawn textbook diagrams, edge-case `TRAP:`s, and active-recall drills
- **`curiosity`** — Tight story pacing, crisp intuitions, and minimal formula density

---

## 🧭 How It Works

```mermaid
flowchart LR
    A["Materials + Output Folder"] --> B["Grill-Me Intake (design rounds)"]
    B --> C["System Check + Samples + Quota ETA"]
    C --> D["Hands-Off AFK Build (Topic Map, Script, 2x Review, Code Scenes)"]
    D --> E["Chromium Overlap Gate (0 errors)"]
    E --> F["Render (CPU 2D / Vulkan 3D + NVENC)"]
    F --> G["Assemble (MP4 + Embedded Subs + Notes)"]
    G --> H["You Approve Final Video"]
    H --> I["Auto-Cleanup (Only Final Output Stays)"]
```

<p align="center">
  <img src="docs/steps.png" alt="Pipeline steps from questions to final video" width="100%">
</p>

1. **Grill-me intake & preflight (`START.md`).** Scans your notes and `~/.cache/make-video/preferences.md` first, walks settled vs open decisions in focused rounds (destination, keep-only-MP4 vs MP4+notes, mode, goal, audience prior knowledge, specimen, look, voice samples from your actual topic), runs a hardware benchmark, and prints computer time, token budget, 5-hour quota outlook, and total AFK wall time **before building starts**.
2. **Hands-off AFK build (`stops: "afk"`).** With your "Go", builds end-to-end with zero interruptions: connected Causal Topic Map → Script + 2 reviews → Narration (`say.py`) + pronunciation fixes → Full-canvas scenes → Automated Chromium overlap/overflow gate across every beat (`check.py`) → Parallel render (`render.py`) → Loudness normalization, embedded `mov_text` subtitles, and `_notes.md` generation (`assemble.py`) → Decode/loudness/blank-frame audit (`check_video.py`).
3. **Approval & cleanup (`cleanup.py`).** Once you watch `<output_dir>/<video>.mp4` and confirm you're happy, `tools/cleanup.py <video> --yes` deletes `<output_dir>/.make-video-tmp-<video>/`, leaving only your requested deliverables while preserving `~/.cache/make-video/` for instant reuse on future videos.

<details>
<summary><b>Notes-friendly output details (<code>_notes.md</code> + video recap beats)</b></summary>

- **Mid-beat `Banner` hold & Recap beats:** Bottom takeaways appear at the midpoint sentence (not the last second), and chapters end on consolidated Recap & Bridge beats (`PAUSE: 4`) so pausing once per chapter lets you copy clean notes.
- **Visual study guide (`_notes.md`):** Enabled whenever `"keep": "video+notes"`; automatically includes the **Connected Story Map**, per-beat timestamps (`MM:SS`), **Misconception Traps** (`TRAP:`), collapsible active-recall Q&As (`RECALL:`), Feynman check prompts, and embedded chapter summary frames (`<video>_notes_assets/ch*.jpg`).

</details>

<details>
<summary><b>All customizable settings in <code>settings.json</code></b></summary>

| Setting | Default | Options / Notes |
|---|---|---|
| `mode` | Auto-detected | `"coding"`, `"hardware"`, `"finance"`, `"math"`, `"story"` |
| `goal` | `"deep-mastery"` or `"exam"` | `"deep-mastery"`, `"exam"`, `"curiosity"` |
| `look` | Mode-matched | `"storybook"`, `"night"`, `"slate"` (or custom stills) |
| `voice` | Warm woman | Generated topic samples across Kokoro voices per language |
| `stops` | `"afk"` | `"afk"` (zero mid-build stops), `"2"`, `"4"` |
| `output_dir` / `keep` | Chosen upfront / `"video"` | `"video"` (only `.mp4` with embedded subs), `"video+notes"`, `"all"` |
| `height` / `cool` | `1080` / `true` | `1080` or `720`; `cool: true` caps CPU usage at 2/3 cores |
| `gpu` | `"auto"` | Enables Vulkan / ANGLE hardware WebGL automatically on `Scene3D` chapters |
| `subtitles` / `sound_effects` | `true` / `true` | Muxed cleanly as switchable MP4 subtitle track + transition/tick cues |

</details>

---

## 📦 Install & Run

### 1. Prerequisites
| Needed | Why |
|---|---|
| [Claude Code](https://claude.com/claude-code) | Plans, writes, draws, and verifies scenes |
| [Node.js](https://nodejs.org) 18+ | Runs Remotion + Three.js bundle and Chromium checks |
| [ffmpeg](https://ffmpeg.org) | Normalizes audio, embeds subtitles, joins chapters, captures frames |
| Python 3.9+ and [uv](https://docs.astral.sh/uv/) | Runs local Kokoro TTS (without `uv`, Python 3.10–3.13 is needed) |

### 2. Install the skill
```bash
npx skills add AYuSH-Kr-18/syllabus-to-video --global --agent claude-code
```

<details>
<summary>Or install manually from git</summary>

```bash
git clone https://github.com/AYuSH-Kr-18/syllabus-to-video
mkdir -p ~/.claude/skills
cp -r syllabus-to-video/skills/make-video ~/.claude/skills/
```

</details>

### 3. Make a video (or leave it overnight)
Open Claude Code and run:
```text
/make-video path/to/notes.pdf
```
- **Resume anytime** from any folder with `/make-video` (`new_video.py --list` tracks unfinished workspaces cleanly).
- **Overnight AFK runs spanning quota resets:** After finishing the upfront interview inside `<work>`, start:
  ```bash
  python3 tools/afk.py <video>
  ```
  It runs headless `claude -p` steps from `status.md`, detects usage-limit reset windows without hammering the API, sleeps until reset, and continues cleanly until the final MP4 is verified—leaving final inspection and `cleanup.py` for you in the morning.

---

## ⏱ Speed, GPU & Storage

Measured on an Intel Core `i5-12450HX` + `RTX 4050 Laptop GPU` (23 GB RAM, Linux, `"cool": true`):

| Benchmark | Measured Result | Notes |
|---|---|---|
| **Full 2-chapter `example` pipeline (`1.0 min`)** | **42.1 s total** | Voice `13.0 s` · Bundle + Chromium check + 4 sheets `4.3 s` · Render `18.8 s` · Join + audit `6.1 s` |
| **3D chapter (`Scene3D` + Three.js)** | **9–10 s** (`--gl=vulkan` GPU) | CPU SwiftShader (`--gl=swangle`) took `>98 s` unfinished — `"gpu": "auto"` engages Vulkan GPU automatically (>10x faster) |
| **2D chapters** | **~19 s/min** (`example`: `18.8 s` render) | CPU Chromium raster + `h264_nvenc` hardware encoding automatically |
| **Downloads & Disk** | **~640 MB once** in `~/.cache/make-video/` | Symlinked across projects; per-video temp workspace (`~250 MB`) is deleted after approval |

---

## 🚧 Limits

- **Tested on Linux (`x86_64`).** macOS and Windows (`--gl=angle`) paths are implemented in tooling but untested live — please [open an issue](https://github.com/AYuSH-Kr-18/syllabus-to-video/issues) if you test them.
- **Tested in English.** Kokoro also supports Spanish, French, Hindi, Italian, and Brazilian Portuguese, though the bundled Sora font covers Latin glyphs only (non-Latin scripts need another font configured).
- **Claude cannot hear audio or watch live motion.** Every frame passes DOM/SVG geometry checks and visual inspection of static contact sheets plus `ffprobe`/loudness/subtitle checks—watch the final MP4 once before deleting temp files.
- **Interactive UI vs overnight CLI:** An interactive chat window pauses when hitting a provider quota cap (with progress saved in `status.md`); automatic sleep-until-reset resumption uses `python3 tools/afk.py <video>` in terminal.

---

## 💬 Questions

<details>
<summary><b>Do my notes leave my computer?</b></summary>

Claude reads your materials and script like in any Claude Code session. If you opt into Gemini CLI for the first script review, the script also goes to Google. Narration, diagrams, 3D renders, and MP4 assembly happen completely locally.

</details>

<details>
<summary><b>Why aren't <code>tools/</code>, <code>studio/</code>, and WAVs left cluttering my folder?</b></summary>

All shared packages/models live once in `~/.cache/make-video/`, all working files go inside a hidden `.make-video-tmp-<video>/` folder inside your chosen destination while building, and `tools/cleanup.py` removes that temp folder after you sign off on the video.

</details>

<details>
<summary><b>Can I tweak a finished video before cleaning up?</b></summary>

Yes. Keep the temp workspace while watching Stop 4; ask Claude to adjust pronunciation (`pronounce.json`), pacing, or a chapter scene—only the changed chapters re-render—then confirm cleanup when you are satisfied.

</details>

---

## 🙏 Built With

| Component | Licence | Role |
|---|---|---|
| This repository | [MIT](LICENSE) | Workflow, pedagogy guides, layout verifier, Studio components |
| [Remotion](https://www.remotion.dev) | [Remotion Licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) | React video renderer (free for individuals, non-profits, and teams of <= 3) |
| [Three.js](https://threejs.org) | MIT | Deterministic 3D scenes & tensor/hardware helpers |
| [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) & [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) | Apache 2.0 / MIT | Local neural TTS with sentence timestamps (uses eSpeak NG, GPL 3) |
| [Sora](https://github.com/sora-xor/sora-font) | [SIL OFL](skills/make-video/template/studio/public/Sora-OFL.txt) | Clean geometric display & body typeface |
| [ffmpeg](https://ffmpeg.org) | LGPL / GPL | Loudness normalization, chapter markers, embedded `mov_text` subtitles, snapshots |
