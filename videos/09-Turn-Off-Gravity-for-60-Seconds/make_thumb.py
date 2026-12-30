"""Generate a clean 1280x720 high-CTR YouTube thumbnail for Awkward Scale 09.
Uses either an AI-generated cinematic background (if present) OR a razor-sharp 1920x1080
frame straight from our 3D Mumbai Antilia + Hovering BEST Bus / Container Ship climax,
graded with crisp contrast, subtle dark top sky scrim, and bold Apple-style top headline.
"""
from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent.parent
ACT1_MP4 = ROOT / "engine" / "out" / "v009_act1.mp4"
ACT5_MP4 = ROOT / "engine" / "out" / "v009_act5.mp4"
THUMB_PATH = Path(__file__).resolve().parent / "thumbnail.png"


def load_font(size: int) -> ImageFont.FreeTypeFont:
    for p in [
        "C:/Windows/Fonts/segoeuib.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/calibrib.ttf",
    ]:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    # Grab the clean 1920x1080 hero shot of the 100,000-ton ship / Mumbai hovering BEST bus + Antilia!
    # Wait: Act5 at t=56s (250m ship mega splash) or Act1 at t=3.2s (Mumbai hovering BEST bus + Antilia in starry indigo sky)
    # Crop cleanly inside the center HUD-free zone so zero HUD panels appear on the thumbnail!
    src_mp4 = ACT1_MP4 if ACT1_MP4.exists() else ACT5_MP4
    if not src_mp4.exists():
        raise SystemExit(f"Missing rendered MP4: {src_mp4}")

    with tempfile.TemporaryDirectory() as td:
        frame_path = Path(td) / "frame.png"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-ss", "2.6", "-i", str(src_mp4), "-frames:v", "1", str(frame_path)],
            check=True,
        )
        src = Image.open(frame_path).convert("RGBA")

    # Clean 16:9 HUD-free interior crop (x=425..1485, y=165..761 = 1060x596 -> zero HUD slivers anywhere!)
    # Shows the floating red 83 COLABA BEST bus, floating yellow-green autorickshaw, and towering Antilia!
    W, H = 1280, 720
    crop = src.crop((425, 165, 1485, 761)).resize((W, H), Image.LANCZOS)
    rgb = crop.convert("RGB")
    rgb = ImageEnhance.Brightness(rgb).enhance(1.28)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.18)
    rgb = ImageEnhance.Color(rgb).enhance(1.28)
    rgb = ImageEnhance.Sharpness(rgb).enhance(1.18)
    canvas = rgb.convert("RGBA")

    # Subtle dark top gradient scrim so the bold white top header pops effortlessly on mobile feeds
    scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for y in range(200):
        a = int(215 * ((1 - y / 200) ** 1.35))
        sd.line([(0, y), (W, y)], fill=(5, 14, 34, a))
    canvas = Image.alpha_composite(canvas, scrim)

    # Crisp single-line bold white top header (Apple-style neo-grotesque, zero red boxes!)
    title = "NO GRAVITY FOR 60 SECONDS"
    font = load_font(84)
    cd = ImageDraw.Draw(canvas)
    bbox = cd.textbbox((0, 0), title, font=font)
    tw = bbox[2] - bbox[0]
    tx = (W - tw) // 2
    ty = 28

    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shd = ImageDraw.Draw(shadow)
    shd.text((tx, ty + 5), title, font=font, fill=(0, 0, 0, 230))
    shadow = shadow.filter(ImageFilter.GaussianBlur(9))
    canvas = Image.alpha_composite(canvas, shadow)

    cd = ImageDraw.Draw(canvas)
    cd.text((tx, ty), title, font=font, fill=(255, 255, 255, 255))

    canvas.convert("RGB").save(THUMB_PATH, "PNG", optimize=True)
    print(f"[OK] Saved {THUMB_PATH} ({THUMB_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
