"""Pre-upload motion check for a finished video: frozen stretches + single dark/flash frames.

Usage: python scripts/check_motion.py <video.mp4> [--max-still 2.0] [--ignore-tail 8] [--ignore-head 0]
Exit code 1 if anything fails, so it can gate an upload.

Why (CHANNEL_GITA section 9):
  - Video 003 (gravity) shipped with the picture frozen 0:56-2:13 after a stream-copy join.
  - Video 04 (Gojo vs Minato) went public with a fully still 7.6 s at 7:29 and ~3 s holds at
    0:13, 0:42, 7:52 - not even the HUD moved, so it reads as a frozen player.
  - Earlier renders had single dark/half-drawn frames ("black blinks").
A still is "every pixel changes by < 0.12 grey levels on average" at 64x36. Deliberate holds should
still move something (HUD tick, camera drift, particles); if a hold is truly wanted, pass a bigger
--max-still for that video and say so in the review.
"""
from __future__ import annotations

import argparse
import statistics as st
import subprocess
import sys

W, H = 64, 36


def frames(path: str):
    n = W * H
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={W}:{H},format=gray",
                          "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    assert p.stdout is not None
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield b
    p.wait()


def fps_of(path: str) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate",
                        "-of", "csv=p=0", path], capture_output=True, text=True, check=True).stdout.strip()
    a, b = r.split("/")
    return float(a) / float(b)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--max-still", type=float, default=2.0, help="longest allowed fully-still stretch (s)")
    ap.add_argument("--ignore-tail", type=float, default=8.0,
                    help="skip a static end card (s); keep it short, Ep04's 7.6 s freeze sat 31 s before the end")
    ap.add_argument("--ignore-head", type=float, default=0.0)
    a = ap.parse_args()

    fps = fps_of(a.video)
    diffs: list[float] = []
    bright: list[float] = []
    prev = None
    for b in frames(a.video):
        bright.append(sum(b) / len(b))
        if prev is not None:
            diffs.append(sum(abs(x - y) for x, y in zip(b, prev)) / len(b))
        prev = b
    total = len(bright)
    lo, hi = int(a.ignore_head * fps), total - int(a.ignore_tail * fps)

    stills, run = [], 0
    for i, d in enumerate(diffs, start=1):
        if lo <= i < hi and d < 0.12:
            run += 1
            continue
        if run / fps > a.max_still:
            stills.append((i - run, run))
        run = 0
    if run / fps > a.max_still:
        stills.append((hi - run, run))

    # A blink is a 1-2 frame outlier whose neighbours on both sides agree with each other
    # (a glitch), not a multi-frame VFX flash or a cut. Dark ones fail; bright ones are warnings
    # because a 1-frame white impact flash can be deliberate.
    dark, flash = [], []
    for i in range(max(lo, 2), min(hi, total - 3)):
        for k in (1, 2):  # outlier length
            before, after = bright[i - 1], bright[i + k]
            if abs(before - after) > 0.15 * max(before, after, 12):
                continue
            ref = (before + after) / 2
            seg = bright[i:i + k]
            if ref > 12 and all(b < 0.6 * ref for b in seg):
                dark.append(i)
                break
            if all(b > 1.6 * ref + 8 for b in seg):
                flash.append(i)
                break

    print(f"{a.video}\n  {total} frames @ {fps:g} fps, checked {a.ignore_head:g}s .. {hi / fps:.1f}s")
    for s, r in stills:
        print(f"  FROZEN {s / fps:7.2f}s -> {(s + r) / fps:7.2f}s ({r / fps:.1f}s)")
    for tag, lst in (("BLINK", dark), ("flash", flash)):
        for i in lst[:30]:
            print(f"  {tag:6s} frame {i} ({i / fps:.2f}s) brightness {bright[i]:.0f} vs ~{bright[i - 1]:.0f}")
    if flash:
        print(f"  warning: {len(flash)} single-frame white flash(es); fine if they are deliberate impact flashes")
    ok = not stills and not dark
    print("  PASS" if ok else f"  FAIL: {len(stills)} frozen stretch(es), {len(dark)} dark blink frame(s)")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
