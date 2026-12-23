"""Word count and estimated length per chapter. Usage: script_stats.py <video> [words per minute]"""
import re, sys
from common import GAP, script
wpm = float(sys.argv[2]) if len(sys.argv) > 2 else 162
total = words_all = 0
for ch in re.split(r"^## ", script(sys.argv[1]), flags=re.M)[1:]:
    beats = re.split(r"^### ", ch, flags=re.M)[1:]
    for b in beats:
        gone = [k for k in ("SAY", "SHOW", "SRC") if f"\n{k}: " not in b]
        if gone: sys.exit(f"Beat {b.split()[0]} has no {', '.join(gone)}")
    w = sum(len(s.split()) for s in re.findall(r"^SAY: (.*)$", ch, flags=re.M))
    sec = w / wpm * 60 + GAP * len(beats) + sum(map(float, re.findall(r"^PAUSE: (\S+)", ch, flags=re.M)))
    total += sec; words_all += w
    print(f"{ch.splitlines()[0]:45} {len(beats):3} beats {w:5} words  {int(sec//60)}:{int(sec%60):02}")
print(f"total {words_all} words, about {int(total//60)}:{int(total%60):02}")
