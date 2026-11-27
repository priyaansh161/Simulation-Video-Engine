"""Narrate a video script line by line, with per-word timings, for precise pacing.

Usage: python narrate.py <SCRIPT.md> <video_id> [--final] [--voice ID] [--only L012,L013]
Reads every '**VO:** ...' line in order -> engine/public/voice/<video_id>/L001.mp3 + L001.words.json
and writes engine/public/voice/<video_id>/manifest.json: [{id, text, duration, section}]
Neighbouring lines are sent as previous_text / next_text so the delivery flows naturally.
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

ap = argparse.ArgumentParser()
ap.add_argument("script")
ap.add_argument("video_id")
ap.add_argument("--final", action="store_true")
ap.add_argument("--voice")
ap.add_argument("--model", default="eleven_multilingual_v2")
ap.add_argument("--only")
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
    m = re.match(r"\*\*VO:\*\*\s*(.+)", raw.strip())
    if m:
        lines.append({"id": f"L{len(lines) + 1:03d}", "text": m.group(1).strip(), "section": section})

out = ROOT / "engine" / "public" / "voice" / a.video_id
out.mkdir(parents=True, exist_ok=True)
only = set(a.only.split(",")) if a.only else None
print(f"{len(lines)} lines, {sum(len(x['text']) for x in lines):,} characters | workspace: {'CREATOR (final)' if a.final else 'FREE (test)'}")


def words_from(al):
    words, cur = [], None
    for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if re.match(r"[\w'’\.\-%,]", ch):
            if cur is None:
                cur = {"w": "", "start": s, "end": e}
            cur["w"] += ch
            cur["end"] = e
        elif cur is not None:
            cur["w"] = cur["w"].strip(".,")
            words.append(cur)
            cur = None
    if cur:
        cur["w"] = cur["w"].strip(".,")
        words.append(cur)
    return words


for i, ln in enumerate(lines):
    if only and ln["id"] not in only:
        continue
    body = {"text": ln["text"], "model_id": a.model,
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.15, "use_speaker_boost": True},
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
    (out / f"{ln['id']}.mp3").write_bytes(base64.b64decode(data["audio_base64"]))
    dur = round(al["character_end_times_seconds"][-1] + 0.15, 2)
    (out / f"{ln['id']}.words.json").write_text(json.dumps({"duration": dur, "words": words_from(al)}, indent=1), encoding="utf-8")
    ln["duration"] = dur
    print(f"  {ln['id']} {dur:5.2f}s  {ln['text'][:70]}")

manifest_path = out / "manifest.json"
old = {x["id"]: x for x in json.loads(manifest_path.read_text())} if manifest_path.exists() else {}
for ln in lines:
    if "duration" not in ln and ln["id"] in old:
        ln["duration"] = old[ln["id"]].get("duration")
manifest_path.write_text(json.dumps(lines, indent=1), encoding="utf-8")
total = sum(x.get("duration") or 0 for x in lines)
print(f"[OK] manifest: {len(lines)} lines, {total / 60:.1f} min of speech")
