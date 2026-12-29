# Drawing chapters

Model to copy: `studio/src/example/L1.tsx` and `L2.tsx`.

## Set up the video's code
1. `python3 tools/new_video.py <video>` makes `studio/src/<video>/Kit.tsx` from the script's chapters. Fill in each chapter's question and `group` / `tag` (`[name, question, group, tag]`) across **all** modes so `<Path current={0} />` (and inter-chapter transitions) render the connected **Causal Question Map** with `→` chain arrows instead of isolated stops.
2. Check your chosen [`modes/<mode>.md`](modes/) for default look/widgets (`coding`, `hardware`, `finance`, `math`, `story`)—modes are soft defaults, so freely mix any component below when a chapter needs it.
3. `python3 tools/facts.py <video>` copies the script's `WRITE` lines to `facts.json`.
4. Write `studio/src/<video>/L<N>.tsx` for a chapter, exporting `L<N>`, then run `new_video.py` again to register it.

Run `facts.py` again when a `WRITE` line changes, and `say.py <video> <N>` when a `SAY` line changes.

## Canvas modes & safe zones (1920x1080)
- **Full-canvas mode (default):** Put beat IDs in `banners: [...]` inside `scenes(...)` so `WRITE` takeaways appear as a clean bottom `<Banner>` (`y=870`, shown from mid-beat by default for easy reading unless overridden in `when`) and the diagram gets the full width (`x` 90 to 1830, `y` 175 to 855). On each chapter's final Recap beat, draw a complete summary board (`TableBox` / `Facts` / key diagram) because `assemble.py` captures that beat as the chapter's visual frame for `<video>_notes.md`.
- **Split `Facts` mode (for exam cheat-card pages):** Put beat IDs in `pages: [[...]]`. Diagrams use `x` 90 to 1100, `y` 175 to 945; `Facts` fill `x` 1150 to 1840 above `y` 950.
- **Title bar:** `y` 54 to 150 (`header`, kept to 1 line).
- **Subtitle safe zone:** Keep text, `Card`, `CodeBox`, `Terminal`, `Banner`, and `Think` at or above `y` 955 (`y <= 855` for `Think`) when `subtitles` is true so `.srt` captions never overlap them. Put `<Ground y={860} />` when a caption sits below the ground.

## Timing & synchronized teaching visuals
- **Timing:** `on(i)` fades in at sentence `i` of the beat, counted from 0. Print each beat's sentences with their numbers first (`(?<=[.?!:])\s+`).
- **From the first second:** Keep the main system/objects visible when the beat begins; highlight only the active line/node (`Signaling`) and dim inactive context (`dim`).
- **Full-canvas toolkit (`studio/src/story/Draw.tsx` & `Three.tsx`):**
  - **Code & trace:** `<CodeBox>` and `<Terminal>` (omit `h` to auto-size!) support per-line `active` (amber highlight) and `dim` so code steps synchronously with data structures.
  - **Tables & charts (Finance / Math / Benchmarks):** `<TableBox>` (omit `h` to auto-size; supports `active`, `bad`, `dim`, `bold`, per-row `o` fade-in) and `<Chart2D>` (`line`, `area`, and grouped `bar` series with `zeroLine`, `markers`, custom `formatY`, and `progress` reveal).
  - **Data & hardware:** `<TokenRow>` (token chips + IDs/weights), `<BlockGrid>` (KV cache / memory blocks / shards), `<MetricBox>` (live ms / bytes / currency / counts), `<MeterBar>`, `<Server>`, `<DbCylinder>`, `<Packet>`, `<ContainerBox>`, `<EngineBot>`.
  - **3D scenes (`studio/src/story/Three.tsx`):** Use `<Scene3D x y w h camera lookAt labels build={...}>` when 3D spatial structure clarifies the idea (3D GPU/tensor meshes `addGrid3D`, hardware stacks `addNode3D("server"|"gpu"|"router"|"db"|"laptop"|"layer")`, vectors/axes `addAxes3D` + `addArrow3D`, traveling packets `addPacket3D`, `addMolecule3D`, `orbitCamera`). Keep text crisp via `labels` (2D HTML projected onto `[x, y, z]`) rather than 3D mesh text. `render.py` and `check.py` automatically engage GPU WebGL (`--gl=vulkan` / `--gl=angle`) when `gpu` is `"auto"` or `true`.
  - **Comparisons & callouts:** `<ColumnCard>` (side-by-side taxonomy inside `<Row>`, with `active`, `dim`, and `mystery` `?` mode), `<Callout>` (connected zoom-in modal), `<Banner>` (bottom key-idea strip).
- **Zero-overlap layout rules:**
  - Use `<Stack>` and `<Row>` (with `<FlowArrow>` and `<SvgBox area={bounds.*(0, 0, s)}>`), and omit `h` on `CodeBox`, `Terminal`, and `Card`.
  - Use `<Caption target={bounds.*(x, y, s)} side="bottom" | "top" gap={16}>` for labels near SVG props (`paper`, `lock`, `server`, `db`, `bot`, etc.).
  - Use `<Diamond>` + `box()` + `<Overlay><Connect from={a} fromSide="right" to={b} toSide="left" /></Overlay>` for flowcharts so arrows stay outside borders and above HTML cards.
  - For a character at a computer, use `<Who x={...} y={onGround(s, groundY)} s={s} who="mira" prop="laptop" />` rather than overlapping `<Who>` and `<Laptop>`.
  - When a label or shape intentionally sits *on top of* another custom shape, pass `overlapOk` / `data-overlap="ok"`.
- **Colour:** Use `S` for all colours (`storybook`, `night`, `slate`) and keep one consistent semantic meaning per colour across the whole video.

## Check
- `python3 tools/check.py <video>` checks TypeScript, bundles, and runs the Chromium DOM/SVG overlap, clipping, arrow-collision, and text-overflow audit across **every beat and chapter map** of every drawn chapter.
- `python3 tools/check.py <video> "5" "6"` runs the same audit **and** writes 2x3 contact sheets for every beat of chapters 5 and 6 in `studio/out/<video>/stills-<N>/` (add `5.7@0.2` etc. for mid-beat stages).
- Fix every reported layout issue and inspect every sheet before rendering.
