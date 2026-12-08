"""Generate the 1280x720 YouTube thumbnail for Awkward Scale 08 (Tornado Remake v5.0).
Matches the clean iconic top-header + starry planetary climax style of Video 07.
"""
from __future__ import annotations

import random
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent.parent
ACT4_MP4 = ROOT / "engine" / "out" / "v008_act4.mp4"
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
    if not ACT4_MP4.exists():
        raise SystemExit(f"Missing {ACT4_MP4}")

    with tempfile.TemporaryDirectory() as td:
        frame_path = Path(td) / "frame.png"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-ss", "116.5", "-i", str(ACT4_MP4), "-frames:v", "1", str(frame_path)],
            check=True,
        )
        src = Image.open(frame_path).convert("RGBA")

    # Crop the clean HUD-free center globe + glowing halo + golden debris swarm from 1920x1080
    # Globe + halo + embers sit cleanly inside x=[560..1360], y=[220..1020] (800x800)
    globe_crop = src.crop((540, 215, 1380, 1055))  # 840x840

    # Slightly boost contrast & color vibrancy so the storm + Earth pop on mobile feeds
    globe_rgb = globe_crop.convert("RGB")
    globe_rgb = ImageEnhance.Contrast(globe_rgb).enhance(1.12)
    globe_rgb = ImageEnhance.Color(globe_rgb).enhance(1.18)
    globe_crop = globe_rgb.convert("RGBA")

    # Build a rich deep-space 1280x720 canvas with subtle radial navy glow + crisp starfield
    W, H = 1280, 720
    canvas = Image.new("RGBA", (W, H), (3, 7, 16, 255))
    cd = ImageDraw.Draw(canvas)

    # Subtle deep-space starfield matching the Engine v5.0 night sky
    rng = random.Random(202608)
    for _ in range(260):
        sx = rng.randint(0, W - 1)
        sy = rng.randint(0, H - 1)
        r = rng.choice([1, 1, 1, 1, 2])
        b = rng.randint(120, 245)
        tint = rng.choice([(b, b, b, 220), (int(b * 0.85), int(b * 0.92), b, 210), (b, int(b * 0.94), int(b * 0.82), 200)])
        if r == 1:
            cd.point((sx, sy), fill=tint)
        else:
            cd.ellipse((sx - 1, sy - 1, sx + 1, sy + 1), fill=tint)

    # Resize globe crop to 565x565 and feather its outer square edges cleanly into space
    G = 565
    globe_resized = globe_crop.resize((G, G), Image.LANCZOS)
    mask = Image.new("L", (G, G), 0)
    md = ImageDraw.Draw(mask)
    pad = 22
    md.ellipse((pad, pad, G - pad, G - pad), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(18))

    # Place globe centered horizontally and slightly lower to give the bold top headline clean breathing room
    gx = (W - G) // 2
    gy = 158
    canvas.paste(globe_resized, (gx, gy), mask)

    # Crisp single-line bold white top header (matching Video 07's iconic high-CTR layout)
    title = "EF0 TO EF10 TORNADO"
    font = load_font(102)
    bbox = cd.textbbox((0, 0), title, font=font)
    tw = bbox[2] - bbox[0]
    tx = (W - tw) // 2
    ty = 34

    # Soft dark drop shadow for razor-sharp readability over stars
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.text((tx, ty + 4), title, font=font, fill=(0, 0, 0, 210))
    shadow = shadow.filter(ImageFilter.GaussianBlur(8))
    canvas.alpha_composite(shadow)

    cd = ImageDraw.Draw(canvas)
    cd.text((tx, ty), title, font=font, fill=(255, 255, 255, 255))

    canvas.convert("RGB").save(THUMB_PATH, "PNG", optimize=True)
    print(f"[OK] Saved {THUMB_PATH} ({THUMB_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
