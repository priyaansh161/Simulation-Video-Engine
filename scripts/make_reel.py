"""Cut a 9:16 Instagram reel (1080x1920) from a finished 16:9 Awkward Scale video.

Layout: blurred full-bleed background from the same footage, the full 16:9 frame
(HUD intact) centred, a hook title above it and captions in the empty band below
it (captions never sit on top of the picture). Original mix, short fades.

Usage: python scripts/make_reel.py reels.json [reel_id ...]
Each reel in the JSON: id, src, cuts [[start,end],...] (seconds in src),
optional push (zoom-in over the reel, default 0.03; raise it for small subjects on still backgrounds),
title (list of lines), captions: "srt:<path>" or "words:<path>" (whisper txt).
"""
import json, re, subprocess, sys, os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "scripts" / "fonts"
W, H = 1080, 1920
VID_H = 608                      # 1080 wide 16:9
VID_Y = 640                      # top of the picture
CAP_Y = VID_Y + VID_H + 120      # caption band centre-ish


def ts(t):
    t = max(t, 0)
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def parse_srt(path):
    out = []
    for block in Path(path).read_text(encoding="utf-8").strip().split("\n\n"):
        lines = block.strip().splitlines()
        if len(lines) < 3:
            continue
        a, b = lines[1].split(" --> ")
        out.append((sec(a), sec(b), " ".join(lines[2:])))
    return out


def sec(s):
    h, m, rest = s.strip().replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + float(rest)


def parse_whisper(path):
    out = []
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        m = re.match(r"\s*([\d.]+)-\s*([\d.]+)\s+(.*)", line)
        if not m:
            continue
        a, b, text = float(m[1]), float(m[2]), m[3]
        words = text.split()
        # split long segments into ~6-word chunks, timed by character share
        chunks, cur = [], []
        for w in words:
            cur.append(w)
            if len(cur) >= 6 or w[-1] in ".?!":
                chunks.append(" ".join(cur)); cur = []
        if cur:
            chunks.append(" ".join(cur))
        total = sum(len(c) for c in chunks) or 1
        t = a
        for c in chunks:
            d = (b - a) * len(c) / total
            out.append((t, t + d, c)); t += d
    return out


def build_ass(reel, caps, dur):
    title = r"\N".join(reel["title"])
    hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Title,Inter,74,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,0,0,1,5,4,2,60,60,{H - VID_Y + 50},1
Style: Cap,Inter,58,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,5,3,8,90,90,{VID_Y + VID_H + 70},1
Style: Handle,Inter,40,&H00C3831B,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,1,0,1,3,2,2,60,60,{H - VID_Y + 50 + 74 * len(reel['title']) + 60},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = [f"Dialogue: 0,{ts(0)},{ts(dur)},Title,,0,0,0,,{{\\fad(250,0)}}{title}",
          f"Dialogue: 0,{ts(0)},{ts(dur)},Handle,,0,0,0,,@awkwardscale"]
    for a, b, text in caps:
        text = text.replace("{", "(").replace("}", ")")
        ev.append(f"Dialogue: 1,{ts(a)},{ts(b)},Cap,,0,0,0,,{text}")
    return hdr + "\n".join(ev) + "\n"


def reel_captions(reel, cuts):
    if reel.get("captions", "none") == "none":   # source already has captions burned in
        return []
    kind, path = reel["captions"].split(":", 1)
    src = parse_srt(ROOT / path) if kind == "srt" else parse_whisper(ROOT / path)
    fixes = reel.get("fixes", {})
    out, offset = [], 0.0
    for s, e in cuts:
        for a, b, text in src:
            for k, v in fixes.items():
                text = text.replace(k, v)
            mid = (a + b) / 2
            if s <= mid < e:
                out.append((max(a, s) - s + offset, min(b, e) - s + offset, text))
        offset += e - s
    return out


def render(reel, outdir):
    cuts = reel["cuts"]
    dur = sum(e - s for s, e in cuts)
    caps = reel_captions(reel, cuts)
    ass = outdir / f"{reel['id']}.ass"
    ass.write_text(build_ass(reel, caps, dur), encoding="utf-8")
    src = str(ROOT / reel["src"])
    inputs, fc = [], []
    for i, (s, e) in enumerate(cuts):
        inputs += ["-ss", f"{s:.3f}", "-t", f"{e - s:.3f}", "-i", src]
        fc.append(f"[{i}:v]fps=30,setpts=PTS-STARTPTS[v{i}];[{i}:a]aresample=48000,asetpts=PTS-STARTPTS[a{i}]")
    n = len(cuts)
    cat = "".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[cv][ca]"
    fo = max(dur - 0.6, 0)
    rel = os.path.relpath(ass, ROOT).replace("\\", "/")
    fonts = os.path.relpath(FONTS, ROOT).replace("\\", "/")
    graph = ";".join(fc) + ";" + cat + ";" + (
        "[cv]split[bgs][fgs];"
        f"[bgs]scale=-2:{H},crop={W}:{H},boxblur=28:2,eq=brightness=-0.18:saturation=1.15[bg];"
        # slow 3% push-in so held beats never read as a frozen frame
        f"[fgs]scale={2 * W}:{2 * VID_H}:flags=lanczos,"
        f"zoompan=z='1+{reel.get('push', 0.03)}*on/{int(dur * 30)}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{VID_H}:fps=30[fg];"
        f"[bg][fg]overlay=0:{VID_Y},"
        f"ass='{rel}':fontsdir='{fonts}',"
        f"fade=t=in:st=0:d=0.25,fade=t=out:st={fo:.2f}:d=0.6,format=yuv420p[v];"
        f"[ca]afade=t=in:st=0:d=0.2,afade=t=out:st={fo:.2f}:d=0.6,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
    out = outdir / f"{reel['id']}.mp4"
    cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", graph,
           "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
           "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", "30",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True, cwd=ROOT)
    print(f"{out.name}: {dur:.1f}s, {len(caps)} captions")


if __name__ == "__main__":
    cfg = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    outdir = ROOT / cfg["outdir"]; outdir.mkdir(parents=True, exist_ok=True)
    want = set(sys.argv[2:])
    for r in cfg["reels"]:
        if not want or r["id"] in want:
            render(r, outdir)
