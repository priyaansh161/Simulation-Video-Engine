"""Generate instrumental music with ElevenLabs Music. Usage: python music.py <name> "<prompt>" <seconds> [--final]"""
import json
import sys
import urllib.error
import urllib.request

from env import ROOT, load_env
import el_budget

name, prompt, secs = sys.argv[1], sys.argv[2], float(sys.argv[3])
env = load_env()
key = env.get("ELEVENLABS_API_KEY_PROD") if "--final" in sys.argv else env.get("ELEVENLABS_API_KEY")
before = el_budget.gate(key, f"music {secs:.0f}s", el_budget.music_cost(secs), "--yes" in sys.argv)
req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",
                             data=json.dumps({"prompt": prompt, "music_length_ms": int(secs * 1000), "force_instrumental": True}).encode(),
                             headers={"xi-api-key": key, "Content-Type": "application/json"}, method="POST")
try:
    audio = urllib.request.urlopen(req, timeout=600).read()
except urllib.error.HTTPError as e:
    sys.exit(f"Music error {e.code}: {e.read()[:400]!r}")
out = ROOT / "engine" / "public" / "music"
out.mkdir(parents=True, exist_ok=True)
(out / f"{name}.mp3").write_bytes(audio)
el_budget.report(key, before)
print(f"[OK] music/{name}.mp3 {len(audio)//1024} KB")
