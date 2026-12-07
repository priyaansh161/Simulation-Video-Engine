"""Accurate word timings for narration: local faster-whisper timestamps matched onto the script's words.

ElevenLabs v4 character timings drift (v006 S0, 2026-12-07: "This is pi" came back ~0.5 s late, so the
line split cut a word in half). Whisper hears the actual audio, so its word times are used wherever a
script word matches a heard word; unmatched words (numbers like "point one four" heard as "0.14") are
interpolated between their matched neighbours using the ElevenLabs spacing.

    from align_words import refine_words, quiet_cut
    words = refine_words(section_mp3, words)          # words: [{w, start, end, p}] from words_from_alignment
    t = quiet_cut(section_mp3, after_end, before_start)  # quietest moment in a gap: where to split lines
"""
from __future__ import annotations

import difflib
import re
import subprocess
from functools import lru_cache
from pathlib import Path

import numpy as np

SR = 16000


def load16k(path: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


@lru_cache(maxsize=1)
def _model(name: str = "small.en"):
    from faster_whisper import WhisperModel
    return WhisperModel(name, device="cpu", compute_type="int8")


def _n(w: str) -> str:
    return re.sub(r"[^a-z0-9']", "", w.lower())


def heard_words(path: Path) -> list[tuple[str, float, float]]:
    segs, _ = _model().transcribe(load16k(path), language="en", beam_size=5, word_timestamps=True)
    return [(_n(w.word), float(w.start), float(w.end)) for s in segs for w in s.words if _n(w.word)]


def refine_words(path: Path, words: list[dict]) -> list[dict]:
    """Return a copy of words with start/end from whisper where the word was heard. Needs faster-whisper;
    returns words unchanged if it isn't installed."""
    try:
        heard = heard_words(path)
    except ImportError:
        return words
    ref = [_n(w["w"]) for w in words]
    sm = difflib.SequenceMatcher(a=ref, b=[h[0] for h in heard], autojunk=False)
    times: list[tuple[float, float] | None] = [None] * len(words)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            _, s, e = heard[blk.b + k]
            times[blk.a + k] = (s, e)
    out = [dict(w) for w in words]
    for i, t in enumerate(times):
        if t:
            out[i]["start"], out[i]["end"] = round(t[0], 3), round(t[1], 3)
    # interpolate unmatched runs between matched anchors, keeping ElevenLabs' relative spacing
    i = 0
    while i < len(out):
        if times[i]:
            i += 1
            continue
        j = i
        while j < len(out) and not times[j]:
            j += 1
        a_el = words[i - 1]["end"] if i > 0 else 0.0
        b_el = words[j]["start"] if j < len(out) else words[-1]["end"]
        a_new = out[i - 1]["end"] if i > 0 else max(0.0, words[i]["start"] + (out[j]["start"] - words[j]["start"] if j < len(out) else 0))
        b_new = out[j]["start"] if j < len(out) else a_new + (b_el - a_el)
        span_el, span_new = max(1e-3, b_el - a_el), max(1e-3, b_new - a_new)
        for k in range(i, j):
            out[k]["start"] = round(a_new + (words[k]["start"] - a_el) / span_el * span_new, 3)
            out[k]["end"] = round(a_new + (words[k]["end"] - a_el) / span_el * span_new, 3)
        i = j
    return out


def quiet_cut(path: Path, t0: float, t1: float, frame: float = 0.01) -> float:
    """Middle of the longest near-silent run in [t0, t1] (the natural place to split two lines)."""
    x = load16k(path)
    n = int(frame * SR)
    i0, i1 = int(t0 / frame), max(int(t0 / frame) + 1, int(t1 / frame))
    env = np.array([np.sqrt(np.mean(x[k * n:(k + 1) * n] ** 2)) if k * n < len(x) else 0.0 for k in range(i0, i1)])
    if len(env) == 0:
        return round((t0 + t1) / 2, 3)
    quiet = env <= max(env.min() * 2.0, np.sqrt(np.mean(x ** 2)) * 0.06)
    best, cur, best_end = 0, 0, len(env) // 2
    for k, q in enumerate(quiet):
        cur = cur + 1 if q else 0
        if cur > best:
            best, best_end = cur, k
    mid = best_end - best / 2 + 0.5 if best else int(np.argmin(env))
    return round(t0 + mid * frame, 3)
