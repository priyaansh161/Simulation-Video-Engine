"""Join rendered parts, lay music beds under them, normalise loudness.

Usage: python assemble.py <out.mp4> --parts a.mp4 b.mp4 ... --music track.mp3@start-end ... [--music-vol 0.13] [--grain 4]
Music spec: file@START-END in seconds of the final timeline (looped/trimmed to fit, faded in/out).
"""
import argparse
import subprocess
import sys
import tempfile
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument("out")
ap.add_argument("--parts", nargs="+", required=True)
ap.add_argument("--music", nargs="*", default=[])
ap.add_argument("--music-vol", type=float, default=0.13)
# Film grain added once here instead of drawn in every page frame (engine v4.7): faster renders, smaller files.
# 0 = none (default; the picture is copied untouched). 3-5 = subtle, matching the old in-page grain on 2D cards.
ap.add_argument("--grain", type=int, default=0)
a = ap.parse_args()

tmp = Path(tempfile.mkdtemp())
lst = tmp / "list.txt"
lst.write_text("".join(f"file '{Path(p).resolve().as_posix()}'\n" for p in a.parts), encoding="utf-8")
joined = tmp / "joined.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", str(joined)], check=True)

inputs, filters, mix = ["-i", str(joined)], [], ["[0:a]"]
for i, spec in enumerate(a.music, start=1):
    f, rng = spec.split("@"); s, e = map(float, rng.split("-")); d = e - s
    inputs += ["-stream_loop", "-1", "-i", f]
    filters.append(f"[{i}:a]atrim=0:{d},afade=t=in:d=2,afade=t=out:st={max(0, d - 3)}:d=3,volume={a.music_vol},adelay={int(s * 1000)}|{int(s * 1000)}[m{i}]")
    mix.append(f"[m{i}]")
filters.append(f"{''.join(mix)}amix=inputs={len(mix)}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
vmap, venc = ["-map", "0:v"], ["-c:v", "copy"]
if a.grain > 0:  # temporal luma noise; fixed seed so a re-run gives the same file
    filters.append(f"[0:v]noise=c0s={a.grain}:c0f=t+u:c0_seed=20261207,format=yuv420p[v]")
    vmap, venc = ["-map", "[v]"], ["-c:v", "libx264", "-preset", "medium", "-crf", "18"]
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filters), *vmap, "-map", "[a]",
                *venc, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.out], check=True)
print("[OK]", a.out)

# Silence check: fail if any stretch is quieter than -45 dB for more than 1 s (owner feedback on video 001).
r = subprocess.run(["ffmpeg", "-v", "info", "-i", a.out, "-af", "silencedetect=n=-45dB:d=1", "-vn", "-f", "null", "-"], capture_output=True, text=True)
gaps = [ln.split("] ")[-1] for ln in r.stderr.splitlines() if "silence_duration" in ln or "silence_start" in ln]
if gaps:
    sys.exit("[FAIL] silence > 1 s below -45 dB: " + "; ".join(gaps) + " -- add a music/ambience bed there.")
print("[OK] silence check passed (no stretch below -45 dB for > 1 s)")
