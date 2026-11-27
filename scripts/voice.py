"""Generate narration with ElevenLabs plus per-word timings for animation sync.

Usage: python voice.py <script.txt> <out_name> [--voice VOICE_ID] [--model eleven_multilingual_v2] [--final]
  --final  uses the Creator-plan workspace key (commercial licence). Without it: free workspace, tests only.
Writes engine/public/voice/<out_name>.mp3 and <out_name>.words.json:
  {"duration": 12.3, "words": [{"w": "Walk", "start": 0.12, "end": 0.40}, ...]}
"""
import argparse
import base64
import json
import re
import sys
import urllib.error
import urllib.request

from env import ROOT, load_env

ap = argparse.ArgumentParser()
ap.add_argument("script")
ap.add_argument("name")
ap.add_argument("--voice")
ap.add_argument("--model", default="eleven_multilingual_v2")
ap.add_argument("--final", action="store_true", help="use the Creator-plan workspace key (final narration for upload)")
a = ap.parse_args()

env = load_env()
key = env.get("ELEVENLABS_API_KEY_PROD") if a.final else env.get("ELEVENLABS_API_KEY")
if not key:
    sys.exit("Missing ElevenLabs key in .env (" + ("ELEVENLABS_API_KEY_PROD" if a.final else "ELEVENLABS_API_KEY") + ")")
print("Workspace:", "CREATOR (final)" if a.final else "FREE (test)")
voice = a.voice or env.get("ELEVENLABS_VOICE_ID") or "JBFqnCBsd6RMkjVDRZzb"  # library voice "George" until ours exists
text = open(a.script, encoding="utf-8").read().strip()

req = urllib.request.Request(
    f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
    data=json.dumps({"text": text, "model_id": a.model,
                     "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.15}}).encode(),
    headers={"xi-api-key": key, "Content-Type": "application/json"}, method="POST")
try:
    data = json.loads(urllib.request.urlopen(req, timeout=180).read())
except urllib.error.HTTPError as e:
    sys.exit(f"ElevenLabs error {e.code}: {e.read()[:300]!r}")

al = data.get("normalized_alignment") or data["alignment"]
chars, starts, ends = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
words, cur = [], None
for c, s, e in zip(chars, starts, ends):
    if re.match(r"[\w'’\.\-%]", c):
        if cur is None:
            cur = {"w": "", "start": s, "end": e}
        cur["w"] += c
        cur["end"] = e
    elif cur is not None:
        cur["w"] = cur["w"].strip(".")
        words.append(cur)
        cur = None
if cur:
    cur["w"] = cur["w"].strip(".")
    words.append(cur)

out = ROOT / "engine" / "public" / "voice"
out.mkdir(parents=True, exist_ok=True)
(out / f"{a.name}.mp3").write_bytes(base64.b64decode(data["audio_base64"]))
dur = round(ends[-1] + 0.3, 2)
(out / f"{a.name}.words.json").write_text(json.dumps({"duration": dur, "words": words}, indent=1), encoding="utf-8")
print(f"[OK] {a.name}: {len(words)} words, {dur}s, {len(text)} characters used")
