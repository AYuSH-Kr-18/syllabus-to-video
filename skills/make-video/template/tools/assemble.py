"""Join a video's rendered chapters: even loudness, chapter markers, subtitles, and visual study notes.
Usage: assemble.py <video>   writes videos/<video>/renders/<video>.mp4, .srt, _notes.md and _notes_assets/
The picture is copied, not encoded again. Chapter names come from the "## N. Name" lines in 02_script.md."""
import json, os, re, shutil, subprocess, sys, tempfile
from common import GAP, LEAD, LEAD_FIRST, OUT, SETTINGS, STUDIO, final_video, output_dir, script, timings, video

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

subs, beat_times, snap_times = [], {}, []
for i, at in enumerate(starts):
    lt = LEAD if i else LEAD_FIRST
    t = at + lt
    last_local = min(max(0.5, secs[i] - 0.4), lt + 0.5)
    for b in timings(v, i + 1):
        beat_times[b["id"]] = t
        last_local = min(max(0.5, secs[i] - 0.35), lt + max(0.3, b["seconds"] * 0.90))
        lines = re.split(r"(?<=[.?!:।])\s+", b["text"].strip())
        assert len(lines) == len(b["cues"]), b["id"]
        for j, s in enumerate(lines):
            a, z = b["cues"][j], b["cues"][j + 1] if j + 1 < len(lines) else b["seconds"]
            parts = pieces(s); size = sum(map(len, parts)); done = 0
            for p in parts:
                x = a + (z - a) * done / size; done += len(p)
                subs.append([t + x, t + a + (z - a) * done / size, p])
        step = b["seconds"] + b["pause"] + GAP
        t += step
        lt += step
    snap_times.append(last_local)
(video(v) / "renders").mkdir(exist_ok=True); out = str(video(v) / "renders" / v)
mp4_out = final_video(v); mp4_out.parent.mkdir(parents=True, exist_ok=True)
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
    has_sub = bool(SETTINGS["subtitles"] and subs)
    sub_in = ("-i", out + ".srt") if has_sub else ()
    sub_map = ("-map", "3:s", "-c:s", "mov_text", "-metadata:s:s:0", "language=eng") if has_sub else ()
    run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", d + "/list", "-i", d + "/all.wav", "-i", d + "/meta", *sub_in,
        "-map", "0:v", "-map", "1:a", *sub_map, "-map_metadata", "2", "-map_chapters", "2",
        "-c:v", "copy", "-af", norm, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(mp4_out))

def fmt_clock(sec): return f"{int(sec // 60):02}:{int(sec % 60):02}"

def kit_chapters():
    kit = STUDIO / "src" / v / "Kit.tsx"
    if not kit.exists(): return []
    m = re.search(r"CHAPTERS[^=]*=\s*\[(.*?)\];", kit.read_text(encoding="utf-8"), flags=re.S)
    if not m: return []
    rows = []
    for line in m[1].splitlines():
        if "[" not in line or "]" not in line: continue
        cols = [s.replace('\\"', '"') for s in re.findall(r'"((?:\\.|[^"])*)"', line)]
        if cols: rows.append(cols)
    return rows

def export_snapshots():
    assets_name = f"{v}_notes_assets"
    assets_dir = video(v) / "renders" / assets_name
    assets_dir.mkdir(parents=True, exist_ok=True)
    rels = []
    for i, (mp4, st) in enumerate(zip(files, snap_times), 1):
        img = assets_dir / f"ch{i}.jpg"
        run("ffmpeg", "-v", "error", "-y", "-ss", f"{st:.3f}", "-i", mp4, "-frames:v", "1", "-vf", "scale=960:-1", "-q:v", "3", str(img))
        rels.append(f"{assets_name}/ch{i}.jpg")
    return rels

