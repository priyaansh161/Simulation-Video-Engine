"""Generate a sound effect with ElevenLabs into engine/public/sfx/<name>.mp3.

Usage: python sfx.py <name> "<description>" [--seconds 5] [--loop] [--final]
  --final  use the Creator-plan workspace key (for videos that get uploaded). Default: free workspace (tests).
"""
import argparse
import json
import sys
import urllib.error
import urllib.request

from env import ROOT, load_env
import el_budget

ap = argparse.ArgumentParser()
ap.add_argument("name")
ap.add_argument("text")
ap.add_argument("--seconds", type=float, default=None)
ap.add_argument("--influence", type=float, default=0.45, help="0..1, how literally to follow the prompt")
ap.add_argument("--loop", action="store_true")
ap.add_argument("--final", action="store_true")
ap.add_argument("--yes", action="store_true", help="Confirm the quoted credit cost")
a = ap.parse_args()

env = load_env()
key = env.get("ELEVENLABS_API_KEY_PROD") if a.final else env.get("ELEVENLABS_API_KEY")
if not key:
    sys.exit("Missing ElevenLabs key")
before = el_budget.gate(key, "sfx", el_budget.sfx_cost(a.seconds), a.yes)
body = {"text": a.text, "prompt_influence": a.influence}
if a.seconds:
    body["duration_seconds"] = a.seconds
if a.loop:
    body["loop"] = True
req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128",
                             data=json.dumps(body).encode(),
                             headers={"xi-api-key": key, "Content-Type": "application/json"}, method="POST")
try:
    audio = urllib.request.urlopen(req, timeout=180).read()
except urllib.error.HTTPError as e:
    sys.exit(f"ElevenLabs error {e.code}: {e.read()[:300]!r}")
el_budget.report(key, before)
out = ROOT / "engine" / "public" / "sfx"
out.mkdir(parents=True, exist_ok=True)
(out / f"{a.name}.mp3").write_bytes(audio)
print(f"[OK] sfx/{a.name}.mp3 ({len(audio)//1024} KB) via {'CREATOR' if a.final else 'FREE'} workspace")
