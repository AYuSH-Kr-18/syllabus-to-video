# Drawing chapters

Model to copy: `studio/src/example/L1.tsx` and `L2.tsx`.

## Set up the video's code
1. `python3 tools/new_video.py <video>` makes `studio/src/<video>/Kit.tsx` from the script's chapters. Fill in each chapter's question
   and shorten names over 20 letters: both appear on the map between chapters.
2. `python3 tools/facts.py <video>` copies the script's WRITE lines to the screen facts.
3. Write `studio/src/<video>/L<N>.tsx` for a chapter, exporting `L<N>`, then run `new_video.py` again to register it.

Run `facts.py` again when a WRITE line changes, and `say.py <video> <N>` when a SAY line changes.

## A chapter
`scenes(n, raw, {...})` takes one picture per beat; the options are explained in `studio/src/story/Kit.tsx`.

- **Timing:** `on(i)` fades in at sentence `i` of the beat, counted from 0. First print each beat's sentences with their numbers,
  split at `(?<=[.?!:])\s+` (a colon ends a sentence). A wrong number gives no error; the drawing just comes at the wrong moment.
- **Space:** 1920x1080. Pictures beside facts use x 110 to 1080 and y 190 to 1000, with the ground at y 900. Facts fill x 1150
  to 1840, and a page of them ends above y 1010. Beats without facts can use x up to 1800.
- **From the first second:** the scene's people or main object are on screen when the beat begins, and the sentences add to it.
- **True to the subject:** counts, proportions and directions in a drawing agree with the facts, as in ice floating with
  about nine tenths under water.
- **Colour:** use `S` for all colours, so both looks work. Give each colour one meaning for the whole video.
- **Text:** labels sit on empty background, clear of drawings and moving things. Inside a `Card`, wrap mixed bold and plain
  text in one `<span>`.
- **Shared drawings:** people, scales, glass, laptop, clock and others are in `studio/src/story/Draw.tsx`. Add new reusable ones there.

## Check
`python3 tools/check.py <video> "5 5.1 5.7@0.2 5.7" "6"` checks the types, bundles, and makes sheets in `studio/out/<video>/stills-<N>/`. The
number after `@` is how far into the beat; above 1 is inside its pause. Look at every sheet for overlaps, clipped or
wrapped labels, wrong proportions, and pictures that disagree with the voice.
