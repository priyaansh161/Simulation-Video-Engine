"""Generate 1280x720 high-CTR YouTube thumbnail for Awkward Scale 10:
What If Every Punch Got 10x Stronger? (100 J to Planet Killer).
Clean Apple-style single-line neo-grotesque white uppercase top header, zero red boxes.
"""
from __future__ import annotations

import sys
from pathlib import Path

# Avoid shadowing stdlib `numbers` with sibling numbers.py
sys.path = [p for p in sys.path if Path(p).resolve() != Path(__file__).resolve().parent]

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

DIR = Path(__file__).resolve().parent
BG_PATH = DIR / "thumb_bg.jpg"
THUMB_PATH = DIR / "thumbnail.png"


def load_font(size: int) -> ImageFont.FreeTypeFont:
    for p in [
        DIR.parent.parent / "scripts" / "fonts" / "Inter-ExtraBold.ttf",
        DIR.parent.parent / "scripts" / "fonts" / "Inter-Bold.ttf",
        "C:/Windows/Fonts/segoeuib.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
    ]:
        if Path(p).exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def main() -> None:
    if not BG_PATH.exists():
        raise SystemExit(f"Missing background artwork: {BG_PATH}")

    W, H = 1280, 720
    src = Image.open(BG_PATH).convert("RGB").resize((W, H), Image.LANCZOS)
    src = ImageEnhance.Contrast(src).enhance(1.10)
    src = ImageEnhance.Color(src).enhance(1.12)
    src = ImageEnhance.Sharpness(src).enhance(1.12)
    canvas = src.convert("RGBA")

    # Subtle top gradient scrim so the single-line header reads effortlessly on mobile YouTube feeds
    scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for y in range(180):
        a = int(175 * ((1 - y / 180) ** 1.45))
        sd.line([(0, y), (W, y)], fill=(5, 14, 34, a))
    canvas = Image.alpha_composite(canvas, scrim)

    title = "10× STRONGER EVERY PUNCH"
    font = load_font(78)
    cd = ImageDraw.Draw(canvas)
    bbox = cd.textbbox((0, 0), title, font=font)
    tw = bbox[2] - bbox[0]
    tx = (W - tw) // 2
    ty = 26

    # Crisp subtle cyan-black drop shadow (zero red boxes!)
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shd = ImageDraw.Draw(shadow)
    shd.text((tx, ty + 5), title, font=font, fill=(0, 8, 24, 235))
    shadow = shadow.filter(ImageFilter.GaussianBlur(8))
    canvas = Image.alpha_composite(canvas, shadow)

    cd = ImageDraw.Draw(canvas)
    cd.text((tx, ty), title, font=font, fill=(246, 252, 255, 255))

    canvas.convert("RGB").save(THUMB_PATH, "PNG", optimize=True)
    print(f"[OK] Saved {THUMB_PATH} ({THUMB_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
