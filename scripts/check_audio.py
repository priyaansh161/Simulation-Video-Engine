"""Pre-upload loudness check for a finished video (pairs with check_motion.py).

Usage: python scripts/check_audio.py <video.mp4> [--target -14] [--tol 1.0] [--max-tp -1.0]
Exit code 1 if the integrated loudness is off target or the true peak is too hot.

Why: YouTube normalises to about -14 LUFS. A quieter master just plays quieter; a hotter one gets
turned down and its peaks can clip. assemble.py already runs loudnorm=I=-14, but remakes that
mix audio by hand (new picture over old narration) must still land there.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys


def measure(path: str) -> dict:
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-vn",
                        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p.stderr, re.S)
    if not m:
        sys.exit(f"could not measure loudness (no audio stream?)\n{p.stderr[-800:]}")
    return json.loads(m.group(0))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--target", type=float, default=-14.0)
    ap.add_argument("--tol", type=float, default=1.0)
    ap.add_argument("--max-tp", type=float, default=-1.0)
    a = ap.parse_args()
    d = measure(a.video)
    i, tp, lra = float(d["input_i"]), float(d["input_tp"]), float(d["input_lra"])
    print(f"integrated {i:.1f} LUFS (target {a.target:.0f} +-{a.tol:g}), true peak {tp:.1f} dBTP (max {a.max_tp:g}), range {lra:.1f} LU")
    bad = []
    if abs(i - a.target) > a.tol: bad.append(f"loudness {i:.1f} LUFS is off target; re-run loudnorm=I={a.target:g}")
    if tp > a.max_tp: bad.append(f"true peak {tp:.1f} dBTP is too hot; lower TP in loudnorm")
    for b in bad: print("FAIL:", b)
    if not bad: print("PASS")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
