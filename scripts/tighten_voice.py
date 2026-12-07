"""Trim dead air from narration while keeping a human, punctuation-shaped rhythm.

Uses ElevenLabs per-word timestamps + FFmpeg to:
  1. Trim leading silence before the first spoken word (<= 0.04 s)
  2. CAP (never stretch) each internal pause by what punctuation ends the previous word:
       mid-phrase 0.24 s · comma/semicolon/dash 0.35 s · full stop/?/! 0.60 s · ellipsis 0.90 s
     Pauses already shorter than their cap are left exactly as ElevenLabs spoke them.
     (The 2026-12-01 version squashed EVERY pause > 0.28 s to 0.22 s. The owner asked for that to kill
     boring empty gaps, and that goal stands: nothing longer than 0.6 s survives here, 0.9 s for "...".
     But one length for commas, full stops and dramatic beats sounded robotic: 2026-12-03.)
  3. Trim trailing silence after the last spoken word to a crisp tail_pad (default 0.08 s)
  4. Shift every word's start/end timestamp to match the tightened audio to the millisecond.

Words carry an optional "p" field (the punctuation that followed them); build them with
words_from_alignment(). Words without "p" (old .words.json files) fall back to the mid-phrase cap
for every gap, which is the old behaviour minus the over-squash.

Can be imported by narrate.py / voice.py OR run standalone on an existing voice folder:
  python scripts/tighten_voice.py engine/public/voice/v001/L001.mp3
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

PAUSE_CAPS = {"mid": 0.24, "comma": 0.35, "stop": 0.60, "ellipsis": 0.90}
_WORD_CH = re.compile(r"[\w'’\.\-%,]")
_PUNCT_CH = set(",;:—–-.?!…")


_FR = 0.005  # envelope frame (s)


def _envelope(mp3_path: Path):
    """5 ms RMS envelope of the file (numpy array) or None if numpy/ffmpeg fail."""
    try:
        import numpy as np
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3_path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        x = np.frombuffer(raw, dtype=np.float32)
        n = int(16000 * _FR)
        x = x[: len(x) // n * n].reshape(-1, n)
        return np.sqrt((x ** 2).mean(axis=1))
    except Exception:
        return None


def _is_quiet(env, t0: float, t1: float) -> bool:
    """True if [t0, t1] stays at least ~26 dB below the file's loud parts."""
    i0, i1 = max(0, int(t0 / _FR)), min(len(env), int(t1 / _FR) + 1)
    if i1 <= i0:
        return True
    loud = float(sorted(env)[int(len(env) * 0.9)]) or 1e-9
    return float(env[i0:i1].max()) < 0.05 * loud


def _quietest(env, t0: float, t1: float, prefer: str) -> float:
    """Time of the quietest frame in [t0, t1]; ties (within 1.3x of the minimum) go to the late/early side."""
    i0, i1 = max(0, int(t0 / _FR)), min(len(env), int(t1 / _FR) + 1)
    if i1 - i0 < 2:
        return max(0.0, t0 if prefer == "late" else t1)
    seg = env[i0:i1]
    ok = [i for i, v in enumerate(seg) if v <= 1.3 * seg.min() + 1e-5]
    i = ok[-1] if prefer == "late" else ok[0]
    return round((i0 + i) * _FR + (_FR / 2), 4)


def _tail_end(env, t0: float, t1: float, hold: float = 0.04) -> float | None:
    """First time after t0 where the voice stays truly silent (~30 dB under the loud parts) for `hold` s.
    Soft word endings ("-ly", "-s") fade slowly; whisper often ends the word before that fade does."""
    loud = float(sorted(env)[int(len(env) * 0.9)]) or 1e-9
    thr, need = 0.03 * loud, max(1, int(hold / _FR))
    i0, i1 = max(0, int(t0 / _FR)), min(len(env), int(t1 / _FR) + 1)
    run = 0
    for i in range(i0, i1):
        run = run + 1 if env[i] < thr else 0
        if run >= need:
            return round((i - need + 1) * _FR + _FR, 4)
    return None


def words_from_alignment(al: dict) -> list[dict]:
    """ElevenLabs character alignment -> [{w, start, end, p}] where p = punctuation right after the word."""
    words: list[dict] = []
    cur = None
    for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if _WORD_CH.match(ch):
            if cur is None:
                cur = {"w": "", "start": s, "end": e, "p": ""}
            cur["w"] += ch
            cur["end"] = e
            continue
        if cur is not None:
            words.append(_finish(cur))
            cur = None
        if words and ch in _PUNCT_CH:
            words[-1]["p"] += ch
    if cur is not None:
        words.append(_finish(cur))
    return words


def _finish(cur: dict) -> dict:
    raw = cur["w"]
    core = raw.rstrip(".,")
    cur["p"] = raw[len(core):] + cur["p"]  # "." / "," / "..." glued to the word go into p
    cur["w"] = core.lstrip(".,")
    return cur


def pause_cap(p: str | None, mid: float) -> float:
    if not p:
        return mid
    if "..." in p or "…" in p:
        return PAUSE_CAPS["ellipsis"]
    if any(c in p for c in ".?!"):
        return PAUSE_CAPS["stop"]
    if any(c in p for c in ",;:—–-"):
        return PAUSE_CAPS["comma"]
    return mid


