"""Type check and bundle a video, then make contact sheets of its beats in studio/out/<video>/stills-<chapter>/.
Usage: check.py <video> ["5 5.1 5.7@0.2" "6" ...]
Each quoted argument is a chapter and, optionally, some of its beats (default: all). 5.7@0.2 is 20% into beat 5.7;
the default is 90%, and more than 1 is inside the pause after it. Without chapters it only checks and bundles."""
import json, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from common import FPS, GAP, LEAD, LEAD_FIRST, OUT, STUDIO, limit, remotion, timings
v = sys.argv[1]; build = STUDIO / "build" / v; limit()

# Only this video's types: another one may be half finished
STUDIO.joinpath("build").mkdir(exist_ok=True); types = STUDIO / "build" / f"tsconfig-{v}.json"
types.write_text(json.dumps({"extends": "../tsconfig.json", "include": [f"../src/{v}", "../src/story", "../src/*.ts"]}))
r = subprocess.run([shutil.which("npx") or "npx", "tsc", "-p", str(types)], cwd=STUDIO, capture_output=True, text=True)
if r.returncode: sys.exit(r.stdout + r.stderr)
r = remotion("bundle", f"src/{v}/index.tsx", f"--out-dir={build}", "--log=error", capture_output=True, text=True)
if r.returncode or not (build / "index.html").exists(): sys.exit(f"Bundling failed:\n{r.stdout}{r.stderr}")
print("types and bundle: OK")

shots, sheets = [], []
for a in sys.argv[2:]:
    n, *want = a.split(); at = LEAD_FIRST if n == "1" else LEAD; beat = {}
    for b in timings(v, n): beat[b["id"]] = (at, b["seconds"]); at += b["seconds"] + b["pause"] + GAP
    d = OUT / v / f"stills-{n}"; shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True)
    want = [(w.split("@") + ["0.9"])[:2] for w in want] or [[b, "0.9"] for b in beat]
    for i, (b, share) in enumerate(want):
        if b not in beat: sys.exit(f"Chapter {n} has no beat {b}")
        shots.append((n, b, d / f"f-{i:02}.png", round((beat[b][0] + beat[b][1] * float(share)) * FPS)))
    sheets.append((n, d, [f"{b}@{s}" for b, s in want]))

def shot(s):
    n, b, file, frame = s
    r = remotion("still", build, f"ch{n}", file, f"--frame={frame}", "--scale=0.5", "--log=error", capture_output=True, text=True)
    return "" if r.returncode == 0 else f"{b}: {(r.stderr + r.stdout)[-800:]}"
if shots:
    first = shot(shots[0])  # alone, so a mistake in the code shows once and not many times
    if first: sys.exit(first)
    with ThreadPoolExecutor(4) as p: bad = [e for e in p.map(shot, shots[1:]) if e]
    if bad: sys.exit("\n".join(bad))
for n, d, names in sheets:
    for s in range(0, len(names), 6):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-start_number", str(s), "-i", str(d / "f-%02d.png"), "-vf", "tile=2x3:padding=6:color=gray", "-frames:v", "1", str(d / f"sheet-{s // 6 + 1}.png")], check=True)
        print(d / f"sheet-{s // 6 + 1}.png", " ".join(names[s:s + 6]))
