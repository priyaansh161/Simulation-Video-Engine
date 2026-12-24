"""Narrate a script with a digital voice from the Voicebox app: free, on this computer, no ElevenLabs credits.

ASK THE OWNER WHICH VOICE BEFORE RECORDING (owner, 2026-12-24). There is no default voice on purpose.
Usage: python voicebox_voice.py <SCRIPT.md> <video_id> --voice af_heart [--sections 1,2] [--only L003] [--overwrite] [--dry]
       python voicebox_voice.py --list        (every free Kokoro voice)
Run it with Python 3.12, with the Voicebox app open. Reads the same "**VO (mood):** ..." lines as narrate.py and writes the same files:
  engine/public/voice/<video_id>/L001.mp3 + L001.words.json + manifest.json
- Pace: never stretch audio and never use Voicebox's own speed setting (it stretches too, and smears the words). Use pauses.
- Names said wrong: add a spelling to voicebox_words.json (captions keep the script's word).
- Kokoro voices (Apache licence, fine for YouTube) have no moods; the mood is only noted in the manifest. OmniVoice is non-commercial: never use it.
"""
import argparse, difflib, json, re, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path

from env import ROOT

sys.stdout.reconfigure(encoding="utf-8")
BASE = "http://127.0.0.1:17493"


def call(path, data=None, raw=False):
    req = urllib.request.Request(BASE + path, data=json.dumps(data).encode() if data is not None else None, headers={"Content-Type": "application/json"})
    try:
        body = urllib.request.urlopen(req, timeout=60).read()
    except urllib.error.HTTPError as e:
        sys.exit(f"Voicebox said no to {path}: {e.read().decode(errors='replace')[:400]}")
    except urllib.error.URLError:
        sys.exit("Voicebox is not running. Open the Voicebox app, wait for it to load, and try again.")
    return body if raw else json.loads(body or b"{}")


def voices():
    v = call("/profiles/presets/kokoro")
    return v["voices"] if isinstance(v, dict) else v


def say(profile, text, out):
    g = call("/generate", {"profile_id": profile, "text": text, "language": "en", "engine": "kokoro"})["id"]
    for _ in range(1500):
        h = call(f"/history/{g}")
        if h.get("status") == "completed":
            out.write_bytes(call(f"/audio/{g}", raw=True))
            return
        if h.get("status") == "failed":
            sys.exit(f"Voicebox failed on: {text[:80]}\n{h.get('error')}")
        time.sleep(.4)
    sys.exit("Voicebox took more than ten minutes on one line; stopped.")


ap = argparse.ArgumentParser()
ap.add_argument("script", nargs="?")
ap.add_argument("video_id", nargs="?")
ap.add_argument("--voice", help="the voice the owner chose, e.g. af_heart or bm_george")
ap.add_argument("--sections")
ap.add_argument("--only")
ap.add_argument("--overwrite", action="store_true")
ap.add_argument("--dry", action="store_true", help="check the script and the voice, record nothing")
ap.add_argument("--list", action="store_true")
a = ap.parse_args()
if a.list:
    for v in voices():
        print(v.get("voice_id") or v.get("id"), "|", v.get("name"), "|", v.get("gender"), "|", v.get("language"))
    sys.exit()
if not (a.script and a.video_id):
    ap.error("give the script and the video id")
if not a.voice:
    sys.exit("No voice given. Ask the owner which voice to use for this video, then pass --voice (see --list).")
if a.voice not in {v.get("voice_id") or v.get("id") for v in voices()}:
    sys.exit(f"Voicebox has no Kokoro voice called {a.voice}. See --list.")

lines, section = [], ""
for raw in Path(a.script).read_text(encoding="utf-8").splitlines():
    if raw.startswith("## "):
        section = raw[3:].strip()
    m = re.match(r"\*\*VO(?:\s*\(([a-z]+)\))?:\*\*\s*(.+)", raw.strip())
    if m:
        lines.append({"id": f"L{len(lines) + 1:03d}", "text": re.sub(r"\s*\[[^\]]*\]\s*", " ", m[2]).strip(), "say": m[2].strip(),
                      "section": section, "mood": m[1] or "neutral"})
