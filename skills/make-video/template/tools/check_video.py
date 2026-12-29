"""Check a finished video: decoding, loudness, chapters, subtitles, and pictures that stay almost empty.
Usage: check_video.py <video>"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from common import SETTINGS, final_video, limit, video
limit(); name = sys.argv[1]; v = str(final_video(name)); W, H = 96, 46
clock = lambda s: f"{int(s // 60):02}:{s % 60:04.1f}"

def picture():
    r = subprocess.run(["ffmpeg", "-v", "error", "-hwaccel", "auto", "-i", v, "-vf", f"fps=2,crop=iw:ih*0.85:0:ih*0.148,scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True)
    p, out = r.stdout, [f"decode errors: {r.stderr.decode()[:300] or 'none'}"]; n = len(p) // (W * H)
    ink = []
    for i in range(n):
        f = p[i * W * H:(i + 1) * W * H]; bg = max(set(f), key=f.count); ink.append(sum(abs(x - bg) > 8 for x in f) / (W * H))
    i = 0
    while i < n:
        j = i
        while j < n and ink[j] < .03: j += 1
        if j - i >= 5: out.append(f"almost empty: {clock(i / 2)} for {(j - i) / 2} s")
        i = max(j, i + 1)
    return out

def sound():
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", v, "-map", "0:a", "-af", "silencedetect=n=-45dB:d=2.6,ebur128=peak=true:framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    quiet = [f"{clock(float(e) - float(d))} ({float(d):.1f} s)" for e, d in re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", log)]
    level, peak = re.findall(r"I: +(-?[\d.]+) LUFS", log)[-1], re.findall(r"Peak: +(-?[\d.]+)", log)[-1]
    return [f"loudness {level} LUFS (want -16), peak {peak} dB (want at most -1.5)", "silences: " + (", ".join(quiet) or "none")]

def subtitles():
    if not SETTINGS["subtitles"]: return ["subtitles are off"]
    srt = video(name) / "renders" / f"{name}.srt"
    txt = srt.read_text(encoding="utf-8") if srt.exists() else subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-map", "0:s:0", "-f", "srt", "-"], capture_output=True, text=True, check=True).stdout
    s = lambda x: sum(float(a) * m for a, m in zip(x.replace(",", ".").split(":"), (3600, 60, 1)))
    c = [(s(a), s(b)) for a, b in re.findall(r"(\S+) --> (\S+)", txt)]
    return [f"{len(c)} subtitles, {sum(c[i][1] > c[i + 1][0] + .002 for i in range(len(c) - 1))} overlaps, {sum(b <= a for a, b in c)} with no length, last ends {clock(c[-1][1])}"]

i = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_chapters", "-of", "json", v], capture_output=True, text=True).stdout)
print(", ".join(f"{s['codec_type']} {float(s.get('duration') or 0):.1f} s" for s in i["streams"]), "|", len(i["chapters"]), "chapters")
with ThreadPoolExecutor(3) as p:
    for r in [p.submit(f) for f in (picture, sound, subtitles)]: print(*r.result(), sep="\n")
