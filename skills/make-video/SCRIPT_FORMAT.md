# Script format

The tools read this file, so its layout is exact. A complete small one: `videos/example/02_script.md`.

    # Script: Why Does Ice Float?

    ## 1. The strange solid

    ### 1.1
    SAY: One line with everything the voice says in this beat. It can be long.
    SHOW: What moves on screen at which sentence (code line, data block, metric, or scene).
    WRITE: Density: how much matter fits in a space | ice is 0.92, water 1.00 // Ice: lighter than water | it has holes
    TRAP: Heavier feels like sinking | Solid wax sinks in melted wax, whereas ice molecules lock into open rings
    RECALL: Why doesn't ice sink like wax? | Molecules lock into open rings, taking up more space for the same mass.
    PAUSE: 4
    SRC: A

- **Chapter:** `## N. Name`, numbered from 1, at most 20. The names become the video's chapter markers. Open chapter `N > 1` with a direct causal bridge from the problem/cost left at the end of chapter `N - 1`. End every chapter with a 1-screen **Recap & Bridge** beat (`WRITE:` core points + `PAUSE: 4`) so learners can pause once per chapter to take clean notes (and `_notes.md` captures that final diagram frame automatically).
- **Beat:** `### N.M`, one idea and one picture, usually 15 to 60 words. `SAY`, `SHOW` and `SRC` are required, each on one line.
- **SHOW:** Describe **synchronized** visual action (which code line highlights, which block fills, which number changes, or what concrete misconception breaks). Prefer full-canvas diagrams over cramped split layouts.
- **WRITE** (optional): key takeaways, separated by ` // `. Each is `Heading: fact | reason` (without a colon the whole part is the heading). In `L<N>.tsx`, route these to a bottom `Banner` (`banners: [...]`) for full-canvas scenes, to `pages: [...]` for exam cheat-card slides, or `inPicture` when already drawn. All `WRITE` items are also exported to `<video>_notes.md` with their exact timestamps.
- **TRAP** (optional): misconception alert `Naive guess | Reality / why it fails` (separated by ` // ` if multiple). Exported to `<video>_notes.md` under *Misconception Traps*.
- **RECALL** (optional): self-test / Feynman prompt `Question | Answer` (separated by ` // ` if multiple). Exported into `<video>_notes.md` with collapsible answers so learners can practice active retrieval after watching.
- **PAUSE** (optional): seconds of silence after the beat, to predict, diagnose a failure, or copy. After a question or misconception trap, put the answer and its `WRITE` in the *next* beat so they appear once the viewer has thought.
- **SRC:** a page of the materials, a letter from the source list, or `"added"` for your own example.
- Sections after the script, such as `# Sources`, use a single `#`.

Sentences end at `.`, `?`, `!` or `:` followed by a space. Each one gets a start time, and the drawings follow those times. So write abbreviations without a full stop (`"versus"`, `"Doctor"`), and use a colon only where a short pause sounds right.

Write for the ear: contractions, short sentences beside longer ones, concrete numbers, questions the viewer would ask, one idea per sentence. The voice reads money in `₹ $ £ €`, years after words like `"in"` and `"since"`, and references such as `2(h)`. Put other symbols and formulas in words in `SAY`, and in symbols in `WRITE` / `SHOW`.
