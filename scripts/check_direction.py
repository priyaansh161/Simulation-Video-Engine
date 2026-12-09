"""
Awkward Scale Direction Audit (Engine v5.4 — DIRECTION_GITA.md)
Checks script pacing/word-density AND (optionally) rendered MP4 camera/shot-variety cadence:
  python scripts/check_direction.py videos/awkward-scale-NN-slug/SCRIPT.md [final.mp4]
"""
import argparse
import re
import subprocess
import sys
from pathlib import Path


def audit_script(script_path: Path, target_minutes: float) -> list[str]:
    text = script_path.read_text(encoding="utf-8")
    vo_lines = re.findall(r"\*\*VO(?:\s*\([^)]*\))?:\*\*\s*(.+)", text)
    if not vo_lines:
        vo_lines = [ln.strip() for ln in text.splitlines() if ln.strip() and not ln.startswith("#")]

    words = sum(len(re.findall(r"[A-Za-z0-9'-]+", ln)) for ln in vo_lines)
    wpm = words / max(0.5, target_minutes)
    long_lines = [ln for ln in vo_lines if len(ln.split()) > 34]
    pauses = re.findall(r"(?i)pause|silent|spectacle|breathe", text)

    print(f"[SCRIPT] {script_path.name}: {len(vo_lines)} VO lines, {words} words (~{wpm:.0f} wpm over {target_minutes:.1f} min)")
    warnings: list[str] = []
    if wpm > 108:
        warnings.append(f"Word density high ({wpm:.0f} wpm > 108 wpm): trim textbook narration so visuals & SFX can breathe (target 70-90 wpm).")
    if len(long_lines) >= 4:
        warnings.append(f"{len(long_lines)} VO lines exceed 34 words: split into crisp, concrete 1-sentence visual beats.")
    if not pauses:
        warnings.append("No explicit visual/SFX breathing beats noted in script: add active 6-12s visual+SFX stretches.")
    return warnings


def audit_video_cuts(video_path: Path) -> list[str]:
    # Measure duration + visual cuts (scene > 0.22) so we spot 20s+ locked-tripod camera stretches
    dur_res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(video_path)],
        capture_output=True, text=True, check=True,
    )
    duration = float(dur_res.stdout.strip())
    res = subprocess.run(
        ["ffmpeg", "-i", str(video_path), "-vf", "fps=2,select='gt(scene,0.22)',showinfo", "-f", "null", "-"],
        stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True,
    )
    cuts = [0.0]
    for line in res.stderr.splitlines():
        m = re.search(r"pts_time:([0-9.]+)", line)
        if m:
            cuts.append(float(m.group(1)))
    cuts.append(duration)

    longest_gap = 0.0
    longest_span = (0.0, 0.0)
    for a, b in zip(cuts, cuts[1:]):
        if b - a > longest_gap:
            longest_gap = b - a
            longest_span = (a, b)

    n_cuts = max(0, len(cuts) - 2)
    avg_shot = duration / max(1, n_cuts + 1)
    print(f"[VIDEO]  {video_path.name}: {duration:.1f}s, {n_cuts} angle/scene cuts (avg {avg_shot:.1f}s/shot, longest unbroken {longest_gap:.1f}s @ {longest_span[0]:.0f}s-{longest_span[1]:.0f}s)")
    warnings: list[str] = []
    if duration > 120 and n_cuts < 8:
        warnings.append(f"Very few angle cuts ({n_cuts} in {duration/60:.1f} min): verify street scenes use Director POV/insert/reverse/dolly/topDown cuts (continuous holds are best reserved for PlanetPullOut).")
    if longest_gap > 45:
        warnings.append(f"Unbroken {longest_gap:.1f}s stretch ({longest_span[0]:.0f}s-{longest_span[1]:.0f}s): confirm active continuous camera motion (e.g. pull-out/orbit) rather than a static locked angle.")
    return warnings


def main() -> int:
    ap = argparse.ArgumentParser(description="Audit Awkward Scale script pacing & video shot cadence (DIRECTION_GITA.md)")
    ap.add_argument("script", nargs="?", help="Path to SCRIPT.md")
    ap.add_argument("video", nargs="?", help="Optional path to rendered .mp4")
    ap.add_argument("--minutes", type=float, default=9.0, help="Expected runtime in minutes for WPM check (default 9.0)")
    args = ap.parse_args()

    warnings: list[str] = []
    if args.script:
        p = Path(args.script)
        if p.suffix.lower() == ".mp4":
            warnings.extend(audit_video_cuts(p))
        else:
            warnings.extend(audit_script(p, args.minutes))
    if args.video:
        warnings.extend(audit_video_cuts(Path(args.video)))

    if warnings:
        print("\nDIRECTION GITA NOTES:")
        for w in warnings:
            print(f"  - {w}")
    else:
        print("\nDIRECTION AUDIT PASS: crisp pacing and shot cadence.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
