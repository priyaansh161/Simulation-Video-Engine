"""Generate all audio assets for Awkward Scale 04 (Gojo Satoru vs. Minato Namikaze)
via ElevenLabs Creator workspace (ELEVENLABS_API_KEY_PROD):
  1. Two distinct character voices (Gojo: charismatic sharp tenor, Minato: calm composed baritone)
     for all 17 dialogue lines -> engine/public/voice/v004/D001.mp3 .. D017.mp3 + .words.json + manifest.json
  2. Export clean toggleable YouTube captions -> videos/awkward-scale-04-gojo-vs-minato/captions.srt
  3. 10 original anime combat SFX -> engine/public/sfx/v004_*.mp3
  4. 3 escalating instrumental battle music tracks -> engine/public/music/v004_*.mp3
"""
import base64
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

from env import ROOT, load_env

env = load_env()
KEY = env.get("ELEVENLABS_API_KEY_PROD") or env.get("ELEVENLABS_API_KEY")
if not KEY:
    sys.exit("Missing ELEVENLABS_API_KEY_PROD in .env")

VOICE_DIR = ROOT / "engine" / "public" / "voice" / "v004"
SFX_DIR = ROOT / "engine" / "public" / "sfx"
MUSIC_DIR = ROOT / "engine" / "public" / "music"
VID_DIR = ROOT / "videos" / "awkward-scale-04-gojo-vs-minato"
VOICE_DIR.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)
MUSIC_DIR.mkdir(parents=True, exist_ok=True)

DIALOGUES = [
    {"id": "D001", "act": 1, "at": 5.5,  "speaker": "gojo",   "text": "Whoa... a teleporter? Let's see how fast you really are."},
    {"id": "D002", "act": 1, "at": 10.5, "speaker": "minato", "text": "I'm sorry, but I hold responsibilities, and I have to take care of them."},
    {"id": "D003", "act": 1, "at": 32.5, "speaker": "gojo",   "text": "Missed. Try closer."},
    {"id": "D004", "act": 1, "at": 58.0, "speaker": "minato", "text": "Not a physical shield... he's dividing the space itself."},
    {"id": "D005", "act": 1, "at": 83.2, "speaker": "gojo",   "text": "Lapse: Blue."},
    {"id": "D006", "act": 2, "at": 18.5, "speaker": "gojo",   "text": "Cute trick. Now dodge the opposite. Reversal: Red."},
    {"id": "D007", "act": 2, "at": 34.0, "speaker": "minato", "text": "I won't let you destroy this town."},
    {"id": "D008", "act": 2, "at": 66.0, "speaker": "gojo",   "text": "Okay... now I'm actually awake."},
    {"id": "D009", "act": 3, "at": 6.0,  "speaker": "gojo",   "text": "No marks left to run to, Yellow Flash."},
    {"id": "D010", "act": 3, "at": 26.0, "speaker": "minato", "text": "If ordinary speed can't reach you... then I'll break the scale."},
    {"id": "D011", "act": 3, "at": 59.5, "speaker": "gojo",   "text": "Ha! Now THAT'S a punch!"},
    {"id": "D012", "act": 3, "at": 88.5, "speaker": "gojo",   "text": "Lapse Blue. Reversal Red... Hollow Technique: Purple."},
    {"id": "D013", "act": 4, "at": 82.0, "speaker": "gojo",   "text": "Still standing? Let's end this. I am the strongest."},
    {"id": "D014", "act": 5, "at": 7.5,  "speaker": "minato", "text": "One opening... that's all I need."},
    {"id": "D015", "act": 5, "at": 22.5, "speaker": "gojo",   "text": "Domain Expansion... Unlimited Void."},
    {"id": "D016", "act": 5, "at": 54.5, "speaker": "gojo",   "text": "You're fast. Really fast. Just not untouchable."},
    {"id": "D017", "act": 5, "at": 68.0, "speaker": "minato", "text": "Infinity... I couldn't reach it."},
]

