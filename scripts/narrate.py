"""Narrate a video script line by line, with per-word timings, for precise pacing.

Usage: python narrate.py <SCRIPT.md> <video_id> [--final] [--voice ID] [--sections 0,1]
Defaults (owner, 2026-12-13): model eleven_v4, one take per section. --by-line + --model eleven_multilingual_v2 = the old flat mode.
       python narrate.py <SCRIPT.md> <video_id> --by-section [--sections 0,1] --model eleven_v4 ...
--by-section (recommended for eleven_v3/v4): ONE request per `##` section, then split back into line
files at the gaps between lines using the returned character timings. Tone no longer resets at every
line (v006 lesson, 2026-12-07). The raw section take is kept in <video_id>/sections/.
eleven_v3/v4 ignore `style` and speaker boost: moods are sent as audio tags ("[curious] ...") plus
stability, and the tags are stripped from the word timings.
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
import el_budget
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
ap.add_argument("--model", default="eleven_v4")  # owner, 2026-12-13: newer model is the default (v2 sounded flat on v013)
ap.add_argument("--only")
ap.add_argument("--speed", type=float, default=1.0, help="Speed multiplier on top of each line's mood speed (default 1.0)")
ap.add_argument("--stability", type=float, help="Override stability for every request (lower = more expressive, e.g. 0.3)")
ap.add_argument("--max-pause", type=float, default=PAUSE_CAPS["mid"], help="Cap for mid-phrase pauses with no punctuation (s)")
ap.add_argument("--yes", action="store_true", help="Confirm the quoted credit cost")
ap.add_argument("--raw", action="store_true", help="Skip automatic dead-air pause tightening")
ap.add_argument("--by-section", action="store_true", help="One request per ## section, split into lines by timestamps")
ap.add_argument("--by-line", action="store_true", help="Old mode: one request per line (by-section is the default since 2026-12-13)")
ap.add_argument("--resplit", action="store_true", help="With --by-section: re-cut the saved section takes, no API call")
ap.add_argument("--sections", help="With --by-section: only these section numbers (the leading number of the ## heading, OUTRO = 'OUTRO')")
a = ap.parse_args()
a.by_section = not a.by_line  # by-section is the default (owner, 2026-12-13)

env = load_env()
key = env.get("ELEVENLABS_API_KEY_PROD") if a.final else env.get("ELEVENLABS_API_KEY")
if not key and not a.resplit:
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
        say = m.group(2).strip()  # may hold inline delivery tags like "[dry]" (sent to v3/v4, never shown)
        clean = re.sub(r"\s*\[[^\]]*\]\s*", " ", say).strip()
        lines.append({"id": f"L{len(lines) + 1:03d}", "text": clean, "say": say, "section": section, "mood": mood})

out = ROOT / "engine" / "public" / "voice" / a.video_id
out.mkdir(parents=True, exist_ok=True)
only = set(a.only.split(",")) if a.only else None
print(f"{len(lines)} lines, {sum(len(x['text']) for x in lines):,} characters | workspace: {'CREATOR (final)' if a.final else 'FREE (test)'}")

uses_tags_q = a.model.startswith(("eleven_v3", "eleven_v4"))


def _sel_chars():
    secs = set(a.sections.split(",")) if a.sections else None
    return sum(len(x["say"] if uses_tags_q else x["text"]) for x in lines
               if (not only or x["id"] in only)
               and (not secs or (re.match(r"(\d+|[A-Z]+)", x["section"]) or [None, x["section"]])[1] in secs))


_before = None
if not a.resplit:
    _before = el_budget.gate(key, f"narration {_sel_chars():,} chars, {a.model}", el_budget.tts_cost(_sel_chars(), a.model), a.yes)

TAG_MODELS = ("eleven_v3", "eleven_v4")
MOOD_TAGS = {"neutral": "", "calm": "[calm]", "curious": "[curious]", "excited": "[excited]", "tense": "[serious]",
             "urgent": "[intense]", "awe": "[in awe]", "sad": "[sad]", "deadpan": "[deadpan]"}
uses_tags = a.model.startswith(TAG_MODELS)


def tts(text, stab, style, spd, prev_text, next_text):
    vs = {"stability": stab, "similarity_boost": 0.8, "speed": round(min(1.2, max(0.7, spd * a.speed)), 3)}
    if not uses_tags:
        vs.update(style=style, use_speaker_boost=True)
    body = {"text": text, "model_id": a.model, "voice_settings": vs, "previous_text": prev_text, "next_text": next_text}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"}, method="POST")
    for attempt in range(3):
        try:
            return json.loads(urllib.request.urlopen(req, timeout=300).read())
        except urllib.error.HTTPError as e:
            if attempt == 2:
                sys.exit(f"request failed: {e.code} {e.read()[:200]!r}")
            time.sleep(3)


def sec_key(name):
    m = re.match(r"(\d+|[A-Z]+)", name)
    return m.group(1) if m else name


if a.by_section:
    import subprocess
    from align_words import quiet_cut, refine_words
    secs = []
    for ln in lines:
        if not secs or secs[-1][0] != ln["section"]:
            secs.append((ln["section"], []))
        secs[-1][1].append(ln)
    want = set(a.sections.split(",")) if a.sections else None
    (out / "sections").mkdir(exist_ok=True)
    for si, (name, sl) in enumerate(secs):
        if want and sec_key(name) not in want:
            continue
        parts, spans, pos = [], [], 0
        for ln in sl:
            body_t = ln["say"] if uses_tags else ln["text"]
            # a line that opens with its own delivery tag replaces the generic mood tag
            tag = MOOD_TAGS[ln["mood"]] if uses_tags and not body_t.startswith("[") else ""
            piece = (tag + " " if tag else "") + body_t
            if parts:
                pos += 1
            spans.append((pos + (len(tag) + 1 if tag else 0), pos + len(piece)))
            parts.append(piece)
            pos += len(piece)
        text = " ".join(parts)
        st = [MOODS[ln["mood"]] for ln in sl]
        stab = a.stability if a.stability is not None else round(sum(x[0] for x in st) / len(st), 2)
        style = round(sum(x[1] for x in st) / len(st), 2)
        spd = round(sum(x[2] for x in st) / len(st), 3)
        prev_t = " ".join(x["text"] for x in secs[si - 1][1]) if si > 0 else None
        next_t = " ".join(x["text"] for x in secs[si + 1][1]) if si + 1 < len(secs) else None
        sk = sec_key(name)
        sec_mp3, sec_json = out / "sections" / f"S{sk}.mp3", out / "sections" / f"S{sk}.json"
        if a.resplit:
            saved_take = json.loads(sec_json.read_text(encoding="utf-8"))
            text, al = saved_take["text"], saved_take["alignment"]
            key_t = [ln["say"] if ln["say"] in text else ln["text"] for ln in sl]
            spans = [(text.index(t), text.index(t) + len(t)) for t in key_t]
        else:
            data = tts(text, stab, style, spd, prev_t, next_t)
            al = data["alignment"]  # raw alignment indexes match the text we sent (tags included)
            sec_mp3.write_bytes(base64.b64decode(data["audio_base64"]))
            sec_json.write_text(json.dumps({"text": text, "alignment": al}), encoding="utf-8")
        chars, cs, ce = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
        if "".join(chars) != text:
            print(f"  ! section {sk}: alignment text differs from sent text; splitting by position anyway")
        per = []
        for (c0, c1) in spans:
            seg, depth = [], 0  # blank out inline [tags] so they never become words / captions
            for ch in chars[c0:c1]:
                if ch == "[":
                    depth += 1
                seg.append(" " if depth else ch)
                if ch == "]" and depth:
                    depth -= 1
            sub = {"characters": seg, "character_start_times_seconds": cs[c0:c1], "character_end_times_seconds": ce[c0:c1]}
            per.append(words_from_alignment(sub))
        # ElevenLabs v4 timings drift up to ~0.5 s: re-time every word from what whisper actually hears,
        # then split lines at the real silence between them (align_words.py)
        flat = refine_words(sec_mp3, [w for p_ in per for w in p_])
        k0 = 0
        for k, p_ in enumerate(per):
            per[k], k0 = flat[k0:k0 + len(p_)], k0 + len(p_)
        sec_end = max(ce[-1], per[-1][-1]["end"]) + 0.3
        cuts = [0.0]
        for k in range(len(per) - 1):
            cuts.append(quiet_cut(sec_mp3, per[k][-1]["end"], per[k + 1][0]["start"]))
        cuts.append(sec_end)
        for k, ln in enumerate(sl):
            t0, t1 = cuts[k], cuts[k + 1]
            mp3_file = out / f"{ln['id']}.mp3"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(sec_mp3), "-af",
                            f"atrim=start={t0:.3f}:end={t1:.3f},asetpts=PTS-STARTPTS",
                            "-c:a", "libmp3lame", "-b:a", "128k", str(mp3_file)], check=True)
            words = [{**w, "start": round(w["start"] - t0, 3), "end": round(w["end"] - t0, 3)} for w in per[k]]
            dur, words, saved = tighten_audio_and_words(mp3_file, words, max_pause=a.max_pause)
            (out / f"{ln['id']}.words.json").write_text(json.dumps({"duration": dur, "words": words}, indent=1), encoding="utf-8")
            ln["duration"] = dur
            print(f"  {ln['id']} {dur:5.2f}s [{ln['mood']}] {ln['text'][:62]}")
        print(f" section {sk}: {len(text)} chars, stability {stab}, {len(sl)} lines")
    only = {"__none__"}  # skip the per-line loop below


for i, ln in enumerate(lines):
    if only and ln["id"] not in only:
        continue
    stab, style, spd = MOODS[ln["mood"]]
    body = {"text": ln["text"], "model_id": a.model,
            "voice_settings": {"stability": stab, "similarity_boost": 0.8, "speed": round(min(1.2, max(0.7, spd * a.speed)), 3),
                               **({} if uses_tags else {"style": style, "use_speaker_boost": True})},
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
