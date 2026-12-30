"""Generate a high-CTR 1280x720 YouTube thumbnail for Awkward Scale 02:
"What If a Tornado Never Stopped Growing?"

Uses clean zoomed frames from the rendered 1080p Act 1 (EF 0.0 sunny street) and Act 5 (EF 10.0 planetary ring)
with a sharp diagonal split and bold Awkward Scale typography.
"""
from __future__ import annotations

import sys
# Prevent sibling numbers.py from shadowing Python's stdlib numbers module (imported by PIL/fractions/decimal)
if sys.path and sys.path[0].endswith("02-We-Let-a-Tornado-Grow-Until-the-Sky-Left-Earth"):
    sys.path.pop(0)

import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent.parent
OUT_DIR = ROOT / "engine" / "out"
THUMB_PATH = Path(__file__).resolve().parent / "thumbnail.png"


def extract_frame(mp4: Path, sec: float, out_png: Path) -> Image.Image:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-ss", str(sec), "-i", str(mp4), "-frames:v", "1", str(out_png)],
        check=True,
    )
    with Image.open(out_png) as im:
        return im.convert("RGB")


def load_font(size: int) -> ImageFont.FreeTypeFont:
    for p in [
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/impact.ttf",
        "C:/Windows/Fonts/segoeuib.ttf",
    ]:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def draw_glow_text(base: Image.Image, pos: tuple[int, int], text: str, font, fill, glow_col, stroke_w=5):
    glow_layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)
    gd.text(pos, text, font=font, fill=glow_col)
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(10))
    base.alpha_composite(glow_layer)

    d = ImageDraw.Draw(base)
    d.text(pos, text, font=font, fill=fill, stroke_width=stroke_w, stroke_fill=(6, 16, 36, 255))


def main():
    act1 = OUT_DIR / "v002_act1_1080p.mp4"
    act5 = OUT_DIR / "v002_act5_1080p.mp4"
    if not act1.exists() or not act5.exists():
        raise SystemExit("Need v002_act1_1080p.mp4 and v002_act5_1080p.mp4 rendered first.")

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        # Left panel: crisp sunny street + tornado (t=34s has zero tags; crop strictly inside the HUD-free center box!)
        f_street = extract_frame(act1, 34.0, tmp / "street.png")
        sw, sh = f_street.size
        left_crop = f_street.crop((int(sw * 0.24), int(sh * 0.16), int(sw * 0.76), int(sh * 0.78))).resize((1280, 720), Image.LANCZOS)

        # Right panel: EF 10 planetary ring & glowing Earth vortex (crop strictly inside HUD-free center box!)
        f_space = extract_frame(act5, 41.0, tmp / "space.png")
        right_crop = f_space.crop((int(sw * 0.23), int(sh * 0.16), int(sw * 0.76), int(sh * 0.78))).resize((1280, 720), Image.LANCZOS)

    # Diagonal split mask (left = sunny EF 0 street, right = glowing EF 10 planetary unraveling)
    mask = Image.new("L", (1280, 720), 0)
    md = ImageDraw.Draw(mask)
    md.polygon([(700, 0), (1280, 0), (1280, 720), (540, 720)], fill=255)

    comp = Image.composite(right_crop, left_crop, mask).convert("RGBA")

    # Subtle dark top/bottom edge vignette so bold text pops on mobile feeds
    vig = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vig)
    for y in range(210):
        a = int((1 - y / 210) * 145)
        vd.line([(0, y), (1280, y)], fill=(4, 10, 24, a))
    for y in range(520, 720):
        a = int(((y - 520) / 200) * 165)
        vd.line([(0, y), (1280, y)], fill=(4, 10, 24, a))
    comp.alpha_composite(vig)

    # Sharp glowing cyan-white diagonal split divider
    line_glow = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    lgd = ImageDraw.Draw(line_glow)
    lgd.line([(700, 0), (540, 720)], fill=(127, 233, 255, 220), width=16)
    line_glow = line_glow.filter(ImageFilter.GaussianBlur(7))
    comp.alpha_composite(line_glow)
    cd = ImageDraw.Draw(comp)
    cd.line([(700, 0), (540, 720)], fill=(255, 255, 255, 255), width=6)

    f_big = load_font(124)
    f_med = load_font(62)

    # Top-left: EF 0 / 105 km/h
    draw_glow_text(comp, (46, 28), "EF 0", f_big, (145, 238, 255, 255), (40, 180, 255, 220), stroke_w=7)
    draw_glow_text(comp, (50, 158), "105 km/h", f_med, (255, 255, 255, 255), (80, 210, 255, 190), stroke_w=5)

    # Top-right & Bottom-right: 40,320 km/h / EF 10
    draw_glow_text(comp, (810, 42), "40,320 km/h", f_med, (255, 224, 165, 255), (255, 95, 30, 210), stroke_w=5)
    draw_glow_text(comp, (820, 560), "EF 10", f_big, (255, 115, 65, 255), (255, 50, 15, 235), stroke_w=7)

    comp.convert("RGB").save(THUMB_PATH, quality=95)
    print(f"[OK] Saved thumbnail -> {THUMB_PATH}")


if __name__ == "__main__":
    main()