def write_notes(raw_script, starts, names, path, snaps):
    title_m = re.search(r"^# Script:\s*(.+)$", raw_script, flags=re.M)
    title = title_m[1].strip() if title_m else v
    mode_tag = f" · Mode: `{SETTINGS.get('mode', 'story')}` · Goal: `{SETTINGS.get('goal', 'deep-mastery')}`"
    meta = kit_chapters()
    chs = re.split(r"^## ", raw_script, flags=re.M)[1:]
    doc = [f"# Study & Active-Recall Notes: {title}\n",
           f"> **How to use these notes{mode_tag}:** Skim the Connected Story Map first, try each **Check Yourself** question before expanding the answer, and answer the **Feynman Check** aloud (1 day, then 7 days later).\n"]
    if any(len(r) >= 3 and r[2] for r in meta):
        doc.append("## Connected Story Map")
        groups = []
        for idx, r in enumerate(meta, 1):
            grp = r[2] if len(r) >= 3 else "Chapters"
            if not groups or groups[-1][0] != grp: groups.append((grp, []))
            ts = fmt_clock(starts[idx - 1]) if idx - 1 < len(starts) else ""
            tag = f" — *{r[3]}*" if len(r) >= 4 and r[3] else ""
            q = f": {r[1]}" if len(r) >= 2 and r[1] else ""
            groups[-1][1].append(f"{idx}. **{r[0]}**{ts and f' (`{ts}`)'}{tag}{q}")
        for grp, items in groups:
            doc.append(f"- **{grp}**\n  " + "\n  ".join(items))
    for i, (ch_txt, at, name) in enumerate(zip(chs, starts, names)):
        ts = fmt_clock(at)
        doc.append(f"\n## {i + 1}. {name} (`{ts}`)")
        if i < len(meta) and len(meta[i]) >= 2 and meta[i][1]:
            doc.append(f"> **Question this chapter answers:** {meta[i][1]}")
        writes, traps, recalls = [], [], []
        for b in re.split(r"^### ", ch_txt, flags=re.M)[1:]:
            bid = b.split()[0]
            bts = f" (`{fmt_clock(beat_times[bid])}`)" if bid in beat_times else ""
            if w := re.search(r"^WRITE: (.*)$", b, flags=re.M):
                for item in w[1].split(" // "):
                    m, _, y = item.partition(" | "); h, _, t = m.partition(": ")
                    core = f"**{h.strip()}:** {t.strip()}" if t.strip() else f"**{h.strip()}**"
                    writes.append(f"- {core}" + (f" *({y.strip()})*" if y.strip() else "") + bts)
            if tr := re.search(r"^TRAP: (.*)$", b, flags=re.M):
                for item in tr[1].split(" // "):
                    guess, _, real = item.partition(" | ")
                    traps.append(f"- **Wrong intuition:** {guess.strip()}" + (f" → **Reality:** {real.strip()}" if real.strip() else "") + bts)
            if rc := re.search(r"^RECALL: (.*)$", b, flags=re.M):
                for item in rc[1].split(" // "):
                    q, _, ans = item.partition(" | ")
                    recalls.append((q.strip(), ans.strip(), bts))
        if i < len(snaps):
            doc.append(f"\n![{name} summary frame]({snaps[i]})")
        if writes:
            doc.append("\n### Key Takeaways\n" + "\n".join(writes))
        if traps:
            doc.append("\n### Misconception Traps\n" + "\n".join(traps))
        if recalls:
            doc.append("\n### Check Yourself")
            for q, ans, bts in recalls:
                doc.append(f"- **Q{bts}:** {q}" + (f"\n  <details><summary>Answer</summary>{ans}</details>" if ans else ""))
        doc.append(f"- **Feynman Check:** Explain aloud why `{name}` was forced by the previous step, the core mechanism, and what cost or limit remains.")
    open(path, "w", encoding="utf-8").write("\n".join(doc) + "\n")

snaps = export_snapshots()
write_notes(script(v), starts, names, out + "_notes.md", snaps)
keep = (SETTINGS.get("keep") or "video").lower()
out_dir = output_dir() if v != "example" else None
if out_dir:
    if keep in ("video+notes", "all"):
        shutil.copy2(out + "_notes.md", out_dir / f"{v}_notes.md")
        assets_src = video(v) / "renders" / f"{v}_notes_assets"
        if assets_src.exists():
            shutil.copytree(assets_src, out_dir / f"{v}_notes_assets", dirs_exist_ok=True)
    if keep == "all" and SETTINGS["subtitles"]:
        shutil.copy2(out + ".srt", out_dir / f"{v}.srt")
print(f"{mp4_out}  {sum(secs) / 60:.1f} min, {len(subs) if SETTINGS['subtitles'] else 'no'} subtitles, notes: {out}_notes.md ({len(snaps)} visual frames), loudness was {m['input_i']} LUFS")
for a, n in zip(starts, names): print(f"{int(a // 60):02}:{int(a % 60):02} {n}")