want, only = set((a.sections or "").split(",")) - {""}, set((a.only or "").split(",")) - {""}
key = lambda n: (re.match(r"\d+|[A-Z]+", n) or [n])[0]
todo = [x for x in lines if (not want or key(x["section"]) in want) and (not only or x["id"] in only)]
if not todo:
    sys.exit("No lines match")
out = ROOT / "engine" / "public" / "voice" / a.video_id
mp = out / "manifest.json"
old = {x["id"]: x for x in json.loads(mp.read_text(encoding="utf-8"))} if mp.exists() else {}
keep = [i for i, x in old.items() if x.get("duration") and i not in {t["id"] for t in todo} and x.get("voice") != a.voice]
print(f"{len(todo)} of {len(lines)} lines, voice {a.voice}, 0 credits -> {out}")
if keep:
    print(f"Careful: {len(keep)} other lines here are in another voice ({keep[0]}...), so the film would mix two voices.")
clash = [x["id"] for x in todo if (out / f"{x['id']}.mp3").exists()]
if clash and not a.overwrite:
    sys.exit(f"{len(clash)} of these lines are already recorded ({clash[0]}...). Use --overwrite to replace them.")
if a.dry:
    sys.exit()

from align_words import heard_words, load16k, refine_words
from tighten_voice import words_from_alignment

fixes = {k: v for k, v in json.loads(Path(__file__).with_name("voicebox_words.json").read_text(encoding="utf-8")).items() if k[0] != "_"}


def spoken(t):
    for k in sorted(fixes, key=len, reverse=True):
        t = re.sub(rf"(?<!\w){re.escape(k)}(?!\w)", fixes[k], t)
    return re.sub(r"\s*[—–]\s*", ", ", t)


name = f"Kokoro {a.voice}"
profile = next((p["id"] for p in call("/profiles") if p["name"] == name), None) or call("/profiles", {
    "name": name, "language": "en", "voice_type": "preset", "preset_engine": "kokoro", "preset_voice_id": a.voice, "default_engine": "kokoro"})["id"]
out.mkdir(parents=True, exist_ok=True)
plain = lambda t: re.sub(r"[^a-z ]", "", re.sub(r"[-—–]", " ", t.lower())).split()
listen = []
for x in todo:
    wav, mp3 = out / f"{x['id']}.tmp.wav", out / f"{x['id']}.mp3"
    say(profile, spoken(x["text"]), wav)
    trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04"
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(wav), "-af", f"{trim},areverse,{trim.replace('0.04', '0.12')},areverse", "-ar", "44100", "-ac", "1",
                    "-c:a", "libmp3lame", "-b:a", "192k", str(mp3)], check=True)
    wav.unlink()
    dur, n = round(len(load16k(mp3)) / 16000, 3), max(1, len(x["text"]))
    words = refine_words(mp3, words_from_alignment({"characters": list(x["text"]), "character_start_times_seconds": [k * dur / n for k in range(n)],
                                                    "character_end_times_seconds": [(k + 1) * dur / n for k in range(n)]}))
    t = 0.0
    for w in words:
        w["start"] = round(min(max(w["start"], t), dur), 3)
        w["end"] = round(min(max(w["end"], w["start"] + .04), dur), 3)
        t = w["start"]
    (out / f"{x['id']}.words.json").write_text(json.dumps({"duration": dur, "words": words}, indent=1), encoding="utf-8")
    x.update(duration=dur, voice=a.voice)
    heard = [h[0] for h in heard_words(mp3)]
    if difflib.SequenceMatcher(None, plain(x["text"]), plain(" ".join(heard))).ratio() < .97:
        listen.append(f"{x['id']}: heard \"{' '.join(heard)}\"")
    print(f"  {x['id']} {dur:5.2f}s {x['text'][:70]}", flush=True)
for x in lines:
    if "duration" not in x and x["id"] in old:
        x.update({k: old[x["id"]][k] for k in ("duration", "voice") if k in old[x["id"]]})
mp.write_text(json.dumps(lines, indent=1), encoding="utf-8")
print(f"[OK] {len(todo)} lines, {sum(x['duration'] for x in todo) / 60:.1f} min, {sum(len(x['text'].split()) for x in todo) / sum(x['duration'] for x in todo) * 60:.0f} words a minute")
if listen:
    print("Listen to these (a wrong word, or only a number or name the checker writes differently):\n  " + "\n  ".join(listen))
