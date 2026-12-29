"""Unattended overnight runner for Claude Code CLI: builds hands-off from status.md and waits cleanly if a usage limit resets later.
Usage: afk.py <video> [--skill <path-to-make-video-skill>] [--wait-mins 35] [--max-runs 16]"""
import argparse, datetime, re, shutil, subprocess, sys, time
from pathlib import Path
from common import ROOT, final_video

def find_skill(explicit=None):
    if explicit: return Path(explicit).expanduser().resolve()
    for cand in (
        ROOT.parent,
        Path.home() / ".claude/skills/make-video",
        Path.home() / ".agents/skills/make-video",
        Path.home() / ".gemini/config/skills/make-video",
    ):
        if (cand / "SKILL.md").exists(): return cand.resolve()
    return None

def parse_wait_seconds(output, fallback_mins):
    low = output.lower()
    if not any(k in low for k in ("limit", "quota", "rate", "429", "resets", "overloaded", "try again")):
        return None
    if m := re.search(r"\bin\s+(?=\d)(?:(\d+)\s*h(?:ours?)?)?\s*(?:(\d+)\s*m(?:in(?:utes?)?)?)?", low):
        hrs, mins = int(m[1] or 0), int(m[2] or 0)
        if hrs or mins: return hrs * 3600 + mins * 60 + 90
    m = re.search(r"resets?\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b", low) or re.search(r"resets?\s+(?:at\s+)?(\d{1,2}):(\d{2})\b", low)
    if m:
        hr, mn = int(m[1]), int(m[2] or 0)
        apm = (m[3] if m.lastindex and m.lastindex >= 3 else "").lower()
        if apm == "pm" and hr < 12: hr += 12
        elif apm == "am" and hr == 12: hr = 0
        now = datetime.datetime.now()
        target = now.replace(hour=hr % 24, minute=mn, second=0, microsecond=0)
        if target <= now: target += datetime.timedelta(days=1)
        return min(6 * 3600, max(120, int((target - now).total_seconds()) + 90))
    return max(120, fallback_mins * 60)

def prompt_text(v, skill_dir):
    return (
        f"You are running unattended (AFK) to finish video `{v}` in `{ROOT}`.\n"
        f"Follow `{skill_dir / 'SKILL.md'}` and its guides (`TEACHING.md`, `SCRIPT_FORMAT.md`, `DRAWING.md`, and the chosen `modes/<mode>.md`).\n"
        f"1. Read `videos/{v}/status.md`, `videos/{v}/brief.md`, and `settings.json`.\n"
        f"2. Resume from the first unticked item in `status.md` with ZERO mid-build pauses (`stops=afk`). Never ask questions.\n"
        f"3. Tick each line in `videos/{v}/status.md` as soon as it completes (or after each drawn chapter so crashes/limits never lose progress).\n"
        f"4. Stop as soon as `- [x] Rendered, joined and checked` is done and verified with `check_video.py`.\n"
        f"5. Do NOT run `tools/cleanup.py`: leave the final MP4 and temp folder ready for the user's morning sign-off."
    )

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("video")
    ap.add_argument("--skill", help="Path to make-video skill folder (auto-detected if omitted)")
    ap.add_argument("--wait-mins", type=int, default=35, help="Fallback sleep minutes when a usage limit has no parsed reset time")
    ap.add_argument("--max-runs", type=int, default=16, help="Maximum resume attempts")
    ap.add_argument("--permission-mode", default="acceptEdits", choices=("acceptEdits", "auto", "manual", "dontAsk"))
    args = ap.parse_args()

    v = args.video
    vdir = ROOT / "videos" / v
    status_file = vdir / "status.md"
    if not status_file.exists():
        sys.exit(f"No workspace status at {status_file}. Complete Step 0 intake first.")
    if not shutil.which("claude"):
        sys.exit("claude CLI not found on PATH; run interactively inside Claude Code instead.")
    skill_dir = find_skill(args.skill)
    if not skill_dir:
        sys.exit("Could not locate make-video skill folder; pass --skill <path>.")

    log_path = vdir / "afk.log"
    def log(msg):
        line = f"[{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] {msg}"
        print(line, flush=True)
        with open(log_path, "a", encoding="utf-8") as f:
            f.write(line + "\n")

    def is_built():
        txt = status_file.read_text(encoding="utf-8")
        rendered = "- [x] Rendered, joined and checked" in txt or "- [X] Rendered, joined and checked" in txt
        mp4 = final_video(v)
        return rendered and mp4.exists() and mp4.stat().st_size > 1024

    log(f"Starting AFK runner for `{v}` in `{ROOT}` (skill: {skill_dir})")
    stalled = 0
    for run_idx in range(1, args.max_runs + 1):
        if is_built():
            log(f"DONE: Final video verified at {final_video(v)}. Temp files kept for your review.")
            sys.exit(0)
        prev_status = status_file.read_text(encoding="utf-8")
        log(f"Run {run_idx}/{args.max_runs}: launching headless claude session...")
        cmd = [
            "claude", "-p", prompt_text(v, skill_dir),
            "--permission-mode", args.permission_mode,
            "--allowedTools", "Read,Edit,Write,Glob,Grep,Bash(python3 *),Bash(python *),Bash(gemini *)",
        ]
        res = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
        combined = (res.stdout or "") + "\n" + (res.stderr or "")
        (vdir / f"afk-run-{run_idx}.log").write_text(combined, encoding="utf-8")

        if is_built():
            log(f"DONE: Final video verified at {final_video(v)}. Run `python3 tools/cleanup.py {v} --yes` once satisfied.")
            sys.exit(0)

        wait_sec = parse_wait_seconds(combined, args.wait_mins)
        if wait_sec is not None:
            wake = (datetime.datetime.now() + datetime.timedelta(seconds=wait_sec)).strftime("%H:%M:%S")
            log(f"Usage/rate limit detected (exit={res.returncode}). Sleeping {wait_sec // 60}m until ~{wake} before resuming cleanly...")
            time.sleep(wait_sec)
            stalled = 0
            continue

        cur_status = status_file.read_text(encoding="utf-8")
        if cur_status != prev_status:
            stalled = 0
            log(f"Run {run_idx} made progress (exit={res.returncode}); continuing immediately...")
            continue

        stalled += 1
        log(f"Run {run_idx} exited ({res.returncode}) without status progress ({stalled}/2).")
        if stalled >= 2:
            log(f"Stopped after 2 runs with no progress. Inspect videos/{v}/afk-run-{run_idx}.log")
            sys.exit(1)
        time.sleep(30)

    log(f"Reached --max-runs ({args.max_runs}) before completion. Resume anytime with `python3 tools/afk.py {v}`.")
    sys.exit(2)

if __name__ == "__main__":
    main()
