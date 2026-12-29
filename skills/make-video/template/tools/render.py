"""Render chapters into studio/out/<video>/ch<N>.mp4. Run check.py first: it makes the bundle.
Usage: render.py <video> [chapter ...]   (default: every chapter)"""
import re, sys, time
from concurrent.futures import ThreadPoolExecutor
from common import OUT, SCALE, STUDIO, gl_mode, limit, remotion, script
v = sys.argv[1]; todo = sys.argv[2:] or [str(i + 1) for i in range(len(re.findall(r"^## \d+\. ", script(v), flags=re.M)))]
together, tabs = limit(); (OUT / v).mkdir(parents=True, exist_ok=True)

def render(n):
    t = time.time()
    gl = gl_mode(v, [n])
    extra = [f"--gl={gl}"] if gl else []
    r = remotion("render", STUDIO / "build" / v, f"ch{n}", OUT / v / f"ch{n}.mp4", "--hardware-acceleration=if-possible", *extra, f"--scale={SCALE}",
                 f"--video-bitrate={'8M' if SCALE == 1 else '4M'}", f"--concurrency={tabs}", "--log=error", capture_output=True, text=True)
    print(f"chapter {n}: " + (f"done in {time.time() - t:.0f} s" if r.returncode == 0 else f"FAILED\n{(r.stderr + r.stdout)[-1500:]}"), flush=True)
    return r.returncode == 0
with ThreadPoolExecutor(together) as p: ok = list(p.map(render, todo))
sys.exit(0 if all(ok) else 1)
