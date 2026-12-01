"""Tighten narration audio & word timestamps to eliminate long dead-air pauses (Engine v4 pacing fix).

Uses ElevenLabs per-word timestamps + FFmpeg to:
  1. Trim leading silence before the first spoken word (<= 0.04 s)
  2. Compress any internal full-stop / sentence pause > max_pause (default 0.28 s) down to target_pause (0.22 s)
  3. Trim trailing silence after the last spoken word to a crisp tail_pad (default 0.08 s)
  4. Shift every word's start/end timestamp to match the tightened audio to the millisecond.

Can be imported by narrate.py / voice.py OR run standalone on an existing voice folder:
  python scripts/tighten_voice.py engine/public/voice/v001/L001.mp3
"""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path


def tighten_audio_and_words(
    mp3_path: Path,
    words: list[dict],
    *,
    max_pause: float = 0.28,
    target_pause: float = 0.22,
    lead_pad: float = 0.04,
    tail_pad: float = 0.08,
) -> tuple[float, list[dict], float]:
    """Tighten an MP3 in-place using word timestamps. Returns (new_duration, shifted_words, seconds_saved)."""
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

    # Build kept speech intervals [seg_start, seg_end] separated by cuts wherever a pause > max_pause
    first_start = max(0.0, words[0]["start"] - lead_pad)
    last_end = min(raw_dur, words[-1]["end"] + tail_pad)

    segments: list[tuple[float, float]] = []
    seg_start = first_start
    for i in range(len(words) - 1):
        w_end = words[i]["end"]
        nxt_start = words[i + 1]["start"]
        gap = nxt_start - w_end
        if gap > max_pause:
            # Keep half of target_pause after prev word and half before next word
            keep_after = min(gap * 0.5, target_pause * 0.55)
            keep_before = min(gap * 0.5, target_pause * 0.45)
            cut_end = min(nxt_start, w_end + keep_after)
            next_seg_start = max(cut_end, nxt_start - keep_before)
            if cut_end > seg_start + 0.01:
                segments.append((seg_start, cut_end))
            seg_start = next_seg_start
    if last_end > seg_start + 0.01:
        segments.append((seg_start, last_end))

    if not segments:
        return round(raw_dur, 2), words, 0.0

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
        {"w": w["w"], "start": map_time(w["start"]), "end": map_time(w["end"])}
        for w in words
    ]
    new_dur = round(sum(s1 - s0 for s0, s1 in segments), 2)
    saved = round(max(0.0, raw_dur - new_dur), 2)

    # Skip re-encoding if nothing meaningful was trimmed (< 0.06 s)
    if saved < 0.06 and len(segments) == 1:
        return round(new_words[-1]["end"] + tail_pad, 2), new_words, 0.0

    # Render tightened MP3 via FFmpeg atrim + brief 8 ms micro-fades to avoid clicks
    filters = []
    labels = []
    for idx, (s0, s1) in enumerate(segments):
        d = s1 - s0
        fade = min(0.008, d * 0.2)
        f_parts = [f"[0:a]atrim=start={s0:.4f}:end={s1:.4f},asetpts=PTS-STARTPTS"]
        if idx > 0 and fade > 0.001:
            f_parts.append(f"afade=t=in:d={fade:.4f}")
        if idx < len(segments) - 1 and fade > 0.001:
            f_parts.append(f"afade=t=out:st={max(0.0, d - fade):.4f}:d={fade:.4f}")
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
