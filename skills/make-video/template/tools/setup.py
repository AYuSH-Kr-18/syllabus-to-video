"""Look at this computer, install what is missing, and measure how fast it makes videos.
Usage: setup.py check               what this computer has, what is missing, what an install downloads. Changes nothing.
       setup.py install [--yes]     install the voice and the studio inside this project folder
       setup.py benchmark           make the one-minute example for real and time every step
       setup.py estimate <minutes>  how long a video of that length should take here
Undo an install: delete .voice/, studio/node_modules/ and studio/build/. The download caches of uv and npm stay in your
home folder, as with any project; "uv cache prune" and "npm cache verify" tidy them."""
import hashlib, json, os, platform, re, shutil, subprocess, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from common import PYTHON, ROOT, SETTINGS, STUDIO, VOICE, cores, memory_gb, remotion, timings

MODEL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = {"kokoro-v1.0.onnx": ("7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5", 326), "voices-v1.0.bin": ("bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d", 28)}
PACKAGES = ["kokoro-onnx==0.6.1", "soundfile==0.14.0"]
BENCH = ROOT / "benchmark.json"
# Written last by each installer, so a download that was cut off does not count as installed
ENGINE, NODE, BROWSER = VOICE / "engine-installed", STUDIO / "node_modules/.package-lock.json", STUDIO / "node_modules/.browser-installed"
# Measured once while a 39.6-minute video was made with this workflow, all chapters included
TOKENS_PER_MINUTE, CLAUDE_SECONDS_PER_MINUTE, BEATS_PER_MINUTE = 5800, 105, 3

def out_of(*cmd):
    try: return subprocess.run(cmd, capture_output=True, text=True, timeout=20).stdout.strip()
    except (OSError, subprocess.TimeoutExpired): return ""

def processor():
    if platform.system() == "Linux":
        m = re.search(r"model name\s*: (.*)", open("/proc/cpuinfo").read()); return m[1] if m else platform.machine()
    return out_of("sysctl", "-n", "machdep.cpu.brand_string") or platform.processor() or platform.machine()

def voice_python():
    """Kokoro needs Python 3.10 to 3.13. uv can fetch one; otherwise a suitable one must be installed."""
    if shutil.which("uv"): return ["uv"]
    for p in ("python3.12", "python3.13", "python3.11", "python3.10", "python3", "python"):
        if shutil.which(p) and re.match(r"3\.1[0-3]$", out_of(p, "-c", "import sys;print('%d.%d'%sys.version_info[:2])")): return [p]

def missing_tools():
    need, node = [], re.match(r"v(\d+)", out_of("node", "--version"))
    if not node or int(node[1]) < 18: need.append("Node.js 18 or newer (nodejs.org)")
    if not shutil.which("npm"): need.append("npm (comes with Node.js; some Linux systems package it separately)")
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"): need.append("ffmpeg (ffmpeg.org, or your package manager)")
    if not voice_python(): need.append("uv (docs.astral.sh/uv), or Python 3.10 to 3.13")
    return need

def to_install():
    """(what, download MB, disk MB) for each part that is not there yet."""
    parts = []
    if not ENGINE.exists(): parts.append(("voice engine (Python and its packages)", 100, 225))
    for f, (_, mb) in FILES.items():
        if not (VOICE / f).exists(): parts.append((f"voice model {f}", mb, mb))
    if not NODE.exists(): parts.append(("Remotion and its packages", 75, 300))
    if not BROWSER.exists(): parts.append(("the browser Remotion draws with", 110, 245))
    return parts

def check():
    use = cores(); gpu = out_of("nvidia-smi", "--query-gpu=name", "--format=csv,noheader")
    print(f"System      {platform.system()} {platform.machine()}" + ("" if platform.system() == "Linux" else "   (this workflow was only tested on Linux)"))
    print(f"Processor   {processor()}, {os.cpu_count()} threads; rendering will use {len(use)}")
    print(f"Memory      {memory_gb():.0f} GB" if memory_gb() else "Memory      unknown")
    print(f"Graphics    {gpu or 'no NVIDIA card found'}   (it can only speed up saving the video; pictures are drawn by the processor)")
    print(f"Free space  {shutil.disk_usage(ROOT).free / 1e9:.0f} GB")
    print(f"Gemini CLI  {'found' if shutil.which('agy') or shutil.which('gemini') else 'not found (optional)'}")
    need, parts = missing_tools(), to_install()
    print("Missing     " + ("; ".join(need) if need else "nothing"))
    for what, down, disk in parts: print(f"To install  {what}: about {down} MB download, {disk} MB on disk")
    if parts: print(f"Total       about {sum(p[1] for p in parts)} MB download, {sum(p[2] for p in parts)} MB on disk, all inside {ROOT}; working files add about 250 MB")
    else: print("To install  nothing: everything is here")
    print("Speed       " + ("measured, see: setup.py estimate <minutes>" if BENCH.exists() else "not measured yet: setup.py benchmark"))

