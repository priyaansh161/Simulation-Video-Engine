"""Narrate a video script line by line, with per-word timings, for precise pacing.

Usage: python narrate.py <SCRIPT.md> <video_id> [--final] [--voice ID] [--only L012,L013]
Reads every '**VO:** ...' line in order -> engine/public/voice/<video_id>/L001.mp3 + L001.words.json
and writes engine/public/voice/<video_id>/manifest.json: [{id, text, duration, section, mood}]
Neighbouring lines are sent as previous_text / next_text so the delivery flows naturally.

Human delivery (CHANNEL_GITA section 3b): tag a line with a mood to change how it is performed:
  **VO (excited):** It just broke the sound barrier!
Moods: neutral (default), calm, curious, excited, tense, urgent, awe, sad, deadpan. Each sets
stability/style/speed (lower stability + higher style = more emotional range). Write the pauses into
the text itself (commas, full stops, "..." for a held beat); tighten_voice only caps over-long ones.
"""
import argparse
import base64
import json
import re
import sys
import time
import urllib.error
import urllib.request

from env import ROOT, load_env
from tighten_voice import PAUSE_CAPS, tighten_audio_and_words, words_from_alignment

# mood -> (stability, style, speed). Lower stability = wider pitch/energy swings; higher style = more acting.
MOODS = {
    "neutral": (0.45, 0.25, 1.00),
    "calm":    (0.60, 0.15, 0.95),
    "curious": (0.45, 0.30, 0.98),
    "excited": (0.32, 0.45, 1.06),
    "tense":   (0.38, 0.40, 1.00),
    "urgent":  (0.28, 0.55, 1.08),
    "awe":     (0.50, 0.35, 0.92),
    "sad":     (0.55, 0.30, 0.90),
    "deadpan": (0.70, 0.10, 0.97),
}

ap = argparse.ArgumentParser()
ap.add_argument("script")
ap.add_argument("video_id")
ap.add_argument("--final", action="store_true")
ap.add_argument("--voice")
ap.add_argument("--model", default="eleven_multilingual_v2")
ap.add_argument("--only")
ap.add_argument("--speed", type=float, default=1.0, help="Speed multiplier on top of each line's mood speed (default 1.0)")
ap.add_argument("--max-pause", type=float, default=PAUSE_CAPS["mid"], help="Cap for mid-phrase pauses with no punctuation (s)")
ap.add_argument("--raw", action="store_true", help="Skip automatic dead-air pause tightening")
a = ap.parse_args()

env = load_env()
key = env.get("ELEVENLABS_API_KEY_PROD") if a.final else env.get("ELEVENLABS_API_KEY")
if not key:
    sys.exit("Missing ElevenLabs key")
voice = a.voice or env.get("ELEVENLABS_VOICE_ID") or "JBFqnCBsd6RMkjVDRZzb"  # George

lines, section = [], ""
for raw in open(a.script, encoding="utf-8").read().splitlines():
    if raw.startswith("## "):
        section = raw[3:].strip()
    m = re.match(r"\*\*VO(?:\s*\(([a-z]+)\))?:\*\*\s*(.+)", raw.strip())
    if m:
        mood = (m.group(1) or "neutral").lower()
        if mood not in MOODS:
            sys.exit(f"Unknown mood '{mood}' in: {raw.strip()[:80]}  (use one of: {', '.join(MOODS)})")
        lines.append({"id": f"L{len(lines) + 1:03d}", "text": m.group(2).strip(), "section": section, "mood": mood})

out = ROOT / "engine" / "public" / "voice" / a.video_id
out.mkdir(parents=True, exist_ok=True)
only = set(a.only.split(",")) if a.only else None
print(f"{len(lines)} lines, {sum(len(x['text']) for x in lines):,} characters | workspace: {'CREATOR (final)' if a.final else 'FREE (test)'}")


for i, ln in enumerate(lines):
    if only and ln["id"] not in only:
        continue
    stab, style, spd = MOODS[ln["mood"]]
    body = {"text": ln["text"], "model_id": a.model,
            "voice_settings": {"stability": stab, "similarity_boost": 0.8, "style": style,
                               "speed": round(min(1.2, max(0.7, spd * a.speed)), 3), "use_speaker_boost": True},
            "previous_text": lines[i - 1]["text"] if i > 0 else None,
            "next_text": lines[i + 1]["text"] if i + 1 < len(lines) else None}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"}, method="POST")
    for attempt in range(3):
        try:
            data = json.loads(urllib.request.urlopen(req, timeout=180).read())
            break
        except urllib.error.HTTPError as e:
            if attempt == 2:
                sys.exit(f"{ln['id']} failed: {e.code} {e.read()[:200]!r}")
            time.sleep(3)
    al = data.get("normalized_alignment") or data["alignment"]
    mp3_file = out / f"{ln['id']}.mp3"
    mp3_file.write_bytes(base64.b64decode(data["audio_base64"]))
    words = words_from_alignment(al)
    if a.raw:
        dur = round((words[-1]["end"] if words else al["character_end_times_seconds"][-1]) + 0.08, 2)
        saved = 0.0
    else:
        dur, words, saved = tighten_audio_and_words(mp3_file, words, max_pause=a.max_pause)
    (out / f"{ln['id']}.words.json").write_text(json.dumps({"duration": dur, "words": words}, indent=1), encoding="utf-8")
    ln["duration"] = dur
    trim_note = f" (-{saved:.2f}s)" if saved >= 0.06 else ""
    print(f"  {ln['id']} {dur:5.2f}s{trim_note:10s} [{ln['mood']}] {ln['text'][:62]}")

manifest_path = out / "manifest.json"
old = {x["id"]: x for x in json.loads(manifest_path.read_text())} if manifest_path.exists() else {}
for ln in lines:
    if "duration" not in ln and ln["id"] in old:
        ln["duration"] = old[ln["id"]].get("duration")
manifest_path.write_text(json.dumps(lines, indent=1), encoding="utf-8")
total = sum(x.get("duration") or 0 for x in lines)
print(f"[OK] manifest: {len(lines)} lines, {total / 60:.1f} min of speech")
