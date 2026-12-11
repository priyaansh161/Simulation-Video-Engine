"""Bold click-worthy thumbnails (owner, 2026-12-11): a dramatic frame from the video (HUD cropped
away), punchier colour, dark vignette, and 1-2 huge outlined words. 1280x720 PNG.

Usage: python scripts/make_thumbs.py thumbs.json [id ...]
Each entry: id, src (video or image), t (seconds, video only), crop [x, y, w] in source pixels
(height = w*9/16), optional hide [[x, y, w, h], ...] source boxes to blur (HUD, labels), lines [[text, colour, size], ...], pos "left"|"right"|"top"|"bottom", out (path).
"""
import json, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT = "C:/Windows/Fonts/seguibl.ttf"
W, H = 1280, 720


def grab(src, t):
    p = ROOT / src
    if p.suffix.lower() in (".png", ".jpg", ".jpeg"):
        return Image.open(p).convert("RGB")
    tmp = Path(tempfile.gettempdir()) / "thumb_grab.png"
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(t), "-i", str(p), "-frames:v", "1", str(tmp)], check=True)
    return Image.open(tmp).convert("RGB")


def shade(img, pos, strength):
    """Dark gradient behind the text side, plus a soft vignette."""
    g = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(g)
    for i in range(W if pos in ("left", "right") else H):
        if pos == "left":
            a = max(0, 1 - i / (W * 0.62)); d.line([(i, 0), (i, H)], fill=int(255 * strength * a))
        elif pos == "right":
            a = max(0, 1 - (W - i) / (W * 0.62)); d.line([(i, 0), (i, H)], fill=int(255 * strength * a))
        elif pos == "top":
            a = max(0, 1 - i / (H * 0.6)); d.line([(0, i), (W, i)], fill=int(255 * strength * a))
        else:
            a = max(0, 1 - (H - i) / (H * 0.6)); d.line([(0, i), (W, i)], fill=int(255 * strength * a))
    v = Image.new("L", (W, H), 0)
    ImageDraw.Draw(v).ellipse([-W * 0.25, -H * 0.3, W * 1.25, H * 1.3], fill=255)
    v = v.filter(ImageFilter.GaussianBlur(120))
    dark = Image.new("RGB", (W, H), (0, 0, 0))
    img = Image.composite(img, dark, v.point(lambda x: int(90 + x * 165 / 255)))
    return Image.composite(dark, img, g)


def text(img, lines, pos):
    d = ImageDraw.Draw(img)
    fonts = [ImageFont.truetype(FONT, s) for _, _, s in lines]
    boxes = [d.textbbox((0, 0), tx, font=f) for (tx, _, _), f in zip(lines, fonts)]
    heights = [b[3] - b[1] for b in boxes]
    gap = 14
    total = sum(heights) + gap * (len(lines) - 1)
    y = {"top": 40, "bottom": H - total - 50}.get(pos, (H - total) // 2)
    for (tx, col, s), f, b, h in zip(lines, fonts, boxes, heights):
        w = b[2] - b[0]
        x = {"left": 48, "right": W - w - 48}.get(pos, (W - w) // 2)
        sw = max(6, int(s * 0.075))
        d.text((x - b[0] + 6, y - b[1] + 8), tx, font=f, fill=(0, 0, 0), stroke_width=sw, stroke_fill=(0, 0, 0))
        d.text((x - b[0], y - b[1]), tx, font=f, fill=col, stroke_width=sw, stroke_fill=(0, 0, 0))
        y += h + gap
    return img


def make(e):
    img = grab(e["src"], e.get("t", 0))
    for hx, hy, hw, hh in e.get("hide", []):   # blur HUD panels / labels out of the frame
        box = (hx, hy, hx + hw, hy + hh)
        img.paste(img.crop(box).filter(ImageFilter.GaussianBlur(40)), box)
    x, y, w = e["crop"]
    img = img.crop((x, y, x + w, y + round(w * 9 / 16))).resize((W, H), Image.LANCZOS)
    img = ImageEnhance.Contrast(img).enhance(e.get("contrast", 1.18))
    img = ImageEnhance.Color(img).enhance(e.get("sat", 1.3))
    img = shade(img, e["pos"], e.get("shade", 0.75))
    img = text(img, e["lines"], e["pos"])
    out = ROOT / e["out"]
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, optimize=True)
    print(out.relative_to(ROOT))


if __name__ == "__main__":
    cfg = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    want = set(sys.argv[2:])
    for e in cfg:
        if not want or e["id"] in want:
            make(e)