SFX_SPECS = [
    ("v004_kunai_throw",     "Sharp metallic ninja kunai throwing knives whistling through air and clinking into asphalt, anime combat sound effect", 2.5, False),
    ("v004_raijin_blink",    "Instantaneous golden lightning teleport flash thunderclap zip, crisp anime speed blink sound effect", 1.8, False),
    ("v004_infinity_hum",    "Ethereal resonant crystalline spatial barrier hum with subtle low-frequency gravity deceleration shimmer", 5.0, True),
    ("v004_rasengan",        "High-RPM spiraling chakra wind vortex sphere spinning intensely then slamming into concrete with a heavy shockwave", 4.0, False),
    ("v004_blue_vortex",     "Deep gravitational vacuum singularity roaring and sucking cars, metal, and debris violently inward", 6.0, True),
    ("v004_red_blast",       "Blinding supersonic crimson plasma cannon shockwave blast with explosive bass drop and shattering glass", 4.5, False),
    ("v004_guiding_thunder", "Mystical golden space-time barrier portal opening with swirling harmonic energy swallow and teleport warp whoosh", 5.0, False),
    ("v004_kcm_ignite",      "Explosive golden fire chakra aura igniting with roaring flames, electric crackle, and Mach 10 sonic boom", 5.0, False),
    ("v004_purple_clash",    "Cataclysmic superheated plasma spheres colliding in a city with thunderous lightning arcs, cracking earth, and melting steel", 8.0, True),
    ("v004_domain_void",     "Reality shattering like cosmic glass expanding into an eerie silent deep-space harmonic void chime", 6.5, False),
]

MUSIC_SPECS = [
    ("v004_battle_tension",   "Cinematic instrumental anime action battle score, tense pulsing Japanese taiko drums, sleek dark electronic synth bass, sharp staccato orchestral strings, high-stakes urban duel, no vocals", 90),
    ("v004_battle_overdrive", "Epic high-tempo instrumental anime climax battle anthem, thunderous orchestral brass, soaring electric guitar riffs, driving taiko percussion, intense heroic energy clash, no vocals", 90),
    ("v004_void_aftermath",   "Haunting ethereal deep-space ambient synth pad transitioning into quiet reflective solo piano with gentle wind, bittersweet cinematic aftermath, no vocals", 65),
]


def api_json(url, body=None, timeout=180):
    data = json.dumps(body).encode() if body is not None else None
    headers = {"xi-api-key": KEY}
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method="POST" if data is not None else "GET")
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            err = e.read()[:250]
            if attempt == 2:
                raise RuntimeError(f"HTTP {e.code} on {url}: {err!r}")
            time.sleep(3)


def api_bytes(url, body, timeout=300):
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode(),
        headers={"xi-api-key": KEY, "Content-Type": "application/json"},
        method="POST",
    )
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            err = e.read()[:250]
            if attempt == 4:
                raise RuntimeError(f"HTTP {e.code} on {url}: {err!r}")
            wait_s = 12 if e.code == 429 else 4
            print(f"    [RETRY] HTTP {e.code}, waiting {wait_s}s...")
            time.sleep(wait_s)


def pick_voices():
    data = api_json("https://api.elevenlabs.io/v1/voices")
    voices = data.get("voices", [])
    by_name = {v["name"].lower(): v["voice_id"] for v in voices}

    # Gojo: sharp, confident, charismatic younger male voice
    gojo_id = None
    for cand in ["charlie", "liam", "callum", "josh", "will", "chris", "eric"]:
        for name, vid in by_name.items():
            if name.startswith(cand):
                gojo_id = vid
                gojo_name = name
                break
        if gojo_id:
            break

    # Minato: calm, warm, composed, duty-bound baritone (distinct from Gojo!)
    minato_id = None
    for cand in ["brian", "daniel", "george", "adam", "bill", "roger"]:
        for name, vid in by_name.items():
            if name.startswith(cand) and vid != gojo_id:
                minato_id = vid
                minato_name = name
                break
        if minato_id:
            break

    if not gojo_id:
        gojo_id, gojo_name = voices[0]["voice_id"], voices[0]["name"]
    if not minato_id:
        minato_id, minato_name = voices[min(1, len(voices) - 1)]["voice_id"], voices[min(1, len(voices) - 1)]["name"]

    print(f"[VOICES] Gojo = {gojo_name} ({gojo_id}) | Minato = {minato_name} ({minato_id})")
    return gojo_id, minato_id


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


