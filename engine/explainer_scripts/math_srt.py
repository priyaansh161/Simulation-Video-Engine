"""Build YouTube .srt captions for a math-lane video from its voice timeline (no burned-in subtitles).

Usage: python scripts/math_srt.py v006 out.srt

Reads src/videos/<vid>/data/voice.json (lines + word timings) and the clock settings in
src/videos/<vid>/timeline.ts (start, gap, sectionGap, pauses), so captions land exactly where
the narration plays in the render. Captions are split at word boundaries: at most 2 lines of 42 chars,
breaking early at sentence ends.
"""
import json
import re
import sys
from pathlib import Path

vid, out = sys.argv[1], Path(sys.argv[2])
root = Path(__file__).resolve().parents[1] / "src" / "videos" / vid
lines = json.loads((root / "data" / "voice.json").read_text(encoding="utf-8"))
ts = (root / "timeline.ts").read_text(encoding="utf-8")
num = lambda k: float(re.search(rf"\b{k}:\s*([\d.]+)", ts).group(1))
start, gap, sgap = num("start"), num("gap"), num("sectionGap")
# a pause may be a number or a named constant (e.g. L005: DOT_GAP with const DOT_GAP = 4.8)
const = lambda name: float(re.search(rf"const\s+{name}\s*=\s*([\d.]+)", ts).group(1))
pauses = {k: (float(v) if re.match(r"[\d.]+$", v) else const(v)) for k, v in re.findall(r"(L\d+):\s*([\w.]+)", re.search(r"pauses:\s*\{(.*?)\}", ts, re.S).group(1))}

MAXC = 42


def stamp(t: float) -> str:
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def chunks(words):
    """Group [(text, s, e)] into caption chunks of <= 2 lines x MAXC chars."""
    cur, out_ = [], []
    for w in words:
        trial = " ".join(x[0] for x in cur + [w])
        if cur and len(trial) > 2 * MAXC:
            out_.append(cur); cur = []
        cur.append(w)
        if re.search(r"[.?!]$", w[0]) and len(" ".join(x[0] for x in cur)) > 30:
            out_.append(cur); cur = []
    if cur:
        out_.append(cur)
    return out_


def wrap(text: str) -> str:
    if len(text) <= MAXC:
        return text
    ws = text.split(" ")
    best = min(range(1, len(ws)), key=lambda i: abs(len(" ".join(ws[:i])) - len(" ".join(ws[i:]))))
    return " ".join(ws[:best]) + "\n" + " ".join(ws[best:])


t, prev, n, cues = start, None, 0, []
for ln in lines:
    if prev is not None:
        t += sgap if ln["section"] != prev["section"] else gap
    t += pauses.get(ln["id"], 0.0)
    # words carry the spoken text without punctuation; take the visible words (with punctuation) from the line text
    shown = ln["text"].split()
    ws = [w for w in ln["words"] if re.search(r"\w", w[0])]
    if len(shown) != len(ws):  # fall back: spread the line's text evenly over its duration
        ws = [[w, ln["dur"] * i / len(shown), ln["dur"] * (i + 1) / len(shown)] for i, w in enumerate(shown)]
    words = [(shown[i], t + ws[i][1], t + ws[i][2]) for i in range(len(shown))]
    for ch in chunks(words):
        cues.append((ch[0][1], ch[-1][2] + 0.25, wrap(" ".join(x[0] for x in ch))))
    t += ln["dur"]
    prev = ln

# no overlaps, minimum 1 s on screen when there is room
fixed = []
for i, (a, b, txt) in enumerate(cues):
    nxt = cues[i + 1][0] if i + 1 < len(cues) else b + 5
    b = min(max(b, a + 1.0), nxt - 0.04)
    fixed.append((a, b, txt))
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text("".join(f"{i}\n{stamp(a)} --> {stamp(b)}\n{txt}\n\n" for i, (a, b, txt) in enumerate(fixed, 1)), encoding="utf-8")
print(f"[OK] {len(fixed)} captions -> {out}")
