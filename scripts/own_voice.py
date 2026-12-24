"""Narrate a script in the OWNER'S OWN VOICE, free and offline (no ElevenLabs credits).

Usage: python own_voice.py <SCRIPT.md> <video_id> [--sections 1,2] [--only L003,L010] [--takes 3] [--overwrite]
Reads the same "**VO (mood):** ..." lines as narrate.py and writes the same files:
  engine/public/voice/<video_id>/L001.mp3 + L001.words.json + manifest.json
so pull_audio.py, math_data.py and the videos work unchanged. Run it with Python 3.12.

- Every line gets several takes; the cleanest is kept (speech check for words + a sound check that
  catches swallowed syllables and rough, distorted vowels). Doubtful lines get extra takes. What is still doubtful is listed at the end.
- Pronunciation fixes go in own_voice_words.json (captions keep the script's spelling).
- Voice version 2 (owner, 2026-12-24) is the default; its moods are in V2 below, at about 180 words a minute.
  A video that already has narration in the old voice N keeps it, so one film never mixes two voices.
  --voice new or --voice old overrides that. Extra moods can also go in ~/motif-voice/voices/moods.json.
- It will not replace existing narration unless --overwrite is given.
The voice itself lives in ~/motif-voice (speak.py, master_n.py, takescore.py, phones.py, voices/).
"""
import argparse
import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from align_words import load16k, refine_words
from env import ROOT
from tighten_voice import words_from_alignment

sys.stdout.reconfigure(encoding="utf-8")
HOME = Path.home() / "motif-voice"
VOICE, TEMP = "k2sr", 0.4  # the old voice, sample N. The one before, G, was "my_livelySR", None
# version 2: mood -> clone, how loose, speed (finished lines run at about 200 words a minute unslowed), and whether to keep the liveliest (1) or steadiest (-1) take
_c, _l, _s, _w, _p = "v2a_none", "v2_livelyopen", "v2_seriousC", "v2_warmC", "v2_confidentC"  # main voice, then the parts where the owner acted lively, serious, warm, confident
V2 = {k: dict(zip(("voice", "temp", "tempo", "want"), v)) for k, v in {
    "neutral": (_c, .4, 0.9, 1), "curious": (_c, .5, 0.9, 1), "awe": (_c, .5, 0.88, 1),
    "calm": (_c, .35, 0.86, -1), "sad": (_c, .35, 0.86, -1), "serious": (_s, .45, 0.88, -1), "deadpan": (_c, .35, 0.9, -1), "tense": (_s, .45, 0.9, -1), "warm": (_w, .45, 0.86, 1), "confident": (_p, .45, 0.92, -1),
    "urgent": (_l, .65, 0.98, 1), "lively": (_l, .65, 0.9, 1), "excited": (_l, .75, 1.0, 1), "enthusiastic": (_l, .75, 0.98, 1)}.items()}
FINISH = {"k2sr": "master_n.py", _c: "master_v2.py", **{k: "master_v2.py" for k in (_l, _s, _w, _p)}}  # each voice has its own locked finish; the older clones use master.py
MOODS = {"neutral", "calm", "curious", "excited", "tense", "urgent", "awe", "sad", "deadpan"}

_mf = HOME / "voices" / "moods.json"  # optional: {"whisper": {"voice": "<clone name>", "temp": 0.5}}
MOOD_VOICES = {k: v for k, v in json.loads(_mf.read_text(encoding="utf-8")).items() if k[0] != "_"} if _mf.exists() else {}

ap = argparse.ArgumentParser()
ap.add_argument("script")
ap.add_argument("video_id")
ap.add_argument("--sections")
ap.add_argument("--only")
ap.add_argument("--takes", type=int, default=3)
ap.add_argument("--overwrite", action="store_true")
ap.add_argument("--voice", choices=["new", "old"], help="default: new, unless this video already has narration in the old voice")
a = ap.parse_args()
_man = ROOT / "engine" / "public" / "voice" / a.video_id / "manifest.json"
_had = [x for x in json.loads(_man.read_text(encoding="utf-8")) if x.get("duration")] if _man.exists() else []
which = a.voice or ("old" if _had and not any(x.get("voice") == "v2" for x in _had) else "new")
if which == "new":
    MOOD_VOICES = {**MOOD_VOICES, **V2}
print(f"Voice: {'version 2' if which == 'new' else 'the old one (N)'}" + ("" if a.voice or which == "new" else ", because this video already has narration in it; --voice new --overwrite changes it"), flush=True)

