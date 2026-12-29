"""Speak a script: one WAV per beat in studio/public/<video>/, plus timings-<chapter>.json.
Each phrase (one sentence, or short ones together) is spoken with its own pace and pause, so it sounds like a person talking.
Each beat's "cues" are the start times of its sentences. Animations are timed to these cues.
Usage: say.py <video> [chapter ...]              (default: every chapter)
       say.py --samples <folder> ["A passage."]  the voices for the chosen language, to compare
Words it gets wrong go in videos/<video>/pronounce.json, as {"written": "how it sounds"}."""
import json, os, re, subprocess, sys
from pathlib import Path
from common import PUBLIC, PYTHON, SETTINGS, VOICE, limit, script, video
if not (PYTHON.exists() and os.path.samefile(sys.prefix, PYTHON.parent.parent)):  # started with the system's Python: use the voice's own
    if not PYTHON.exists(): sys.exit("The voice is not installed yet. Run: python3 tools/setup.py install")
    sys.exit(subprocess.run([str(PYTHON), *sys.argv]).returncode)
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

LANG, SPEED = SETTINGS["language"], SETTINGS["speed"]
# Voices worth comparing, by language. A mix is shown as {voice: share}.
VOICES = {
    "en-us": {"warm-woman": {"af_heart": 0.6, "af_bella": 0.4}, "clear-woman": {"af_heart": 1}, "calm-man": {"am_michael": 1}, "deep-man": {"am_fenrir": 0.6, "am_michael": 0.4}},
    "en-gb": {"british-woman": {"bf_emma": 1}, "british-man": {"bm_george": 1}},
    "es": {"woman": {"ef_dora": 1}, "man": {"em_alex": 1}}, "fr-fr": {"woman": {"ff_siwis": 1}},
    "hi": {"woman": {"hf_alpha": 1}, "man": {"hm_omega": 1}}, "it": {"woman": {"if_sara": 1}, "man": {"im_nicola": 1}},
    "pt-br": {"woman": {"pf_dora": 1}, "man": {"pm_alex": 1}},
}
PASSAGE = "Have you ever wondered why ice floats? Most solids sink in their own liquid. But water does something strange, and the fish are very glad that it does."
# Warmth: less rumble, fuller low voice, softer "s", gentle levelling, a trace of room
WARM = ("highpass=f=70,equalizer=f=190:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=1.2,equalizer=f=7200:t=q:w=1.5:g=-2.5,"
        "acompressor=threshold=-22dB:ratio=2.2:attack=12:release=160:makeup=1.5,aecho=0.9:0.9:23|37:0.05|0.03,"
        "alimiter=limit=0.9:level=false")
SAY_AS = {}  # filled from pronounce.json

ONES = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen "
        "seventeen eighteen nineteen").split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
MONEY = {"₹": "rupees", "$": "dollars", "£": "pounds", "€": "euros"}

def words(n):
    """25000 -> 'twenty-five thousand'."""
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + (f"-{ONES[n % 10]}" if n % 10 else "")
    for size, name in ((10**9, "billion"), (10**6, "million"), (1000, "thousand"), (100, "hundred")):
        if n >= size: return f"{words(n // size)} {name}" + (f"{' and' if n % size < 100 else ''} {words(n % size)}" if n % size else "")

def year(m):
    a, b = int(m[1]), int(m[2])
    if a == 20 and b < 10: return words(2000 + b)
    return f"{words(a)} " + ("hundred" if b == 0 else f"oh {ONES[b]}" if b < 10 else words(b))

def spoken(t):
    """What the voice should read. English money, years and references such as 2(h) are written out as a person says them."""
    for w, s in SAY_AS.items(): t = re.sub(rf"(?<!\w){re.escape(w)}(?!\w)", lambda _: s, t)
    if not LANG.startswith("en"): return t
    t = re.sub(r"([₹$£€])(\d[\d,]*)(?!\d|\.\d)", lambda m: words(int(m[2].rstrip(",").replace(",", ""))) + (f" {MONEY[m[1]]}"[:-1] if m[2] == "1" else f" {MONEY[m[1]]}") + ("," if m[2].endswith(",") else ""), t)
    t = re.sub(r"\b(\d+)\(([a-z])\)", lambda m: f"{words(int(m[1]))} {'eigh' if m[2] == 'a' else m[2].upper()}", t)
    return re.sub(r"\b(in|by|of|from|since|until|year) (1[1-9]|20)(\d\d)\b(?!,\d)", lambda m: f"{m[1]} " + year({1: m[2], 2: m[3]}), t, flags=re.I)

def beats(text):
    for ch in re.split(r"^## ", text, flags=re.M)[1:]:
        for b in re.split(r"^### ", ch, flags=re.M)[1:]:
            pause = re.search(r"^PAUSE: (\S+)", b, flags=re.M)
            yield b.split()[0], re.search(r"^SAY: (.*)$", b, flags=re.M)[1].strip(), float(pause[1]) if pause else 0

def sentences(t):
    return re.split(r"(?<=[.?!:।])\s+", t)

def pace(p):
    """Speed for one sentence: linger on questions and short lines, move along in long ones."""
    n = len(p.split())
    if p.endswith("?"): return SPEED * 0.97
    return SPEED * (0.94 if n <= 4 else 1.0 if n <= 14 else 1.03)

