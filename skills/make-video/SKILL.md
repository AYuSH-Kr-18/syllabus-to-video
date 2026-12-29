---
name: make-video
description: Turn a syllabus, notes or slides into one narrated, animated explainer video on this computer, or continue one that was started.
argument-hint: "[path to the materials, or the name of a video in videos/]"
disable-model-invocation: true
---

# Make a video

Input: `$ARGUMENTS`

Materials become one connected video. Ask **everything upfront** in `START.md` (`grill-me` style rounds + system/usage-limit preflight), then **in the ideal case build completely hands-off** with zero mid-build interruptions until the final video is ready for approval. Heavy engines install once in `~/.cache/make-video/`, working files stay inside one hidden temporary folder inside the user's chosen location, and once they approve the finished video all temporary files are removed cleanly. Use `python` where `python3` does not exist.

## Start or resume
- **A video name, or nothing (resuming):** run `python3 <skill_template>/tools/new_video.py --list` (and check `./.make-video-tmp-*/videos/*/status.md` or legacy `./videos/*/status.md`). Continue the unfinished video at its first unticked line; with several open, ask which.
- **A path (new video):** follow [`START.md`](START.md) first—scan the materials, read `~/.cache/make-video/preferences.md`, check system/cache, and run Frontier Round 1 to settle `"output_dir"`, `"keep"`, mode, goal, audience, specimen, length, and exclusions. Then pick a short lowercase-and-dash `<video>` slug and create the temp workspace from this skill's `template/`:

    python3 tools/new_video.py <video> --out "<chosen_output_dir>" --keep <video|video+notes|all>

  Copy source materials into `<work>/videos/<video>/materials/`, `cd` into `<work>`, finish Round 2 + the AFK Pre-Flight Card in `START.md`, and run every build command below inside `<work>`.

Tick `status.md` as each line completes (and after every chapter) so an interactive pause, crash, or overnight `tools/afk.py <video>` resume never loses work.

## 0. Grill intake, system check & AFK preflight
Follow [`START.md`](START.md) until every design-tree branch is settled, voice/look samples are chosen, hardware/benchmark + usage-limit/time estimates are shown, and the user approves starting. Done when `settings.json` has `"mode"`, `"goal"`, `"stops"`, `"output_dir"`, and `"keep"`, `videos/<video>/brief.md` records every answer, and the user says Go (or starts `python3 tools/afk.py <video>`).

Stops mode in `brief.md` / `settings.json`:
- **`"afk"` (default):** **No user involvement during the build.** Execute Steps 1 → 2 → 3 → 4 continuously without waiting, inspecting stills and verifying audio/video checks yourself, and pause **only** at Step 5 (`Final video`) before cleanup.
- **`"2"`** (script, final) or **`"4"`** (topic map, script, sample chapter, final): only pause at those stages when the user explicitly requests mid-build checkpoints.

## 1. Topic map → save (stop only if `stops: "4"`)
Read every page of the materials, and look at pages with diagrams as images. Load **only** the selected [`modes/<mode>.md`](modes/) guide alongside [`TEACHING.md`](TEACHING.md). Write `01_topic_map.md`:
- **Causal Question Tree (connected across ALL modes):** 2–5 driving question rows (`[name, question, group, tag]` in `Kit.tsx`) grouping chapters into an explicit causal chain (`problem → mechanism → cost → fix → "The Whole Engine"` final chapter), using `3–6 min` chapters. Never arrange chapters as an isolated textbook list.
- **One concrete running specimen & real numbers:** the example carried end-to-end across every chapter (`bytes`, `ms`, `%`, money, worked points).
- **Pre-training vs skipped basics:** foundational building blocks to introduce first for beginners, or basics skipped per the brief.
- **Misconceptions to refute & active recall checkpoints:** where intuitive guesses fail (to expose before explaining) and where `PAUSE` / `RECALL` questions go.
- **Connected Chapter table:** `Forced by (prev failure/gap)`, question answered, topics, `Leads into (next cost/tension)`, source pages, exam questions, likely errors in the materials, and gaps to fill from trusted sources.