lines, section = [], ""
for raw in Path(a.script).read_text(encoding="utf-8").splitlines():
    if raw.startswith("## "):
        section = raw[3:].strip()
    m = re.match(r"\*\*VO(?:\s*\(([a-z]+)\))?:\*\*\s*(.+)", raw.strip())
    if m:
        mood, say = (m.group(1) or "neutral").lower(), m.group(2).strip()
        if mood not in MOODS and mood not in MOOD_VOICES:
            sys.exit(f"No voice for mood '{mood}' yet: {raw.strip()[:80]}")
        lines.append({"id": f"L{len(lines) + 1:03d}", "text": re.sub(r"\s*\[[^\]]*\]\s*", " ", say).strip(),
                      "say": say, "section": section, "mood": mood})


def sec_key(name):
    m = re.match(r"(\d+|[A-Z]+)", name)
    return m.group(1) if m else name


want = set(a.sections.split(",")) if a.sections else None
only = set(a.only.split(",")) if a.only else None
todo = [x for x in lines if (not want or sec_key(x["section"]) in want) and (not only or x["id"] in only)]
if not todo:
    sys.exit("No lines match")
out = ROOT / "engine" / "public" / "voice" / a.video_id
clash = [x["id"] for x in todo if (out / f"{x['id']}.mp3").exists()]
if clash and not a.overwrite:
    sys.exit(f"{out} already has narration for {len(clash)} of these lines ({clash[0]}...). Use --overwrite to replace it.")
out.mkdir(parents=True, exist_ok=True)
tmp = HOME / "runs" / a.video_id
tmp.mkdir(parents=True, exist_ok=True)
fixes = {k: v for k, v in json.loads(Path(__file__).with_name("own_voice_words.json").read_text(encoding="utf-8")).items() if k[0] != "_"}


