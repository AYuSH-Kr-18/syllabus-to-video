"""Copy the script's WRITE lines into studio/public/<video>/facts.json, so the facts on screen always match the script.
Usage: facts.py <video>"""
import json, re, sys
from common import PUBLIC, script
v = sys.argv[1]; out = {}
for b in re.split(r"^### ", script(v), flags=re.M)[1:]:
    w = re.search(r"^WRITE: (.*)$", b, flags=re.M)
    if not w: continue
    out[b.split()[0]] = [{"head": h, "text": t, "why": y} for f in w[1].split(" // ") for m, _, y in [f.partition(" | ")] for h, _, t in [m.partition(": ")]]
for fs in out.values():
    for f in fs:
        for k in ("text", "why"): f[k] = f[k][:1].upper() + f[k][1:]
(PUBLIC / v).mkdir(parents=True, exist_ok=True)
(PUBLIC / v / "facts.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
print(sum(map(len, out.values())), "facts in", len(out), "beats")
