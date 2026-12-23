"""Start a video: its folder in videos/ and its code folder in studio/src/. Run it again after the script is written to add new chapters.
Usage: new_video.py <video>   (small letters, digits and dashes, such as contract-law)
Existing files are never overwritten, except studio/src/<video>/index.tsx, which only lists the chapters."""
import re, sys
from common import ROOT, STUDIO
if len(sys.argv) != 2 or not re.fullmatch(r"[a-z][a-z0-9-]*", sys.argv[1]) or sys.argv[1] == "story": sys.exit(__doc__)
v = sys.argv[1]; d, src = ROOT / "videos" / v, STUDIO / "src" / v
(d / "materials").mkdir(parents=True, exist_ok=True); (d / "renders").mkdir(exist_ok=True)
def new(f, text):
    if not f.exists(): f.write_text(text, encoding="utf-8"); print("made", f.relative_to(ROOT))
new(d / "status.md", f"""# Status of {v}
- [ ] Brief agreed (`brief.md`)
- [ ] Topic map (`01_topic_map.md`)
- [ ] Stop 1: topic map approved
- [ ] Script (`02_script.md`), facts checked
- [ ] First review applied
- [ ] Last review applied
- [ ] Stop 2: script approved
- [ ] Voice and look chosen
- [ ] Sample chapter
- [ ] Stop 3: sample chapter approved
- [ ] All chapters recorded, drawn and seen in stills
- [ ] Rendered, joined and checked
- [ ] Stop 4: final video approved
""")
if not (d / "02_script.md").exists(): sys.exit(print("Next: the brief, the topic map and the script. Then run this again.") or 0)
names = re.findall(r"^## \d+\. (.+)$", (d / "02_script.md").read_text(encoding="utf-8"), flags=re.M)
src.mkdir(exist_ok=True)
rows = "\n".join(f'  ["{n.replace(chr(34), chr(39))}", "The question this chapter answers?"],' for n in names)
new(src / "Kit.tsx", f"""import facts from "../../public/{v}/facts.json";
import {{ Chapter, storyKit }} from "../story/Kit";

/** Short name (under 20 letters) and question of each chapter, for the map between chapters. */
export const CHAPTERS: Chapter[] = [
{rows}
];
export const {{ STOPS, Path, chapter, scenes }} = storyKit("{v}", facts, CHAPTERS);
""")
have = [i + 1 for i in range(len(names)) if (src / f"L{i + 1}.tsx").exists()]
(src / "index.tsx").write_text('import { registerRoot } from "remotion";\nimport { chapters } from "../story/Kit";\n' + "".join(f'import {{ L{n} }} from "./L{n}";\n' for n in have)
    + "\n/** Made by tools/new_video.py from the chapter files that exist. */\nregisterRoot(chapters({ " + ", ".join(f"ch{n}: L{n}" for n in have) + " }));\n", encoding="utf-8")
print(f"{len(names)} chapters in the script, {len(have)} drawn" + ("" if len(have) == len(names) else f"; draw the others as studio/src/{v}/L<N>.tsx, then run this again"))
