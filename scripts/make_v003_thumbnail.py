"""Compose the high-CTR 1280x720 YouTube thumbnail for Episode 03."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(
    r"C:\Users\priya\.gemini\antigravity\brain\aebbc09f-e771-4201-8f5b-6931ec17c458\coin_black_hole_thumbnail_1796198130090.jpg"
)
OUT_DIR = ROOT / "videos" / "awkward-scale-03-black-hole"
OUT_MAIN = OUT_DIR / "thumbnail.png"
OUT_ART = Path(
    r"C:\Users\priya\.gemini\antigravity\brain\aebbc09f-e771-4201-8f5b-6931ec17c458\v003_thumbnail_final.png"
)

def make_thumbnail() -> None:
    img = Image.open(SRC).convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS)
    # Subtle contrast + saturation boost for crisp mobile YouTube readability
    img = ImageEnhance.Contrast(img).enhance(1.08)
    img = ImageEnhance.Color(img).enhance(1.10)
    img = ImageEnhance.Sharpness(img).enhance(1.12)

    base = img.convert("RGBA")

    # Subtle dark vignette in upper-left sky so bold headline pops at tiny mobile sizes
    vignette = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vignette)
    for r in range(520, 0, -16):
        alpha = int(115 * ((1 - r / 520) ** 1.6))
        vd.ellipse((-120 - r // 3, -120 - r // 3, 220 + r, 150 + int(r * 0.72)), fill=(4, 8, 18, alpha))
    vignette = vignette.filter(ImageFilter.GaussianBlur(28))
    base = Image.alpha_composite(base, vignette)

    # Typography layer
    overlay = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    f_big = ImageFont.truetype("C:/Windows/Fonts/impact.ttf", 136)
    f_sub = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 40)

    # Punchy 2-word hook: "1 COIN" with thick dark outline + subtle amber glow
    x0, y0 = 56, 36
    glow = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.text((x0, y0), "1 COIN", font=f_big, fill=(255, 160, 40, 175))
    glow = glow.filter(ImageFilter.GaussianBlur(14))
    base = Image.alpha_composite(base, glow)

    draw.text(
        (x0, y0),
        "1 COIN",
        font=f_big,
        fill=(255, 248, 232, 255),
        stroke_width=8,
        stroke_fill=(8, 12, 22, 255),
    )

    # High-contrast crimson/amber pill right underneath: "TO SOLAR SYSTEM"
    pill_text = "TO SOLAR SYSTEM"
    bbox = draw.textbbox((0, 0), pill_text, font=f_sub)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    px, py = x0 + 2, y0 + 154
    pad_x, pad_y = 22, 12
    draw.rounded_rectangle(
        [px, py, px + tw + pad_x * 2, py + th + pad_y * 2 + 4],
        radius=12,
        fill=(220, 42, 48, 238),
        outline=(255, 205, 110, 240),
        width=3,
    )
    draw.text(
        (px + pad_x, py + pad_y - 2),
        pill_text,
        font=f_sub,
        fill=(255, 255, 255, 255),
        stroke_width=2,
        stroke_fill=(40, 8, 10, 200),
    )

    out = Image.alpha_composite(base, overlay).convert("RGB")
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out.save(OUT_MAIN, "PNG", optimize=True)
    out.save(OUT_ART, "PNG", optimize=True)
    print(f"Saved {OUT_MAIN} ({OUT_MAIN.stat().st_size:,} bytes)")

if __name__ == "__main__":
    make_thumbnail()