def spoken(t):
    for k in sorted(fixes, key=len, reverse=True):
        t = re.sub(rf"(?<!\w){re.escape(k)}(?!\w)", fixes[k], t, flags=re.I)
    return re.sub(r"\s*[—–]\s*", ", ", t)


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def num(n):
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + (" " + ONES[n % 10] if n % 10 else "")
    if 1100 <= n < 2000 or 2010 <= n < 2100:
        return num(n // 100) + " " + (num(n % 100) if n % 100 else "hundred")
    if n < 1000:
        return ONES[n // 100] + " hundred" + (" " + num(n % 100) if n % 100 else "")
    if n < 1_000_000:
        return num(n // 1000) + " thousand" + (" " + num(n % 1000) if n % 1000 else "")
    return str(n)


def norm(t):
    t = re.sub(r"[-—–]", " ", t.lower().replace("’", "'"))
    t = re.sub(r"\b20(\d)0s\b", lambda m: "twenty " + TENS[int(m[1])][:-1] + "ies" if int(m[1]) > 1 else "twenty tens", t)
    t = re.sub(r"(\d),(\d)", r"\1\2", t).replace("%", " percent").replace("a.m.", "am").replace("p.m.", "pm")
    t = re.sub(r"(\d+)[:.](\d\d)\b", r"\1 \2", t).replace(" 00", "")
    t = re.sub(r"\d+", lambda m: f" {num(int(m[0]))} ", t)
    return re.sub(r"[^a-z ]", "", t).split()


def dist(x, y):
    if "".join(x) == "".join(y):  # "jetlag" heard as "jet lag" is not a mistake
        return 0
    d = list(range(len(y) + 1))
    for i, p in enumerate(x, 1):
        prev, d[0] = d[0], i
        for j, q in enumerate(y, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (p != q))
    return d[-1]


def run(env, script, *args):
    r = subprocess.run([str(HOME / env / "Scripts" / "python.exe"), "-W", "ignore", script, *map(str, args)], cwd=HOME,
                       stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        sys.exit(f"{script} failed:\n{r.stderr[-1500:]}")


from faster_whisper import WhisperModel

ear = WhisperModel("small.en", device="cpu", compute_type="int8")
takes = {x["id"]: [] for x in todo}  # id -> [(word errors, file)]


def record(batch, n):
    jobs = []
    for x in batch:
        mv = MOOD_VOICES.get(x["mood"], {})
        k0 = len(takes[x["id"]])
        jobs += [{"text": spoken(x["text"]), "voice": mv.get("voice", VOICE), "temp": mv["temp"] if "temp" in mv else TEMP, "out": str(tmp / f"{x['id']}_t{k0 + i}.wav"), "id": x["id"]} for i in range(n)]
    parts = [p for p in (jobs[::2], jobs[1::2]) if p]  # two speakers side by side (each uses ~2 cores)
    for k, p in enumerate(parts):
        (tmp / f"jobs{k}.json").write_text(json.dumps(p), encoding="utf-8")
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(lambda k: run("venv", "speak.py", tmp / f"jobs{k}.json"), range(len(parts))))
    texts = {x["id"]: x["text"] for x in batch}
    for j in jobs:
        segs = ear.transcribe(load16k(Path(j["out"])), language="en", condition_on_previous_text=False, temperature=0)[0]
        heard = norm(" ".join(s.text for s in segs))
        takes[j["id"]].append((min(dist(norm(texts[j["id"]]), heard), dist(norm(j["text"]), heard)), j["out"]))


print(f"{len(todo)} lines in your own voice, {a.takes} takes each, 0 credits", flush=True)
record(todo, a.takes)
again = [x for x in todo if min(takes[x["id"]])[0] > 0]
if again:
    print(f"{len(again)} doubtful lines, 4 more takes: {', '.join(x['id'] for x in again)}", flush=True)
    record(again, 4)

# sound check: of the takes with the right words, keep the one most like the others (a swallowed syllable is the odd one out)
clean = {i: [f for e, f in t if e == min(t)[0]] for i, t in takes.items()}
(tmp / "ph_in.json").write_text(json.dumps([f for fs in clean.values() for f in fs]), encoding="utf-8")
run("venv-cb", "phones.py", tmp / "ph_in.json", tmp / "ph.json")
ph = json.loads((tmp / "ph.json").read_text(encoding="utf-8"))
run("venv", "takescore2.py", tmp / "ph_in.json", tmp / "score.json")
score = json.loads((tmp / "score.json").read_text(encoding="utf-8"))
pick = {}
want = {x["id"]: MOOD_VOICES.get(x["mood"], {}).get("want", 1) for x in todo}
for i, fs in clean.items():
    odd = {f: sum(dist(ph[f], ph[g]) for g in fs) for f in fs}
    ok = [f for f in fs if odd[f] <= min(odd.values()) + len(fs)]  # drop odd ones out, then take the clearest, liveliest
    pick[i] = max(ok, key=lambda f: score[f][0] + want[i] * score[f][1])

wavs = [tmp / f"{x['id']}_final.wav" for x in todo]
gain = {}
by_finish = {}
for x, w in zip(todo, wavs):
    fin = FINISH.get(MOOD_VOICES.get(x["mood"], {}).get("voice", VOICE), "master.py")
    gain[x["id"]] = "anull" if fin != "master.py" else "volume=2.8dB,alimiter=limit=0.84:level=false"
    by_finish.setdefault(fin, []).append((pick[x["id"]], str(w)))
for fin, pairs in by_finish.items():
    (tmp / "master.json").write_text(json.dumps({"raw": [p for p, _ in pairs], "out": [o for _, o in pairs]}), encoding="utf-8")
    run("venv", fin, tmp / "master.json")

for x, w in zip(todo, wavs):
    sp = MOOD_VOICES.get(x["mood"], {}).get("tempo", 1)
    if sp != 1:  # before the words are timed, so captions and shots stay in step
        fast = w.with_name(w.stem + "_sp.wav")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(w), "-af", f"atempo={sp}", str(fast)], check=True)
        fast.replace(w)
    dur = round(len(load16k(w)) / 16000, 3)
    n = max(1, len(x["text"]))
    words = words_from_alignment({"characters": list(x["text"]), "character_start_times_seconds": [k * dur / n for k in range(n)],
                                  "character_end_times_seconds": [(k + 1) * dur / n for k in range(n)]})
    words = refine_words(w, words)
    t = 0.0  # keep times in order and inside the clip (numbers and names the checker misreads can drift)
    for wd in words:
        wd["start"] = round(min(max(wd["start"], t), dur), 3)
        wd["end"] = round(min(max(wd["end"], wd["start"] + 0.04), dur), 3)
        t = wd["start"]
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(w), "-af", gain[x["id"]], "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "192k",
                    str(out / f"{x['id']}.mp3")], check=True)
    (out / f"{x['id']}.words.json").write_text(json.dumps({"duration": dur, "words": words}, indent=1), encoding="utf-8")
    x["duration"] = dur
    x["voice"] = "v2" if which == "new" else "n"
    print(f"  {x['id']} {dur:5.2f}s [{x['mood']}] {x['text'][:62]}")

mp = out / "manifest.json"
old = {x["id"]: x for x in json.loads(mp.read_text(encoding="utf-8"))} if mp.exists() else {}
for x in lines:
    if "duration" not in x and x["id"] in old:
        x["duration"] = old[x["id"]].get("duration")
        if "voice" in old[x["id"]]:
            x["voice"] = old[x["id"]]["voice"]
mp.write_text(json.dumps(lines, indent=1), encoding="utf-8")
bad = [(x["id"], min(takes[x["id"]])[0]) for x in todo if min(takes[x["id"]])[0]]
print(f"[OK] {len(todo)} lines, {sum(x['duration'] for x in todo) / 60:.1f} min -> {out}")
if bad:
    print("Listen to these (words may be off, or just hard names): " + ", ".join(f"{i} ({e})" for i, e in bad))
