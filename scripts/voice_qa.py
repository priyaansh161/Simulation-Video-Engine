"""Narration QA: finds clicks, pitch jumps and wrong words in a voice folder, so the owner only listens to flagged lines.

Usage: python scripts/voice_qa.py engine/public/voice/v006 [--no-asr] [--only L003,L020]
Checks per line:
  edge   - audio does not start/end at silence (a hard cut = audible click)
  click  - sudden sample jumps far above the local level (splice clicks)
  pitch  - first 0.5 s > 9 semitones off the line's median (squeak), line > 4 st off the whole
           video's median, or > 5 st step from the previous line (tone reset between lines).
           Normal speech starts ~3-8 st high, so smaller offsets are not flagged.
  words  - local faster-whisper transcript vs the script text (needs `pip install faster-whisper`)
Prints one row per line; FLAG rows need a listen.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 16000


def load(path: Path, sr: int = SR) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def edge_level(x: np.ndarray, sr: int) -> tuple[float, float]:
    n = int(0.001 * sr)  # first/last 1 ms: a click is a jump away from zero, not a loud breath
    pk = float(np.abs(x).max() or 1.0)
    return float(np.abs(x[:n]).max()) / pk, float(np.abs(x[-n:]).max()) / pk


def clicks(x: np.ndarray, sr: int) -> list[float]:
    d = np.abs(np.diff(x))
    win = int(0.02 * sr)
    local = np.convolve(d, np.ones(win) / win, mode="same") + 1e-4
    idx = np.where((d > 30 * local) & (d > 0.08))[0]
    out: list[float] = []
    for i in idx:
        t = i / sr
        if not out or t - out[-1] > 0.05:
            out.append(round(t, 2))
    return out


def f0_track(x: np.ndarray, sr: int, hop: float = 0.01, win: float = 0.04) -> np.ndarray:
    """Plain autocorrelation pitch per frame (Hz, nan when unvoiced). Good enough for 'did it jump'."""
    h, w = int(hop * sr), int(win * sr)
    lo, hi = int(sr / 320), int(sr / 65)
    rms_all = np.sqrt(np.mean(x ** 2)) + 1e-9
    f = []
    for s in range(0, len(x) - w, h):
        fr = x[s:s + w] * np.hanning(w)
        if np.sqrt(np.mean(fr ** 2)) < 0.25 * rms_all:
            f.append(np.nan); continue
        ac = np.correlate(fr, fr, "full")[w - 1:]
        ac /= ac[0] + 1e-9
        lag = lo + int(np.argmax(ac[lo:hi]))
        f.append(sr / lag if ac[lag] > 0.45 else np.nan)
    return np.array(f)


def semis(a: float, b: float) -> float:
    return 12 * np.log2(a / b)


def pitch_report(x: np.ndarray, sr: int) -> tuple[float, float, float]:
    """(median Hz, start offset in semitones, biggest 0.3 s window jump in semitones)"""
    f = f0_track(x, sr)
    v = f[~np.isnan(f)]
    if len(v) < 10:
        return float("nan"), 0.0, 0.0
    med = float(np.median(v))
    head = f[:50]; head = head[~np.isnan(head)]
    start = semis(float(np.median(head)), med) if len(head) >= 5 else 0.0
    wins = [np.nanmedian(f[i:i + 30]) for i in range(0, len(f) - 30, 30) if np.sum(~np.isnan(f[i:i + 30])) >= 8]
    jump = max((abs(semis(wins[i + 1], wins[i])) for i in range(len(wins) - 1)), default=0.0)
    return med, start, jump


def norm(t: str) -> list[str]:
    t = t.lower().replace("-", " ")
    return re.findall(r"[a-z0-9']+", t)


def word_diff(ref: str, hyp: str) -> tuple[float, str]:
    import difflib
    r, h = norm(ref), norm(hyp)
    sm = difflib.SequenceMatcher(a=r, b=h)
    bad, miss = [], 0
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            continue
        hyp = h[j1:j2]
        # whisper writes numbers as digits ("1761") and pi as "pie": not a narration error
        if hyp and all(re.fullmatch(r"[\d,.]+(st|nd|rd|th)?|pie|pi", x) for x in hyp) and op == "replace":
            continue
        miss += max(i2 - i1, j2 - j1)
        bad.append(f"{' '.join(r[i1:i2]) or '-'} => {' '.join(hyp) or '-'}")
    return miss / max(1, len(r)), "; ".join(bad)


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("folder")
    ap.add_argument("--no-asr", action="store_true")
    ap.add_argument("--only")
    ap.add_argument("--model", default="small.en")
    a = ap.parse_args()
    folder = Path(a.folder)
    man = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    only = set(a.only.split(",")) if a.only else None
    asr = None
    if not a.no_asr:
        try:
            from faster_whisper import WhisperModel
            asr = WhisperModel(a.model, device="cpu", compute_type="int8")
        except ImportError:
            print("(faster-whisper not installed: skipping word check)")
    meds = {}
    rows = []
    for ln in man:
        if only and ln["id"] not in only:
            continue
        p = folder / f"{ln['id']}.mp3"
        if not p.exists():
            continue
        x = load(p)
        e0, e1 = edge_level(x, SR)
        cl = clicks(x, SR)
        med, start, jump = pitch_report(x, SR)
        meds[ln["id"]] = med
        wd, bad = (0.0, "")
        if asr:
            pad = np.zeros(SR // 2, dtype=np.float32)  # whisper skips words on clips that start abruptly
            segs, _ = asr.transcribe(np.concatenate([pad, x, pad]), language="en", beam_size=5)  # numpy 16 kHz: avoids PyAV version clash
            wd, bad = word_diff(ln["text"], " ".join(s.text for s in segs))
        rows.append([ln["id"], e0, e1, cl, med, start, jump, wd, bad])
    allmed = float(np.nanmedian([m for m in meds.values()]))
    flagged = 0
    print(f"{'line':5} {'edgeIn':>6} {'edgeOut':>7} {'clicks':>6} {'F0':>5} {'vsAll':>6} {'start':>6} {'jump':>5} {'wordErr':>7}  notes")
    for i, (lid, e0, e1, cl, med, start, jump, wd, bad) in enumerate(rows):
        vs_all = semis(med, allmed) if med == med else 0.0
        prev = rows[i - 1][4] if i else med
        step = semis(med, prev) if med == med and prev == prev else 0.0
        why = []
        if e0 > 0.05: why.append("hard start")
        if e1 > 0.05: why.append("hard end")
        if cl: why.append(f"click@{cl[:3]}")
        if abs(start) > 9: why.append(f"start {start:+.1f}st")
        if abs(vs_all) > 4: why.append(f"line pitch {vs_all:+.1f}st")
        if abs(step) > 5: why.append(f"jump from prev {step:+.1f}st")
        if wd > 0.08: why.append(f"words: {bad}")
        flagged += bool(why)
        print(f"{lid:5} {e0:6.2f} {e1:7.2f} {len(cl):6d} {med:5.0f} {vs_all:+6.1f} {start:+6.1f} {jump:5.1f} {wd:7.2f}  {'FLAG ' + ', '.join(why) if why else 'ok'}")
    if asr and (folder / "sections").exists():
        for sj in sorted((folder / "sections").glob("S*.json")):
            take = json.loads(sj.read_text(encoding="utf-8"))
            spoken = re.sub(r"\[[^\]]*\]", " ", take["text"])
            segs, _ = asr.transcribe(load(sj.with_suffix(".mp3")), language="en", beam_size=5)
            wd, bad = word_diff(spoken, " ".join(x.text for x in segs))
            if wd > 0.05:
                flagged += 1
            print(f"section {sj.stem}: word error {wd:.2f} {'FLAG ' + bad if wd > 0.05 else 'ok'}")
    print(f"[{'OK' if not flagged else 'CHECK'}] {flagged}/{len(rows)} lines flagged (median pitch {allmed:.0f} Hz)")


if __name__ == "__main__":
    main()
