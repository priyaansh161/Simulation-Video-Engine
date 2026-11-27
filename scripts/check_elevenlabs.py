"""Check the ElevenLabs key: account, models, voices, and a short voice sample."""
import json
import sys
import urllib.error
import urllib.request

from env import ROOT, load_env, mask

API = "https://api.elevenlabs.io"
key = load_env().get("ELEVENLABS_API_KEY", "")
print("ELEVENLABS_API_KEY:", mask(key))
if not key:
    sys.exit("No key found in .env")


def call(path, body=None, raw=False):
    req = urllib.request.Request(
        API + path,
        data=json.dumps(body).encode() if body else None,
        headers={"xi-api-key": key, "Content-Type": "application/json"},
        method="POST" if body else "GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
            return data if raw else json.loads(data)
    except urllib.error.HTTPError as e:
        return {"_error": e.code, "_detail": e.read().decode(errors="replace")[:300]}


ok = True

sub = call("/v1/user/subscription")
if "_error" in sub:
    ok = False
    print("[FAIL] User/subscription:", sub)
else:
    used, limit = sub.get("character_count"), sub.get("character_limit")
    print(f"[OK]   Plan: {sub.get('tier')} | characters used {used:,} of {limit:,}"
          f" | commercial license: {sub.get('can_use_commercial_license', sub.get('tier') != 'free')}")

models = call("/v1/models")
if isinstance(models, dict) and "_error" in models:
    ok = False
    print("[FAIL] Models:", models)
else:
    print("[OK]   Models:", ", ".join(m["model_id"] for m in models[:6]))

voices = call("/v1/voices")
voice_id = None
if "_error" in voices:
    ok = False
    print("[FAIL] Voices:", voices)
else:
    vs = voices.get("voices", [])
    print(f"[OK]   Voices available: {len(vs)}")
    pick = next((v for v in vs if "narrat" in json.dumps(v.get("labels", {})).lower()), vs[0] if vs else None)
    if pick:
        voice_id = pick["voice_id"]
        print(f"       Test voice: {pick['name']}")

if voice_id:
    text = ("Welcome to Awkward Scale. Where reality gets pushed... "
            "until it gets awkward.")
    audio = call(f"/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
                 {"text": text, "model_id": "eleven_multilingual_v2"}, raw=True)
    if isinstance(audio, dict):
        ok = False
        print("[FAIL] Text to Speech:", audio)
    else:
        out = ROOT / "out" / "test_elevenlabs.mp3"
        out.parent.mkdir(exist_ok=True)
        out.write_bytes(audio)
        print(f"[OK]   Text to Speech: saved {out} ({len(audio)//1024} KB)")

print("\nRESULT:", "ALL GOOD" if ok else "SOME CHECKS FAILED")