def fmt_srt_time(sec):
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    gojo_id, minato_id = pick_voices()

    # 1. Generate all 17 character dialogue lines
    print("\n[1/3] Generating 17 dual-character dialogue lines...")
    manifest = []
    for d in DIALOGUES:
        mp3_path = VOICE_DIR / f"{d['id']}.mp3"
        w_path = VOICE_DIR / f"{d['id']}.words.json"
        if mp3_path.exists() and w_path.exists():
            dur = json.loads(w_path.read_text(encoding="utf-8"))["duration"]
            print(f"  [SKIP] {d['id']} ({d['speaker']}) {dur:.2f}s")
            manifest.append({**d, "duration": dur})
            continue
        vid = gojo_id if d["speaker"] == "gojo" else minato_id
        settings = (
            {"stability": 0.42, "similarity_boost": 0.82, "style": 0.35, "speed": 1.03, "use_speaker_boost": True}
            if d["speaker"] == "gojo"
            else {"stability": 0.62, "similarity_boost": 0.82, "style": 0.22, "speed": 0.98, "use_speaker_boost": True}
        )
        res = api_json(
            f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128",
            {"text": d["text"], "model_id": "eleven_multilingual_v2", "voice_settings": settings},
        )
        mp3_path.write_bytes(base64.b64decode(res["audio_base64"]))
        al = res.get("normalized_alignment") or res["alignment"]
        words = words_from(al)
        dur = round((words[-1]["end"] if words else al["character_end_times_seconds"][-1]) + 0.12, 2)
        w_path.write_text(json.dumps({"duration": dur, "words": words}, indent=1), encoding="utf-8")
        print(f"  [OK] {d['id']} ({d['speaker']:<6s}) {dur:4.2f}s | {d['text']}")
        manifest.append({**d, "duration": dur})

    (VOICE_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    # Export toggleable YouTube captions (.srt) — ZERO burned-in subtitles!
    srt_lines = []
    for i, m in enumerate(manifest, start=1):
        g_start = (m["act"] - 1) * 96.0 + m["at"]
        g_end = g_start + m["duration"]
        speaker_tag = "Gojo Satoru" if m["speaker"] == "gojo" else "Minato Namikaze"
        srt_lines.append(f"{i}\n{fmt_srt_time(g_start)} --> {fmt_srt_time(g_end)}\n[{speaker_tag}] {m['text']}\n")
    srt_path = VID_DIR / "captions.srt"
    srt_path.write_text("\n".join(srt_lines), encoding="utf-8")
    print(f"[OK] Exported YouTube CC captions: {srt_path}")

    # 2. Generate 10 original anime combat SFX
    print("\n[2/3] Generating 10 anime combat SFX...")
    for name, prompt, secs, loop in SFX_SPECS:
        out = SFX_DIR / f"{name}.mp3"
        if out.exists():
            print(f"  [SKIP] sfx/{name}.mp3")
            continue
        body = {"text": prompt, "prompt_influence": 0.48, "duration_seconds": secs}
        if loop:
            body["loop"] = True
        audio = api_bytes("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128", body)
        out.write_bytes(audio)
        print(f"  [OK] sfx/{name}.mp3 ({len(audio)//1024} KB)")

    # 3. Generate 3 escalating instrumental battle music tracks
    print("\n[3/3] Generating 3 instrumental anime battle music tracks...")
    for name, prompt, secs in MUSIC_SPECS:
        out = MUSIC_DIR / f"{name}.mp3"
        if out.exists():
            print(f"  [SKIP] music/{name}.mp3")
            continue
        audio = api_bytes(
            "https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",
            {"prompt": prompt, "music_length_ms": int(secs * 1000), "force_instrumental": True},
            timeout=600,
        )
        out.write_bytes(audio)
        print(f"  [OK] music/{name}.mp3 ({len(audio)//1024} KB)")

    print("\n[DONE] All v004 voices, captions.srt, SFX, and battle music generated!")


if __name__ == "__main__":
    main()
