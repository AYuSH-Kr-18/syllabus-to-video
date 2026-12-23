"""Join a video's rendered chapters: even loudness, chapter markers, and a separate subtitle file.
Usage: assemble.py <video>   writes videos/<video>/renders/<video>.mp4 and .srt
The picture is copied, not encoded again. Chapter names come from the "## N. Name" lines in 02_script.md."""
import json, os, re, subprocess, sys, tempfile
from common import GAP, LEAD, LEAD_FIRST, OUT, SETTINGS, script, timings, video

LOUDNESS = "I=-16:TP=-1.5:LRA=11"
WIDTH = 42  # letters per subtitle line, two lines at most

def run(*a): return subprocess.run(a, capture_output=True, text=True, check=True, encoding="utf-8")

def video_seconds(f):
    s = json.loads(run("ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames,r_frame_rate", "-of", "json", f).stdout)["streams"][0]
    a, b = s["r_frame_rate"].split("/")
    return int(s["nb_frames"]) * int(b) / int(a)

def pieces(sentence):
    """Split a long sentence into parts that fit on two lines, at a comma when there is one."""
    n = -(-len(sentence) // (2 * WIDTH - 6))
    if n <= 1: return [sentence]
    goal, words, out, cur = len(sentence) / n, sentence.split(), [], ""
    for i, w in enumerate(words):
        cur = f"{cur} {w}".strip()
        left = len(" ".join(words[i + 1:]))
        room = len(cur) + 1 + (len(words[i + 1]) if i + 1 < len(words) else 0) > 2 * WIDTH - 6
        if left and (room or (len(cur) > 0.65 * goal and w[-1] in ",;:" and left > 12) or (len(cur) >= goal and left > 12)):
            out.append(cur); cur = ""
    return out + [cur] if cur else out

def two_lines(t):
    if len(t) <= WIDTH: return t
    spots = [m.start() for m in re.finditer(" ", t)]
    s = min(spots, key=lambda i: abs(i - len(t) / 2))
    return t[:s] + "\n" + t[s + 1:]

def stamp(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"

v = sys.argv[1]
names = re.findall(r"^## \d+\. (.+)$", script(v), flags=re.M)
files = [str(OUT / v / f"ch{i + 1}.mp4") for i in range(len(names))]
missing = [f for f in files if not os.path.exists(f)]
if missing: sys.exit(f"Not rendered yet: {', '.join(missing)}")
secs = [video_seconds(f) for f in files]
starts = [sum(secs[:i]) for i in range(len(secs))]

subs = []
for i, at in enumerate(starts):
    t = at + (LEAD if i else LEAD_FIRST)
    for b in timings(v, i + 1):
        lines = re.split(r"(?<=[.?!:।])\s+", b["text"])
        assert len(lines) == len(b["cues"]), b["id"]
        for j, s in enumerate(lines):
            a, z = b["cues"][j], b["cues"][j + 1] if j + 1 < len(lines) else b["seconds"]
            parts = pieces(s); size = sum(map(len, parts)); done = 0
            for p in parts:
                x = a + (z - a) * done / size; done += len(p)
                subs.append([t + x, t + a + (z - a) * done / size, p])
        t += b["seconds"] + b["pause"] + GAP
(video(v) / "renders").mkdir(exist_ok=True); out = str(video(v) / "renders" / v)
if SETTINGS["subtitles"]:
  with open(out + ".srt", "w", encoding="utf-8") as f:
    for i, (a, z, p) in enumerate(subs, 1): f.write(f"{i}\n{stamp(a)} --> {stamp(z)}\n{two_lines(p)}\n\n")

with tempfile.TemporaryDirectory() as d:
    open(d + "/list", "w", encoding="utf-8").write("".join(f"file '{f}'\n" for f in files))
    open(d + "/meta", "w", encoding="utf-8").write(";FFMETADATA1\n" + "".join(f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(a * 1000)}\nEND={round((a + s) * 1000)}\ntitle={n}\n" for a, s, n in zip(starts, secs, names)))
    # Each chapter's sound is cut or padded to exactly its picture, so nothing drifts over the whole video
    ins = [x for f in files for x in ("-i", f)]
    fit = "".join(f"[{i}:a]aresample=48000,apad,atrim=0:{s:.6f},asetpts=PTS-STARTPTS[a{i}];" for i, s in enumerate(secs)) + "".join(f"[a{i}]" for i in range(len(files))) + f"concat=n={len(files)}:v=0:a=1"
    run("ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fit, d + "/all.wav")
    log = run("ffmpeg", "-hide_banner", "-i", d + "/all.wav", "-af", f"loudnorm={LOUDNESS}:print_format=json", "-f", "null", "-").stderr
    m = json.loads(log[log.rindex("{"):log.rindex("}") + 1])
    norm = f"loudnorm={LOUDNESS}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000"
    run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", d + "/list", "-i", d + "/all.wav", "-i", d + "/meta", "-map", "0:v", "-map", "1:a", "-map_metadata", "2", "-map_chapters", "2",
        "-c:v", "copy", "-af", norm, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out + ".mp4")
print(f"{out}.mp4  {sum(secs) / 60:.1f} min, {len(subs) if SETTINGS['subtitles'] else 'no'} subtitles, loudness was {m['input_i']} LUFS")
for a, n in zip(starts, names): print(f"{int(a // 60):02}:{int(a % 60):02} {n}")
