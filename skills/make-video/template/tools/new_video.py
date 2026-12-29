"""Start or register a video:
  new_video.py <video> --out <output_dir> [--keep video|video+notes|all]   make a clean temp workspace at <output_dir>/.make-video-tmp-<video>/
  new_video.py <video>                                                       register script chapters into Kit.tsx & index.tsx inside the workspace
  new_video.py --list                                                        show unfinished workspaces from the shared index
Existing files are never overwritten, except studio/src/<video>/index.tsx, which only lists the chapters."""
import argparse, json, os, re, shutil, subprocess, sys
from pathlib import Path
from common import CACHE, NODE_ROOT, ROOT, STUDIO, WORKSPACES, ensure_node_link, register_workspace

p = argparse.ArgumentParser(add_help=False)
p.add_argument("video", nargs="?")
p.add_argument("--out")
p.add_argument("--keep", choices=("video", "video+notes", "all"), default="video")
p.add_argument("--list", action="store_true")
args, _ = p.parse_known_args()

if args.list:
    data = json.loads(WORKSPACES.read_text(encoding="utf-8")) if WORKSPACES.exists() else {}
    found = 0
    for name, wpath in list(data.items()):
        st = Path(wpath) / "videos" / name / "status.md"
        if st.exists():
            next_line = next((l for l in st.read_text(encoding="utf-8").splitlines() if l.startswith("- [ ]")), "Done")
            print(f"{name:24} {wpath}  ({next_line})")
            found += 1
    if not found: print("No open workspaces found.")
    sys.exit(0)

if not args.video or not re.fullmatch(r"[a-z][a-z0-9-]*", args.video) or args.video == "story":
    sys.exit(__doc__)
v = args.video

def init_status(work_root):
    d = work_root / "videos" / v
    (d / "materials").mkdir(parents=True, exist_ok=True)
    if not args.out: (d / "renders").mkdir(exist_ok=True)
    sf = d / "status.md"
    if not sf.exists():
        sf.write_text(f"""# Status of {v}
- [ ] Brief agreed (`brief.md`, `"mode"`, `"goal"`, `"output_dir"`, `"keep"` in `settings.json`)
- [ ] Topic map (`01_topic_map.md` — connected causal chain)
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
- [ ] Stop 4: final video approved & temporary files cleaned up
""", encoding="utf-8")
        print("made", sf.relative_to(work_root))

if args.out:
    out = Path(args.out).expanduser().resolve()
    out.mkdir(parents=True, exist_ok=True)
    work = out / f".make-video-tmp-{v}"
    skip = {".voice", "node_modules", "build", "out", "renders", "__pycache__", "benchmark.json", ".git", ".remotion"}
    def ignore(src, names):
        rel = Path(src).relative_to(ROOT)
        bad = {n for n in names if n in skip or n.startswith("tmp-") or (rel.parts[:2] == ("studio", "public") and len(rel.parts) == 3 and rel.parts[2] != "sfx" and n.endswith(".wav"))}
        if rel == Path("videos"):
            bad |= {n for n in names if n != "example"}
        if rel == Path("studio/src"):
            bad |= {n for n in names if n not in ("story", "example", "lib.ts")}
        return bad
    if not work.exists():
        shutil.copytree(ROOT, work, ignore=ignore, dirs_exist_ok=True)
    sfile = work / "settings.json"
    cfg = json.loads(sfile.read_text(encoding="utf-8"))
    cfg["output_dir"] = str(out)
    cfg["keep"] = args.keep
    sfile.write_text(json.dumps(cfg, indent=2) + "\n", encoding="utf-8")
    init_status(work)
    CACHE.mkdir(parents=True, exist_ok=True)
    data = json.loads(WORKSPACES.read_text(encoding="utf-8")) if WORKSPACES.exists() else {}
    data[v] = str(work)
    WORKSPACES.write_text(json.dumps(data, indent=1), encoding="utf-8")
    # Link shared cached node_modules right away if already installed
    target_nm = NODE_ROOT / "node_modules"
    link_nm = work / "studio" / "node_modules"
    if target_nm.exists() and not link_nm.exists():
        try: os.symlink(target_nm, link_nm, target_is_directory=True)
        except OSError:
            if os.name == "nt": subprocess.run(["cmd", "/c", "mklink", "/J", str(link_nm), str(target_nm)], check=True)
    print(f"Temp workspace: {work}\nFinal output:   {out / (v + '.mp4')}")
    sys.exit(0)

ensure_node_link()
init_status(ROOT)
register_workspace(v)
d, src = ROOT / "videos" / v, STUDIO / "src" / v
if not (d / "02_script.md").exists():
    sys.exit(print("Next: the brief, the topic map and the script. Then run this again.") or 0)

names = re.findall(r"^## \d+\. (.+)$", (d / "02_script.md").read_text(encoding="utf-8"), flags=re.M)
src.mkdir(exist_ok=True)
rows = "\n".join(f'  ["{n.replace(chr(34), chr(39))}", "The question this chapter answers?", "1. Driving question grouping these chapters"],' for n in names)
kit = src / "Kit.tsx"
if not kit.exists():
    kit.write_text(f"""import facts from "../../public/{v}/facts.json";
import {{ Chapter, storyKit }} from "../story/Kit";

/** [name (<=20 chars), question, driving group question, optional short tag] for the connected Causal Question Map. */
export const CHAPTERS: Chapter[] = [
{rows}
];
export const {{ STOPS, Path, chapter, scenes }} = storyKit("{v}", facts, CHAPTERS);
""", encoding="utf-8")
    print("made", kit.relative_to(ROOT))
have = [i + 1 for i in range(len(names)) if (src / f"L{i + 1}.tsx").exists()]
(src / "index.tsx").write_text('import { registerRoot } from "remotion";\nimport { chapters } from "../story/Kit";\n' + "".join(f'import {{ L{n} }} from "./L{n}";\n' for n in have)
    + "\n/** Made by tools/new_video.py from the chapter files that exist. */\nregisterRoot(chapters({ " + ", ".join(f"ch{n}: L{n}" for n in have) + " }));\n", encoding="utf-8")
print(f"{len(names)} chapters in the script, {len(have)} drawn" + ("" if len(have) == len(names) else f"; draw the others as studio/src/{v}/L<N>.tsx, then run this again"))
