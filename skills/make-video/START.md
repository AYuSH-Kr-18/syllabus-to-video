# Before the first minute of video

Read `preferences.md` and the newest `videos/*/brief.md` if they exist. Whatever they settle becomes the
recommended answer; ask again only for what is new in this video. Look through the materials first, so the questions
fit them.

Ask with AskUserQuestion, up to four questions at a time. Put the recommended answer first, and say in each option
what it costs or changes. Offer "Decide for me" in the first round: it takes every default below.

## Round 1: the video
| Question | Default | What the others change |
|---|---|---|
| Who is it for, and what do they already know? | A beginner who knows only everyday things | More knowledge means a shorter video that skips basics |
| Exam or curiosity? | Exam, if the materials look like a course | Exam adds definitions to copy, the main diagrams redrawn, and answers to likely questions |
| How long? | As long as the topics need, with your estimate from the materials | A fixed length means fewer topics or less depth; say which |
| One video or parts? | One connected video | Parts are easier to finish and re-watch, and each needs its own opening |

Also settle the language and any materials still missing. Only English has been tested. The voice also has Spanish, French,
Hindi, Italian and Brazilian Portuguese; the included font has Latin letters only, so Hindi needs another font.

## Round 2: how to work
| Question | Default | What the others change |
|---|---|---|
| How many approval stops? | 4: topic map, script, sample chapter, final | 2 (script, final) or 1 (final) is less waiting, with more to redo if the direction is wrong |
| Who reviews the script first? | Gemini if `setup.py check` found it, else Claude | Gemini is a second opinion, and sends the script to Google |
| Full speed or cooler and quieter? | Cooler: two thirds of the processor | Full speed is faster, hotter and louder (`"cool": false`) |
| Picture size? | 1080p | 720p draws faster and makes smaller files (`"height": 720`) |

## This computer
Write `cool`, `height` and `language` to `settings.json` now, so the test measures what they chose. Run `python3 tools/setup.py check` and show the result in plain words: what the computer has, what is missing and how
to get it on this system, what will be downloaded, and how to remove it. Then ask before installing. After a yes:

    python3 tools/setup.py install --yes
    python3 tools/setup.py benchmark      # makes the example for real, about a minute

## Round 3: style, from samples
- **Voice:** `python3 tools/say.py --samples videos/<video>/samples "<two or three sentences from their topic>"`, for the language set in
  `settings.json`. Give the folder's full path so they can listen, then ask.
- **Look:** `storybook` (cream paper) or `night` (dark). Show the paths
  of `looks/storybook.png` and `looks/night.png` in this skill's folder. Both suit stories, everyday examples, law, business, history and
  gentle science. For a subject that needs another look, such as circuits or heavy maths, draw two or three style
  stills of their topic and let them choose.
- **Speed, sound effects, subtitles:** defaults 0.93 (slightly slow), on, on.

Write the style answers to `settings.json` and the rest to `videos/<video>/brief.md`.

## The page before starting
Run `python3 tools/setup.py estimate <minutes>`, then tell them, on one page:
1. **What they get:** topic, length, number of chapters, voice, look, files.
2. **This computer:** the parts that matter, and what was installed where.
3. **Time here:** the computer time as a range, from the test on this computer.
4. **Claude's part:** its time and tokens from the estimate, and that a long video may need several sessions on a smaller plan
   (`/usage` shows what is left; the work resumes from `status.md`). Their own approval time comes on top.
5. **Alternatives**, for each main part and only where they fit this video:

   | Part | Chosen | Better when |
   |---|---|---|
   | Voice | Kokoro, free and local | Their own recording is warmest, but has to be read aloud and timed by hand. Paid online voices sound more natural, cost money, and receive the script. |
   | Pictures | Drawn in code with Remotion | Manim for heavy maths. Slides with this voice when speed matters more than animation. |
   | Length | From the brief | Shorter, or 720p, on a slow computer. |

6. **Limits:** Claude cannot hear the voice or watch the motion, and can still get a fact wrong after two reviews. The
   voice and pictures stay on this computer; the materials and script are read by Claude, as in any Claude session.

End by asking whether to start.