def tighten_audio_and_words(
    mp3_path: Path,
    words: list[dict],
    *,
    max_pause: float = PAUSE_CAPS["mid"],
    lead_pad: float = 0.04,
    tail_pad: float = 0.08,
) -> tuple[float, list[dict], float]:
    """Tighten an MP3 in-place using word timestamps. Returns (new_duration, shifted_words, seconds_saved).

    max_pause is the cap for a gap with no punctuation; punctuated gaps use PAUSE_CAPS."""
    if not words:
        return 0.0, words, 0.0

    # Probe raw MP3 duration so our trims never exceed file length
    pr = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(mp3_path)],
        capture_output=True, text=True, check=True,
    )
    raw_dur = float(pr.stdout.strip() or 0.0)
    if raw_dur <= 0.05:
        return round(words[-1]["end"] + tail_pad, 2), words, 0.0

    # Build kept speech intervals [seg_start, seg_end] separated by cuts wherever a pause exceeds its cap
    first_start = max(0.0, words[0]["start"] - lead_pad)
    last_end = min(raw_dur, words[-1]["end"] + tail_pad)
    # Snap both file edges to the quietest 5 ms nearby, so a line never starts or ends mid-word
    # (word timestamps can be 30-80 ms off; v006 L001/L004 still clicked with a fixed pad).
    env = _envelope(mp3_path)
    if env is not None:
        first_start = _quietest(env, max(0.0, words[0]["start"] - 0.15), max(0.0, words[0]["start"] - 0.03), prefer="late")
        tail = _tail_end(env, words[-1]["end"] + 0.04, words[-1]["end"] + 0.7)
        last_end = min(raw_dur, tail if tail is not None else _quietest(env, words[-1]["end"] + 0.04, words[-1]["end"] + 0.25, prefer="early"))

    segments: list[tuple[float, float]] = []
    seg_start = first_start
    for i in range(len(words) - 1):
        w_end = words[i]["end"]
        nxt_start = words[i + 1]["start"]
        gap = nxt_start - w_end
        cap = pause_cap(words[i].get("p"), max_pause)
        if gap > cap:
            # Keep `cap` seconds of the pause: 55% after the previous word, 45% before the next
            keep_after = cap * 0.55
            keep_before = cap * 0.45
            cut_end = min(nxt_start, w_end + keep_after)
            next_seg_start = max(cut_end, nxt_start - keep_before)
            if env is not None and not _is_quiet(env, cut_end, next_seg_start):
                continue  # timestamps say "pause" but there's sound there: never cut speech
            if cut_end > seg_start + 0.01:
                segments.append((seg_start, cut_end))
            seg_start = next_seg_start
    if last_end > seg_start + 0.01:
        segments.append((seg_start, last_end))

    if not segments:
        segments = [(0.0, raw_dur)]

    # Map original timestamp -> tightened timeline timestamp
    def map_time(t_orig: float) -> float:
        acc = 0.0
        for s0, s1 in segments:
            if t_orig <= s0:
                return round(acc, 3)
            if t_orig <= s1:
                return round(acc + (t_orig - s0), 3)
            acc += (s1 - s0)
        return round(acc, 3)

    new_words = [
        {**w, "start": map_time(w["start"]), "end": map_time(w["end"])}
        for w in words
    ]
    new_dur = round(sum(s1 - s0 for s0, s1 in segments), 2)
    saved = round(max(0.0, raw_dur - new_dur), 2)

    # Always re-encode: even an untrimmed file needs its edge fades (2026-12-07: lines that started or
    # ended mid-waveform clicked at every line join, e.g. v006 L003/L020).
    # Render tightened MP3 via FFmpeg atrim + micro-fades on EVERY cut, including the file's own
    # start (10 ms) and end (15 ms), so no line can start or stop mid-waveform.
    filters = []
    labels = []
    for idx, (s0, s1) in enumerate(segments):
        d = s1 - s0
        fade = min(0.008, d * 0.2)
        f_in = min(0.010, d * 0.2) if idx == 0 else fade
        f_out = min(0.015, d * 0.2) if idx == len(segments) - 1 else fade
        f_parts = [f"[0:a]atrim=start={s0:.4f}:end={s1:.4f},asetpts=PTS-STARTPTS"]
        if f_in > 0.001:
            f_parts.append(f"afade=t=in:d={f_in:.4f}")
        if f_out > 0.001:
            f_parts.append(f"afade=t=out:st={max(0.0, d - f_out):.4f}:d={f_out:.4f}")
        lbl = f"[a{idx}]"
        filters.append(",".join(f_parts) + lbl)
        labels.append(lbl)

    if len(labels) == 1:
        fc = filters[0].rsplit("[a0]", 1)[0] + "[out]"
    else:
        fc = ";".join(filters) + f";{''.join(labels)}concat=n={len(labels)}:v=0:a=1[out]"

    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False, dir=mp3_path.parent) as tf:
        tmp_out = Path(tf.name)
    try:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(mp3_path), "-filter_complex", fc, "-map", "[out]",
             "-c:a", "libmp3lame", "-b:a", "128k", str(tmp_out)],
            check=True,
        )
        tmp_out.replace(mp3_path)
    finally:
        if tmp_out.exists():
            tmp_out.unlink(missing_ok=True)

    return new_dur, new_words, saved


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("Usage: python tighten_voice.py <file.mp3>")
    p = Path(sys.argv[1])
    wj = p.with_suffix(".words.json")
    data = json.loads(wj.read_text(encoding="utf-8"))
    dur, words, saved = tighten_audio_and_words(p, data["words"])
    wj.write_text(json.dumps({"duration": dur, "words": words}, indent=1), encoding="utf-8")
    print(f"[OK] {p.name}: {dur:.2f}s (saved {saved:.2f}s of dead air)")
    # NOTE: running this on an already-tightened file is safe (it only caps), but the old 0.22 s squash
    # cannot be undone. Re-narrate a line to get its natural pauses back.