def gap(p, nxt):
    """Silence after a sentence, in seconds: time to think after a question, none wasted in a list."""
    if p.endswith("?"): return 0.62
    return 0.5 if re.match(r"(But|So|Now|And that|That's)\b", nxt) else 0.38

def pauses(a, sr, min_len=0.12):
    """End time and length of each quiet stretch inside the clip."""
    hop = sr // 100
    e = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
    quiet, out, start = e < 0.02 * e.max(), [], None
    for i, q in enumerate(quiet):
        if q and start is None: start = i
        if not q and start is not None:
            if start > 0 and (i - start) / 100 >= min_len: out.append((i / 100, (i - start) / 100))
            start = None
    return out

def cues(k, group, a, sr):
    """Start of each sentence inside one clip: match expected lengths to the pauses in the audio."""
    parts = [len(k.tokenizer.phonemize(spoken(p), LANG)) + 4 for p in group]
    total, dur, gaps = sum(parts), len(a) / sr, pauses(a, sr)
    want = [sum(parts[:i]) / total * dur for i in range(1, len(parts))]
    if not want or len(gaps) < len(want): return [0.0] + want
    # Choose one pause per sentence break, in order: near the expected time, preferring longer pauses
    cost = lambda w, g: abs(w - g[0]) - 1.5 * min(g[1], 0.6)
    best = [{} for _ in want]
    for i, w in enumerate(want):
        for j, g in enumerate(gaps):
            prev = min(((c, p) for p, (c, _) in best[i - 1].items() if p < j), default=None) if i else (0, None)
            if prev: best[i][j] = (prev[0] + cost(w, g), prev[1])
    j, picked = min(best[-1], key=lambda j: best[-1][j][0]), []
    for i in range(len(want) - 1, -1, -1):
        picked.append(float(gaps[j][0])); j = best[i][j][1]
    return [0.0] + picked[::-1]

def phrases(parts):
    """Group sentences that belong in one breath: "Mira says:" with what follows, tiny ones with a neighbour."""
    groups = []
    for p in parts:
        last = groups[-1] if groups else None
        if last and (last[-1].endswith(":") or len(p.split()) <= 3 or len(" ".join(last).split()) <= 3): last.append(p)
        else: groups.append([p])
    return groups

def perform(k, text, voice):
    """The beat's audio, and the start time of each sentence (one per sentence, as cue() expects)."""
    groups, out, starts, at = phrases(sentences(text)), [], [], 0
    parts = [" ".join(g) for g in groups]
    for i, p in enumerate(parts):
        a, sr = k.create(spoken(p), voice=voice, speed=pace(p), lang=LANG)
        loud = np.flatnonzero(np.abs(a) > 0.01 * np.abs(a).max())
        a = a[max(0, loud[0] - sr // 50):loud[-1] + sr // 12].copy()
        f = sr // 100; a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
        if i < len(parts) - 1: a = np.concatenate([a, np.zeros(int(sr * gap(p, parts[i + 1])), a.dtype)])
        starts += [round(at / sr + c, 2) for c in cues(k, groups[i], a, sr)]; out.append(a); at += len(a)
    return np.concatenate(out), sr, starts

def warm(path):
    """Apply WARM without changing the length, so the cues stay right."""
    a, sr = sf.read(path); tmp = path + ".tmp.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-af", WARM, "-ar", str(sr), tmp], check=True)
    b, _ = sf.read(tmp); os.remove(tmp)
    b = b[:len(a)] if len(b) >= len(a) else np.pad(b, (0, len(a) - len(b)))
    sf.write(path, b, sr)

def mix(k, voice):
    return sum(share * k.get_voice_style(name) for name, share in voice.items())

if __name__ == "__main__":
    limit()
    k = Kokoro(str(VOICE / "kokoro-v1.0.onnx"), str(VOICE / "voices-v1.0.bin"))
    if sys.argv[1] == "--samples":
        out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
        for name, voice in VOICES[LANG].items():
            a, sr, _ = perform(k, sys.argv[3] if len(sys.argv) > 3 else PASSAGE, mix(k, voice))
            f = str(out / f"{name}.wav"); sf.write(f, a, sr); warm(f); print(f, json.dumps(voice))
        sys.exit()
    v, only = sys.argv[1], sys.argv[2:]; out = PUBLIC / v; out.mkdir(parents=True, exist_ok=True)
    if (video(v) / "pronounce.json").exists(): SAY_AS.update(json.loads((video(v) / "pronounce.json").read_text(encoding="utf-8")))
    voice, times = mix(k, SETTINGS["voice"]), []
    for id_, text, pause in beats(script(v)):
        if only and id_.split(".")[0] not in only: continue
        a, sr, starts = perform(k, text, voice)
        sf.write(str(out / f"{id_}.wav"), a, sr)
        if SETTINGS["warm_voice"]: warm(str(out / f"{id_}.wav"))
        times.append({"id": id_, "seconds": round(len(a) / sr, 3), "pause": pause, "cues": starts, "text": text})
    for ch in dict.fromkeys(t["id"].split(".")[0] for t in times):
        (out / f"timings-{ch}.json").write_text(json.dumps([t for t in times if t["id"].split(".")[0] == ch], indent=1, ensure_ascii=False), encoding="utf-8")
    s = sum(t["seconds"] for t in times); w = sum(len(t["text"].split()) for t in times)
    print(f"{len(times)} beats, {w} words, {s:.0f} s of speech, {w / s * 60:.0f} words per minute")
