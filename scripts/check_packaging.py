"""Packaging gate: title, thumbnail and description checks before upload (owner, 2026-12-12).

Usage: python scripts/check_packaging.py <metadata.json> [--thumbnail thumb.png]

Reads metadata.json plus its optional "packaging" block:
  "packaging": {
    "promise": "one sentence: what the viewer gets",
    "thumb_text": "IT LIED.",               # the exact words on the thumbnail ("" for none)
    "thumb_variants": ["thumb_b.png", "thumb_c.png"],   # for Studio Test & Compare
    "scores": {"title": 93, "thumbnail": 61}            # vidIQ score_title / score_thumbnail
  }
Writes <thumb>_feed.png: the thumbnail at phone-feed size with the duration badge, to look at.
Exit 1 on any FAIL. WARN lines do not block.
"""
import argparse, json, re, sys
from pathlib import Path

STOP = set("a an the of to in on at is are was it its it's this that and or but for with as be by you your i we my me "
           "if then than so not no do does did can will just".split())
fails, warns = [], []


def words(s):
    return [w for w in re.findall(r"[a-z0-9']+", s.lower()) if w not in STOP and len(w) >= 3]


def same(a, b):
    return a.startswith(b[:4]) or b.startswith(a[:4])


def check_title(t):
    if "<" in t or ">" in t: fails.append("title has < or > (upload fails)")
    if "#" in t: warns.append("title has a hashtag; keep it only if it earns the space (RULES #14)")
    if len(t) > 70: fails.append(f"title is {len(t)} chars; it gets cut in the feed (keep under 60)")
    elif len(t) > 60: warns.append(f"title is {len(t)} chars; aim for 40-60")


def check_description(d, short=False):
    if "<" in d or ">" in d: fails.append("description has < or >")
    tags = re.findall(r"(?:^|\s)#\w+", d)
    if len(tags) > 15: fails.append(f"{len(tags)} hashtags; YouTube ignores all of them above 15")
    paras = [p for p in d.strip().split("\n\n") if p.strip()]
    if not paras: fails.append("description is empty"); return
    if len(paras[0]) > 300: warns.append("opening summary over 300 chars; only ~150 show before 'more'")
    stamps = re.findall(r"^(\d{1,2}:\d{2}(?::\d{2})?) ", d, re.M)
    if stamps:
        if stamps[0] not in ("0:00", "00:00"): fails.append("chapters must start at 0:00")
        secs = [sum(int(x) * 60 ** i for i, x in enumerate(reversed(s.split(":")))) for s in stamps]
        if len(secs) < 3: fails.append("YouTube needs at least 3 chapters")
        if any(b - a < 10 for a, b in zip(secs, secs[1:])): fails.append("a chapter is under 10 s (YouTube drops them all)")
    elif not short:
        warns.append("no chapters")
    if not re.search(r"^sources?:", d, re.I | re.M): fails.append("no 'Sources:' line (RULES #6)")
    if not re.search(r"\bAI\b", paras[-1]): fails.append("description must end with the AI note (RULES #14)")


def check_thumb(path, title, pk):
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        warns.append("Pillow missing; thumbnail image not checked"); return
    p = Path(path)
    if not p.exists(): fails.append(f"thumbnail not found: {p}"); return
    if p.stat().st_size > 2 * 1024 * 1024: fails.append("thumbnail over 2 MB (YouTube limit)")
    im = Image.open(p).convert("RGB")
    if im.size != (1280, 720): fails.append(f"thumbnail is {im.size}, needs 1280x720")
    # phone-feed preview with the duration badge YouTube draws bottom-right
    sheet = Image.new("RGB", (360 + 168 + 30, 222), (15, 15, 15))
    for x, (w, h) in ((10, (360, 202)), (380, (168, 94))):
        t = im.resize((w, h), Image.LANCZOS)
        d = ImageDraw.Draw(t)
        bw, bh = int(w * 0.13), int(h * 0.11)
        d.rectangle([w - bw - 4, h - bh - 4, w - 4, h - 4], fill=(0, 0, 0))
        d.text((w - bw, h - bh - 3), "8:13", fill=(255, 255, 255))
        sheet.paste(t, (x, 10))
    out = p.with_name(p.stem + "_feed.png")
    sheet.save(out)
    print(f"feed preview: {out}  (look at it: words readable at the small size? badge covers nothing?)")

    tt = pk.get("thumb_text")
    if tt is None:
        warns.append("packaging.thumb_text missing; title/thumbnail overlap not checked")
    else:
        if len(tt.split()) > 4: fails.append(f"thumbnail text is {len(tt.split())} words; keep to 4 or fewer")
        dup = sorted({a for a in words(tt) for b in words(title) if same(a, b)})
        ok = {w.lower() for w in pk.get("owner_ok_repeat", [])}  # owner may approve a shared word per video (2026-12-21)
        if dup and all(d.lower() in ok for d in dup):
            warns.append(f"thumbnail repeats the title ({', '.join(dup)}); owner approved (packaging.owner_ok_repeat)")
        elif dup: fails.append(f"thumbnail repeats the title ({', '.join(dup)}): thumbnail shows, title tells")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("metadata")
    ap.add_argument("--thumbnail")
    a = ap.parse_args()
    meta = json.loads(Path(a.metadata).read_text(encoding="utf-8"))
    pk = meta.get("packaging", {})
    title = meta.get("title", "")
    check_title(title)
    short = pk.get("format") == "short"  # a Short has no chapters and no custom thumbnail
    check_description(meta.get("description", ""), short)
    if a.thumbnail:
        check_thumb(a.thumbnail, title, pk)
    elif not short:
        warns.append("no --thumbnail given")
    if not meta.get("tags"): fails.append("no search keywords in tags (RULES #14)")
    if "#" not in meta.get("description", ""): warns.append("no hashtags; add 2 to 4 if they fit (RULES #14)")
    if not pk.get("promise"): warns.append("packaging.promise missing (one-sentence viewer promise)")
    sc = pk.get("scores", {})
    if "title" not in sc and pk.get("score_waived"):  # the owner said to go without a vidIQ score; quote them in score_waived (long films too since v029, 2026-12-31)
        warns.append(f"title not scored: waived by {pk['score_waived']}")
    elif "title" not in sc or ("thumbnail" not in sc and not short):
        fails.append("packaging.scores missing: run vidIQ score_title + score_thumbnail on the pick")
    else:
        if sc["title"] < 70: fails.append(f"vidIQ title score {sc['title']} < 70")
        if not short and sc["thumbnail"] < 50: warns.append(f"vidIQ thumbnail score {sc['thumbnail']} < 50; try another variant")
    base = Path(a.metadata).parent
    v = [x for x in pk.get("thumb_variants", []) if (base / x).exists()]
    if len(v) < 2 and not short: warns.append("fewer than 2 extra thumbnails for Studio Test & Compare")

    for w in warns: print("WARN", w)
    for f in fails: print("FAIL", f)
    print("PACKAGING", "FAIL" if fails else "OK")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
