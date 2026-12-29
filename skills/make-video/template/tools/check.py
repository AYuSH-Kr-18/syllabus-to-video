"""Type check, bundle, check layout/overlaps across beats, and optionally make contact sheets.
Usage: check.py <video> ["5 5.1 5.7@0.2" "6" ...]
Without chapters it checks types, bundles, and runs automated overlap checks on all drawn chapters.
With chapter arguments ("5" or "5 5.1 5.7@0.2"), it also saves 2x3 contact sheets in studio/out/<video>/stills-<chapter>/."""
import json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from common import FPS, GAP, LEAD, LEAD_FIRST, OUT, SETTINGS, STUDIO, ensure_node_link, gl_mode, limit, remotion, script, timings

v = sys.argv[1]; build = STUDIO / "build" / v; limit(); ensure_node_link()
args = [a for a in sys.argv[2:] if not a.startswith("--")]
bundle_only = "--bundle-only" in sys.argv[2:]

# Only this video's types: another one may be half finished
STUDIO.joinpath("build").mkdir(exist_ok=True); types = STUDIO / "build" / f"tsconfig-{v}.json"
types.write_text(json.dumps({"extends": "../tsconfig.json", "include": [f"../src/{v}", "../src/story", "../src/*.ts"]}))
tsc_bin = STUDIO / "node_modules" / ".bin" / ("tsc.cmd" if os.name == "nt" else "tsc")
r = subprocess.run([str(tsc_bin) if tsc_bin.exists() else (shutil.which("npx") or "npx"), *([] if tsc_bin.exists() else ["tsc"]), "-p", str(types)], cwd=STUDIO, capture_output=True, text=True)
if r.returncode: sys.exit(r.stdout + r.stderr)
r = remotion("bundle", f"src/{v}/index.tsx", f"--out-dir={build}", "--log=error", capture_output=True, text=True)
if r.returncode or not (build / "index.html").exists(): sys.exit(f"Bundling failed:\n{r.stdout}{r.stderr}")
print("types and bundle: OK")
if bundle_only: sys.exit(0)

# Discover drawn chapters registered in src/<v>/index.tsx
idx = (STUDIO / "src" / v / "index.tsx").read_text(encoding="utf-8")
drawn = re.findall(r"ch(\d+)\s*:", idx)
if not drawn: drawn = [str(i + 1) for i in range(len(re.findall(r"^## \d+\. ", script(v), flags=re.M)))]

def beat_timeline(n):
    at = LEAD_FIRST if str(n) == "1" else LEAD
    out = {}
    order = []
    for b in timings(v, n):
        out[b["id"]] = b | {"start": at}
        order.append(b["id"])
        at += b["seconds"] + b["pause"] + GAP
    return out, order

def audit_frames_for(n):
    bt, order = beat_timeline(n)
    frames = []
    if int(n) >= 2:
        frames.append({"compId": f"ch{n}", "label": f"ch{n}:map", "frame": round(0.5 * FPS)})
    for bid in order:
        b = bt[bid]
        cands = [b["start"] + min(0.35, b["seconds"] * 0.2)]
        for c in b.get("cues", []):
            cands.append(b["start"] + min(c + 0.55, b["seconds"] - 0.08))
        cands.append(b["start"] + b["seconds"] * 0.92)
        if b["pause"] > 0:
            cands.append(b["start"] + b["seconds"] + min(1.0, b["pause"] * 0.5))
        kept = []
        for f in sorted(round(t * FPS) for t in cands):
            if not kept or f - kept[-1] >= 4:
                kept.append(f)
        for f in kept:
            frames.append({"compId": f"ch{n}", "label": bid, "frame": f})
    return bt, order, frames

frames, sheets = [], []
if not args:
    for n in drawn:
        if not (STUDIO / "public" / v / f"timings-{n}.json").exists(): continue
        _, _, af = audit_frames_for(n)
        frames.extend(af)
else:
    for a in args:
        n, *want = a.split()
        bt, order, af = audit_frames_for(n)
        d = OUT / v / f"stills-{n}"; shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True)
        want = [(w.split("@") + ["0.9"])[:2] for w in want] or [[b, "0.9"] for b in order]
        names = []
        seen_frames = {x["frame"] for x in af}
        frames.extend(af)
        for i, (b, share) in enumerate(want):
            if b not in bt: sys.exit(f"Chapter {n} has no beat {b}")
            fr = round((bt[b]["start"] + bt[b]["seconds"] * float(share)) * FPS)
            png = str(d / f"f-{i:02}.png")
            frames.append({"compId": f"ch{n}", "label": f"{b}@{share}", "frame": fr, "outPng": png, "noAudit": fr in seen_frames})
            names.append(f"{b}@{share}")
        sheets.append((n, d, names))

if frames:
    chs = sorted({f["compId"].replace("ch", "") for f in frames})
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as tf:
        json.dump({"studioDir": str(STUDIO), "buildDir": str(build), "subtitles": bool(SETTINGS.get("subtitles", True)), "gl": gl_mode(v, chs), "scale": 0.65, "frames": frames}, tf)
        spec_path = tf.name
    try:
        lc = subprocess.run(["node", str(Path(__file__).resolve().parent / "layout_check.cjs"), spec_path], cwd=STUDIO, capture_output=True, text=True)
    finally:
        Path(spec_path).unlink(missing_ok=True)
    for n, d, names in sheets:
        for s in range(0, len(names), 6):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-start_number", str(s), "-i", str(d / "f-%02d.png"), "-vf", "tile=2x3:padding=6:color=gray", "-frames:v", "1", str(d / f"sheet-{s // 6 + 1}.png")], check=True)
            print(d / f"sheet-{s // 6 + 1}.png", " ".join(names[s:s + 6]))
    if lc.returncode != 0:
        try:
            data = json.loads(lc.stdout)
            print(f"layout check FAILED ({len(data['errors'])} issues):", file=sys.stderr)
            for err in data["errors"][:60]:
                print(" -", err, file=sys.stderr)
            if len(data["errors"]) > 60:
                print(f" ... and {len(data['errors']) - 60} more", file=sys.stderr)
        except Exception:
            print(lc.stdout, lc.stderr, file=sys.stderr)
        sys.exit(1)
    print(f"layout check: OK ({len(frames)} frames across {len({f['compId'] for f in frames})} chapters)")