def fetch(name, sha):
    """Download one file. A dropped connection is tried again, continuing where it stopped."""
    part = VOICE / (name + ".part"); print("downloading", name, flush=True)
    for tries in range(5):
        have = part.stat().st_size if part.exists() else 0
        try:
            with urllib.request.urlopen(urllib.request.Request(MODEL + name, headers={"Range": f"bytes={have}-"} if have else {}), timeout=30) as r:
                if r.status != 206: have = 0  # the server starts from the beginning
                size = have + int(r.headers.get("Content-Length") or 0); told = have * 4 // max(size, 1)
                with open(part, "ab" if have else "wb") as f:
                    while block := r.read(1 << 18):
                        f.write(block); have += len(block)
                        if have * 4 // size > told: told = have * 4 // size; print(f"  {name}: {told * 25}%", flush=True)
            if have >= size: break
        except urllib.error.HTTPError as e:
            if e.code == 416: break  # already complete
            if tries == 4: raise
        except OSError:
            if tries == 4: raise
        print(f"  {name}: connection lost, trying again", flush=True); time.sleep(2 * tries + 1)
    h = hashlib.sha256()
    with open(part, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""): h.update(block)
    if h.hexdigest() != sha: part.unlink(); raise RuntimeError(f"{name} arrived damaged or changed, so it was thrown away")
    part.replace(VOICE / name)

def install():
    need = missing_tools()
    if need: sys.exit("Install these first, then run this again:\n- " + "\n- ".join(need))
    if not to_install(): return print("Everything is installed.")
    if "--yes" not in sys.argv:
        check()
        if input("Install this? [y/N] ").strip().lower() != "y": return print("Nothing was installed.")
    VOICE.mkdir(exist_ok=True); run = lambda *a, **k: subprocess.run(list(map(str, a)), check=True, **k)
    os.environ["UV_PYTHON_INSTALL_DIR"] = str(VOICE / "python")  # keep uv's Python in this project too
    def engine():
        if ENGINE.exists(): return
        p, new = voice_python(), VOICE / "venv"
        shutil.rmtree(new, ignore_errors=True)
        if p == ["uv"]: run("uv", "venv", "-q", "--python", "3.12", new); run("uv", "pip", "install", "-q", "--python", PYTHON, *PACKAGES)
        else: run(*p, "-m", "venv", new); run(PYTHON, "-m", "pip", "install", "-q", *PACKAGES)
        ENGINE.touch(); print("voice engine: done", flush=True)
    def model():
        for f, (sha, _) in FILES.items():
            if not (VOICE / f).exists(): fetch(f, sha)
        print("voice model: done", flush=True)
    def studio():
        if not NODE.exists(): run(shutil.which("npm"), "ci", "--no-fund", "--no-audit", "--loglevel=error", cwd=STUDIO)
        if remotion("browser", "ensure", "--log=error").returncode: raise RuntimeError("the browser download failed")
        BROWSER.touch()
        print("studio and browser: done", flush=True)
    print("Downloading. This takes a few minutes on a fast connection and much longer on a slow one.", flush=True)
    with ThreadPoolExecutor(3) as p: jobs = [p.submit(x) for x in (engine, model, studio)]
    failed = [str(j.exception()) for j in jobs if j.exception()]
    if failed: sys.exit("Not finished. What did download is kept; run this again.\n- " + "\n- ".join(failed))
    print("Installed. Next: setup.py benchmark")

def benchmark():
    """Every step of the example, timed. Rates are seconds of work per second of video, except for stills."""
    if to_install(): sys.exit("Install first: setup.py install")
    def step(*a):
        t = time.time(); r = subprocess.run([sys.executable, str(ROOT / "tools" / a[0]), *a[1:]], capture_output=True, text=True)
        if r.returncode: sys.exit(f"{a[0]} failed:\n{r.stdout}{r.stderr}")
        print(f"{a[0]:16} {time.time() - t:5.1f} s", flush=True); return time.time() - t
    say = step("say.py", "example"); step("facts.py", "example")
    bundle = step("check.py", "example"); stills = step("check.py", "example", "1", "2") - bundle
    render = step("render.py", "example"); join = step("assemble.py", "example") + step("check_video.py", "example")
    beats = [b for c in (1, 2) for b in timings("example", c)]; speech = sum(b["seconds"] for b in beats)
    length = float(out_of("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ROOT / "videos/example/renders/example.mp4")))
    BENCH.write_text(json.dumps({"voice": say / speech, "bundle": bundle, "still": max(0.2, stills / len(beats)), "render": render / length, "join": join / length}, indent=1))
    print(f"\nThe example is {length:.0f} s long: videos/example/renders/example.mp4"); estimate(10)

def clock(s): return f"{s:.0f} s" if s < 90 else f"{s / 60:.0f} min" if s < 5400 else f"{s / 3600:.1f} h"

def estimate(minutes):
    if not BENCH.exists(): sys.exit("Not measured yet: setup.py benchmark")
    b, s = json.loads(BENCH.read_text()), minutes * 60
    parts = {"voice": b["voice"] * s * 0.85, "check pictures": b["bundle"] * max(2, minutes / 5) + b["still"] * BEATS_PER_MINUTE * minutes * 1.5, "rendering": b["render"] * s, "joining and checks": b["join"] * s}
    total = sum(parts.values())
    print(f"A {minutes:g}-minute video on this computer:")
    for k, x in parts.items(): print(f"  {k:19} about {clock(x)}")
    print(f"  computer time in all {clock(total * 0.8)} to {clock(total * 1.6)}, the higher end if chapters are rendered again after changes")
    work = minutes * CLAUDE_SECONDS_PER_MINUTE
    print(f"  Claude's own work    about {clock(work)} to {clock(work * 2)} and {minutes * TOKENS_PER_MINUTE / 1000:.0f} thousand output tokens, plus what it reads (from one 40-minute video, so a rough guide)")
    print(f"  finished file about {minutes * 5.5 * (1 if SETTINGS['height'] == 1080 else 0.5):.0f} MB")

if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "check"
    if what == "estimate": estimate(float(sys.argv[2]))
    elif what in ("check", "install", "benchmark"): globals()[what]()
    else: sys.exit(__doc__)
