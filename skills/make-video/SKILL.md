---
name: make-video
description: Turn a syllabus, notes or slides into one narrated, animated explainer video on this computer, or continue one that was started.
argument-hint: "[path to the materials, or the name of a video in videos/]"
disable-model-invocation: true
---

# Make a video

Input: `$ARGUMENTS`

Materials become one connected video, made in stages with approval **stops**. A stop means: show the result, ask with
AskUserQuestion, and wait. The voice and pictures are made on the user's computer. Every command below runs from the
**project**: a folder made from this skill's `template/`, recognised by its `tools/setup.py` and `settings.json`. Use
`python` where `python3` does not exist.

## Start or resume
First find the project: look in the current folder, then in its direct subfolders. With none, propose a new folder (default
`./video-studio`) and copy everything in `template/` into it, hidden files included, keeping files that already exist.
Then take the case that fits:

- **A video name, or nothing:** read `videos/*/status.md` and continue the unfinished video at its first unticked
  line. With several open, ask which.
- **A path:** choose a short name in small letters and dashes, run `python3 tools/new_video.py <video>`, copy the
  materials into `videos/<video>/materials/`, and continue at step 0.

Tick `status.md` as each line is done. A session can end anywhere, and that file is how the next one resumes.

## 0. Ask everything, tell everything
Follow [`START.md`](START.md): questions, installation, a speed test, samples, and one page with times and
alternatives. Done when `videos/<video>/brief.md` holds an answer to every question and the user has said to start.

The user picks 4, 2 or 1 stops. Four is every stop below; two is stops 2 and 4; one is stop 4. At a skipped stop, decide
yourself and note the decision in `status.md`.

## 1. Topic map → stop 1
Read every page of the materials, and look at pages with diagrams as images. Write `01_topic_map.md`: one thread (a
single story, example or question) from first chapter to last; a table of chapters with the question each answers, its
topics and source pages; exam questions; likely errors in the materials; gaps to fill from trusted sources.
Follow [`TEACHING.md`](TEACHING.md) from here on. Done when every topic in the materials has a chapter, or a stated
reason to leave it out.

## 2. Script → stop 2
Write `02_script.md` in the format of [`SCRIPT_FORMAT.md`](SCRIPT_FORMAT.md). Check every fact against the materials or a
source you opened, and list the sources at the end. Then review it twice, checking each point against the sources
before applying it:
1. **First review**, saved as `03_review.md`. With Gemini chosen in the brief, run its command line tool in the
   background, read-only and sandboxed where it has those options (see its `--help`), with input from `/dev/null`. The
   prompt holds the script and asks for numbered points: beat, exact quote, what is wrong, replacement. Otherwise do it yourself in a separate
   pass: read as the viewer in the brief and list every sentence that is wrong, unexplained or dull.
2. **Last review** by the strongest Claude model available: the advisor tool if this session has one, or ask the user to
   switch with `/model` for this step.

Done when every point is applied or rejected with a reason, and `python3 tools/script_stats.py <video>` gives the length.

## 3. Sample chapter → stop 3
Run `python3 tools/say.py <video> <n>` for one typical chapter. Find names, symbols and numbers the voice may misread
and put respellings in `videos/<video>/pronounce.json`. When the materials have a main exam diagram, choose a chapter
that uses it. Draw the chapter with [`DRAWING.md`](DRAWING.md), render it, and give the user the full path of the mp4.
Give a new time estimate, based on how long this chapter took you and `python3 tools/setup.py estimate <minutes>`.

## 4. All chapters
Record the other chapters in the background while drawing with [`DRAWING.md`](DRAWING.md). Render when every beat has been
seen in a still, at its end and, for beats with several stages, in the middle.

    python3 tools/render.py <video>            # in the background; add chapter numbers to render only those
    python3 tools/assemble.py <video>
    python3 tools/check_video.py <video>

Done when there are no decode errors, loudness is -16 LUFS, every silence is a chapter opening (about 5 s) or a PAUSE, every
"almost empty" stretch is on purpose, and frames taken across the whole joined video look right. After a fix, render
only the changed chapters and run the last two commands again.

## 5. Final video → stop 4
Give the full path and length of `videos/<video>/renders/<video>.mp4` and its subtitle file. Say what was checked (frames,
sound level, subtitle times) and that you cannot hear it or watch it move, so they should. Once approved, tick the
last line, and save feedback that holds for future videos in `preferences.md` in the project, which START.md reads.
