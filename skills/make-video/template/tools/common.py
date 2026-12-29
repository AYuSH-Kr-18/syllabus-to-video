"""Shared by the other tools: paths, shared machine cache, settings, and CPU/GPU limits."""
import json, os, platform, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STUDIO, PUBLIC, OUT = ROOT / "studio", ROOT / "studio/public", ROOT / "studio/out"
CACHE = Path(os.environ.get("MAKE_VIDEO_CACHE") or (Path.home() / ".cache" / "make-video"))
VOICE = ROOT / ".voice" if (ROOT / ".voice").exists() else CACHE / "voice"  # shared machine cache unless local .voice exists
PYTHON = VOICE / ("venv/Scripts/python.exe" if os.name == "nt" else "venv/bin/python")
NODE_ROOT = STUDIO if (STUDIO / "node_modules").exists() and not (STUDIO / "node_modules").is_symlink() else CACHE / "studio"
BENCH = ROOT / "benchmark.json" if (ROOT / "benchmark.json").exists() else CACHE / "benchmark.json"
PREFS = CACHE / "preferences.md" if (CACHE / "preferences.md").exists() else ROOT / "preferences.md"
WORKSPACES = CACHE / "workspaces.json"
LEAD, LEAD_FIRST, GAP, FPS = 3.4, 0.8, 0.6, 30  # must match studio/src/lib.ts
SETTINGS = json.loads((ROOT / "settings.json").read_text(encoding="utf-8"))
SCALE = SETTINGS["height"] / 1080

def ensure_node_link():
    """Symlink studio/node_modules to the shared cached install when not installed locally."""
    link, target = STUDIO / "node_modules", NODE_ROOT / "node_modules"
    if link == target or not target.exists(): return
    if link.is_symlink():
        try:
            if link.resolve() == target.resolve(): return
        except OSError: pass
        link.unlink()
    elif link.exists():
        return
    try:
        os.symlink(target, link, target_is_directory=True)
    except OSError:
        if os.name == "nt":
            subprocess.run(["cmd", "/c", "mklink", "/J", str(link), str(target)], check=True)
        else:
            raise

def video(name):
    d = ROOT / "videos" / name
    if not (d / "02_script.md").exists(): sys.exit(f"No script at {d / '02_script.md'}")
    return d

def output_dir():
    raw = (SETTINGS.get("output_dir") or "").strip()
    return Path(raw).expanduser().resolve() if raw else None

def final_video(name):
    out = output_dir() if name != "example" else None
    return (out / f"{name}.mp4") if out else (video(name) / "renders" / f"{name}.mp4")

def register_workspace(name):
    CACHE.mkdir(parents=True, exist_ok=True)
    data = json.loads(WORKSPACES.read_text(encoding="utf-8")) if WORKSPACES.exists() else {}
    data[name] = str(ROOT)
    WORKSPACES.write_text(json.dumps(data, indent=1), encoding="utf-8")

def unregister_workspace(name):
    if not WORKSPACES.exists(): return
    try: data = json.loads(WORKSPACES.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError): return
    if name in data and Path(data[name]) == ROOT:
        del data[name]
        WORKSPACES.write_text(json.dumps(data, indent=1), encoding="utf-8")

def script(name): return (video(name) / "02_script.md").read_text(encoding="utf-8")
def timings(name, n): return json.loads((PUBLIC / name / f"timings-{n}.json").read_text(encoding="utf-8"))

def remotion(*args, **kw):
    """Run Remotion from studio/."""
    ensure_node_link()
    bin_path = STUDIO / "node_modules" / ".bin" / ("remotion.cmd" if os.name == "nt" else "remotion")
    cmd = [str(bin_path)] if bin_path.exists() else [shutil.which("npx") or "npx", "remotion"]
    return subprocess.run([*cmd, *map(str, args)], cwd=STUDIO, **kw)

def has_3d(v, chs=None):
    src = STUDIO / "src" / v
    files = [src / f"L{c}.tsx" for c in chs] if chs else list(src.glob("L*.tsx"))
    return any(f.exists() and ("Scene3D" in f.read_text(encoding="utf-8") or "../story/Three" in f.read_text(encoding="utf-8")) for f in files)

def detected_gl():
    if SETTINGS.get("gl"): return SETTINGS["gl"]
    sysname = platform.system()
    if sysname == "Linux":
        has_vk = Path("/dev/dri/renderD128").exists() and (shutil.which("nvidia-smi") or Path("/usr/share/vulkan/icd.d").exists() or Path("/etc/vulkan/icd.d").exists())
        return "vulkan" if has_vk else None
    if sysname in ("Darwin", "Windows"):
        return "angle"
    return None

def gl_mode(v=None, chs=None):
    mode = SETTINGS.get("gpu", "auto")
    if mode is False or mode == "false": return None
    if mode is True or mode == "true": return detected_gl()
    return detected_gl() if (v and has_3d(v, chs)) else None

def memory_gb():
    try: return os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") / 2**30
    except (AttributeError, ValueError, OSError): return 0

def cores():
    """Threads this program may use. In "cool" mode that is two thirds of them, the slower and cooler ones first."""
    try: every = sorted(os.sched_getaffinity(0))
    except AttributeError: every = list(range(os.cpu_count() or 2))
    if not SETTINGS["cool"]: return every
    def speed(c):
        try: return int(Path(f"/sys/devices/system/cpu/cpu{c}/cpufreq/cpuinfo_max_freq").read_text())
        except (OSError, ValueError): return 0
    return sorted(sorted(every, key=lambda c: (speed(c), c))[:max(2, len(every) * 2 // 3)])

def limit():
    """Keep this program and everything it starts on cores(). Returns (chapters at once, browser tabs per chapter)."""
    use = cores()
    if hasattr(os, "sched_setaffinity"): os.sched_setaffinity(0, use)
    if SETTINGS["cool"] and hasattr(os, "nice"): os.nice(5)
    together = 2 if len(use) >= 8 and (memory_gb() >= 12 or not memory_gb()) else 1
    return together, max(1, min(8, len(use) // 2 + 1 if together == 2 else len(use) - 1))