Follow [`TEACHING.md`](TEACHING.md) and the chosen mode guide from here on. Modes are soft defaults, never cages—borrow widgets from any mode whenever a chapter needs them. Done when every topic in the materials sits in the connected chain (or has a stated reason to leave it out).

## 2. Script → save (stop only if `stops: "2"` or `"4"`)
Write `02_script.md` in the format of [`SCRIPT_FORMAT.md`](SCRIPT_FORMAT.md). Every chapter after Chapter 1 MUST open with a spoken causal bridge from Chapter `N-1`'s leftover cost, failure, or paradox—never a cold topic reset—and end with a notes-friendly **Recap & Bridge** beat (`PAUSE: 4`). Check every fact against the materials or a
source you opened, and list the sources at the end. Include `TRAP:` misconception alerts and `RECALL:` self-test prompts on key mechanisms. Then review it twice, checking each point against the sources before applying it:
1. **First review**, saved as `03_review.md`. With Gemini chosen in the brief, run its command line tool in the
   background, read-only and sandboxed where it has those options (see its `--help`), with input from `/dev/null`. The
   prompt holds the script and asks for numbered points: beat, exact quote, what is wrong (factual error, broken chapter connection, unexplained jargon, missing intuition-before-formalism, weak `SHOW:` sync, or missing `RECALL`), replacement. Otherwise do it yourself in a separate pass as the viewer in the brief.
2. **Last review** by the strongest Claude model available: use the advisor tool if this session has one, or run a fresh-context subagent/critique pass when in `"afk"` mode (never pause an AFK run to ask for `/model`; only suggest switching `/model` under manual `2`/`4` stops).

Done when every point is applied or rejected with a reason, and `python3 tools/script_stats.py <video>` gives the length.

## 3. Sample chapter → check (stop only if `stops: "4"`)
Run `python3 tools/say.py <video> <n>` for one typical chapter. Find names, symbols and numbers the voice may misread
and put respellings in `videos/<video>/pronounce.json`. When the materials have a main exam diagram, choose a chapter
that uses it. Draw the chapter with [`DRAWING.md`](DRAWING.md), pass `python3 tools/check.py <video> "<n>"` (0 layout errors and inspect every sheet), and render it cleanly. In `"afk"` mode, log the verified sample check in `status.md`, update the remaining time estimate if needed, and proceed straight into Step 4; only show the sample mp4 and wait if `stops == "4"`.

## 4. All chapters
Record the other chapters in the background while drawing with [`DRAWING.md`](DRAWING.md). Run `python3 tools/check.py <video> 1 2 ...` (checking **every** chapter, not just 1–2 beats) so the automated overlap/clipping check passes with zero errors and every beat has been seen in a still before rendering:

    python3 tools/check.py <video>             # full layout/overlap gate across all drawn chapters
    python3 tools/render.py <video>            # in the background; add chapter numbers to render only those
    python3 tools/assemble.py <video>
    python3 tools/check_video.py <video>

Done when there are no decode errors, loudness is -16 LUFS, every silence is a chapter opening (about 5 s) or a PAUSE, every
"almost empty" stretch is on purpose, and frames taken across the whole joined video look right. After a fix, render
only the changed chapters and run the last two commands again.

## 5. Final video → stop 4
Give the full path and length of `<output_dir>/<video>.mp4` (subtitles embedded inside the `.mp4`; if `"keep"` is `"video+notes"`, also note `<video>_notes.md`). Say what was checked (layout/overlaps, frames, sound level, subtitle times) and that you cannot hear it or watch it move, so they should. Keep the temporary workspace untouched while they watch or ask for edits.

Once the user confirms they are satisfied, save any lasting preferences in `~/.cache/make-video/preferences.md` (which `START.md` reads for future videos), tick the last line, and clean up all temporary files so only the final output remains:

    python3 tools/cleanup.py <video> --yes
