"""Remove all temporary working files after the user approves the final video.
Usage: cleanup.py <video> [--yes]
Keeps <video>.mp4 (plus <video>_notes.md if keep is 'video+notes' or 'all') in output_dir, preserves ~/.cache/make-video, and deletes the temporary workspace."""
import os, shutil, sys
from common import ROOT, SETTINGS, final_video, output_dir, unregister_workspace, video

args = [a for a in sys.argv[1:] if not a.startswith("--")]
yes = "--yes" in sys.argv[1:]
if len(args) != 1: sys.exit(__doc__)
v = args[0]

if (ROOT / ".git").exists() or (ROOT.parent.name == "make-video" and ROOT.name == "template"):
    sys.exit("Refusing to delete a git repo or skill template folder.")

out_dir = output_dir()
if not out_dir:
    sys.exit("No output_dir set in settings.json; nothing cleaned up.")

mp4 = final_video(v)
if not mp4.exists() or mp4.stat().st_size < 1024:
    sys.exit(f"Final video not found or empty at {mp4}; refusing to clean up temporary files.")

keep = (SETTINGS.get("keep") or "video").lower()
renders = video(v) / "renders"
copied = [str(mp4)]
if keep in ("video+notes", "all"):
    notes = renders / f"{v}_notes.md"
    assets = renders / f"{v}_notes_assets"
    if notes.exists():
        dst_notes = out_dir / f"{v}_notes.md"
        shutil.copy2(notes, dst_notes)
        copied.append(str(dst_notes))
    if assets.exists():
        dst_assets = out_dir / f"{v}_notes_assets"
        shutil.copytree(assets, dst_assets, dirs_exist_ok=True)
        copied.append(str(dst_assets))
if keep == "all":
    srt = renders / f"{v}.srt"
    if srt.exists():
        dst_srt = out_dir / f"{v}.srt"
        shutil.copy2(srt, dst_srt)
        copied.append(str(dst_srt))

if not yes:
    print("Keep:", ", ".join(copied))
    print("Delete temporary folder:", ROOT)
    if input("Proceed? [y/N] ").strip().lower() != "y":
        sys.exit("Cancelled; temporary files kept.")

unregister_workspace(v)
os.chdir(out_dir)
shutil.rmtree(ROOT)
print("Kept:", ", ".join(copied))
print("Deleted temporary folder:", ROOT)
