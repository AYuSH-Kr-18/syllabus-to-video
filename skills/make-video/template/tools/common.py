"""Shared by the other tools: paths, the user's settings, and how hard this computer may work."""
import json, os, platform, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STUDIO, PUBLIC, OUT = ROOT / "studio", ROOT / "studio/public", ROOT / "studio/out"
VOICE = ROOT / ".voice"  # Python environment and voice model, made by setup.py
PYTHON = VOICE / ("venv/Scripts/python.exe" if os.name == "nt" else "venv/bin/python")
LEAD, LEAD_FIRST, GAP, FPS = 3.4, 0.8, 0.6, 30  # must match studio/src/lib.ts
SETTINGS = json.loads((ROOT / "settings.json").read_text(encoding="utf-8"))
SCALE = SETTINGS["height"] / 1080

def video(name):
    d = ROOT / "videos" / name
    if not (d / "02_script.md").exists(): sys.exit(f"No script at {d / '02_script.md'}")
    return d

def script(name): return (video(name) / "02_script.md").read_text(encoding="utf-8")
def timings(name, n): return json.loads((PUBLIC / name / f"timings-{n}.json").read_text(encoding="utf-8"))

def remotion(*args, **kw):
    """Run Remotion from studio/."""
    return subprocess.run([shutil.which("npx") or "npx", "remotion", *map(str, args)], cwd=STUDIO, **kw)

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
