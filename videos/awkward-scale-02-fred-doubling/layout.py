"""Lay narration lines on one timeline (pauses from SCRIPT.md) -> engine/src/videos/v002/layout.json."""
import json, re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
voice = R / "engine/public/voice/v002"
man = {m["id"]: m for m in json.load(open(voice / "manifest.json"))}
GAP, SEC, PAUSE, LEAD, TITLE = 0.6, 1.2, 3.2, 3.0, 4.0
EXTRA = {"L035": 2.5}           # silence + heartbeat before "Step twenty-seven"
t, n, pause, first, out = LEAD, 0, False, True, []
for raw in (pathlib.Path(__file__).parent / "SCRIPT.md").read_text(encoding="utf-8").splitlines():
    s = raw.strip()
    if s.startswith("## "): sec = True; continue_sec = True; pend_sec = True
    if s.startswith("## "): pending_sec = True
    if s == "⏸": pause = True
    m = re.match(r"\*\*VO:\*\*", s)
    if m:
        n += 1; i = f"L{n:03d}"
        if not first:
            t += GAP + (SEC if 'pending_sec' in globals() and pending_sec else 0) + (PAUSE if pause else 0)
        t += EXTRA.get(i, 0)
        if i == "L004": t += TITLE
        pause = False; pending_sec = False; first = False
        w = json.load(open(voice / f"{i}.words.json"))
        words = w if isinstance(w, list) else w.get("words", w)
        out.append({"id": i, "start": round(t, 3), "end": round(t + man[i]["duration"], 3), "text": man[i]["text"],
                    "words": [{"w": x["w"], "s": round(t + x["start"], 3), "e": round(t + x["end"], 3)} for x in words]})
        t += man[i]["duration"]
total = round(t + 3.0 + 5.0, 3)  # tail + 5 s outro
json.dump({"lines": out, "total": total, "outroAt": round(t + 3.0, 3)}, open(R / "engine/src/videos/v002/layout.json", "w"), indent=0)
print(f"lines {len(out)} | speech ends {t:.1f}s | total {total:.1f}s = {total/60:.2f} min")
