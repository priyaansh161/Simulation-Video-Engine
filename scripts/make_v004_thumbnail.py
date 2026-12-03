"""Compose the Apple-style single-line top-header 1280x720 YouTube thumbnail for Episode 04."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(
    r"C:\Users\priya\.gemini\antigravity\brain\14bd6694-26d0-4c52-a214-1e98b8355fee\v004_thumb_raw_v2_1796277130926.jpg"
)
FONT_EXTRABOLD = ROOT / "scripts" / "fonts" / "Inter_2.ttf"
OUT_MAIN = ROOT / "videos" / "awkward-scale-04-gojo-vs-minato" / "thumbnail.png"
OUT_ART = Path(
    r"C:\Users\priya\.gemini\antigravity\brain\14bd6694-26d0-4c52-a214-1e98b8355fee\v004_thumbnail_final.png"
)


def measure_tracked(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, tracking: float) -> float:
    total = 0.0
    for i, ch in enumerate(text):
        total += draw.textlength(ch, font=font)
        if i < len(text) - 1:
            total += tracking
    return total


def draw_tracked_text(
    draw: ImageDraw.ImageDraw,
    pos: tuple[float, float],
    text: str,
    font: ImageFont.FreeTypeFont,
    fill,
    tracking: float,
) -> tuple[int, int, int, int]:
    x, y = float(pos[0]), float(pos[1])
    min_x, min_y, max_x, max_y = 10**9, 10**9, -10**9, -10**9
    for i, ch in enumerate(text):
        draw.text((x, y), ch, font=font, fill=fill)
        bb = draw.textbbox((x, y), ch, font=font)
        min_x = min(min_x, bb[0])
        min_y = min(min_y, bb[1])
        max_x = max(max_x, bb[2])
        max_y = max(max_y, bb[3])
        x += draw.textlength(ch, font=font) + (tracking if i < len(text) - 1 else 0)
    return int(min_x), int(min_y), int(max_x), int(max_y)


def main() -> None:
    img = Image.open(SRC).convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS)
    img = ImageEnhance.Contrast(img).enhance(1.06)
    img = ImageEnhance.Color(img).enhance(1.08)
    img = ImageEnhance.Sharpness(img).enhance(1.10)
    base = img.convert("RGBA")

    # Smooth top-edge dark cinematic gradient band (zero red box!)
    top_grad = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    tp = top_grad.load()
    for y in range(165):
        u = 1.0 - (y / 165.0)
        alpha = int(195 * (u ** 1.55))
        for x in range(1280):
            tp[x, y] = (3, 7, 16, alpha)
    base = Image.alpha_composite(base, top_grad)

    text = "GOJO VS MINATO: WHO SURVIVES?"
    tmp_draw = ImageDraw.Draw(base)
    font_size = 66
    tracking = -1.6
    while font_size > 28:
        f = ImageFont.truetype(str(FONT_EXTRABOLD), font_size)
        w = measure_tracked(tmp_draw, text, f, tracking)
        if w <= 1180:
            break
        font_size -= 1

    f = ImageFont.truetype(str(FONT_EXTRABOLD), font_size)
    w = measure_tracked(tmp_draw, text, f, tracking)
    x_start = (1280.0 - w) / 2.0
    y_start = 24.0

    shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    draw_tracked_text(sd, (x_start, y_start + 5), text, f, (0, 0, 0, 235), tracking)
    shadow = shadow.filter(ImageFilter.GaussianBlur(12))
    out = Image.alpha_composite(base, shadow)

    mask = Image.new("L", base.size, 0)
    md = ImageDraw.Draw(mask)
    x0, y0, x1, y1 = draw_tracked_text(md, (x_start, y_start), text, f, 255, tracking)
    y1 = max(y0 + 1, y1)

    grad = Image.new("RGBA", base.size, (0, 0, 0, 0))
    gp = grad.load()
    for y in range(max(0, y0), min(720, y1 + 1)):
        t = (y - y0) / (y1 - y0)
        r = int(255 * (1 - t) + 232 * t)
        g = int(255 * (1 - t) + 238 * t)
        b = int(255 * (1 - t) + 246 * t)
        for x in range(max(0, x0), min(1280, x1 + 1)):
            gp[x, y] = (r, g, b, 255)

    text_layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    text_layer.paste(grad, (0, 0), mask)
    out = Image.alpha_composite(out, text_layer).convert("RGB")

    OUT_MAIN.parent.mkdir(parents=True, exist_ok=True)
    out.save(OUT_MAIN, "PNG", optimize=True)
    out.save(OUT_ART, "PNG", optimize=True)
    print(f"[OK] Saved {OUT_MAIN} (font_size={font_size}, width={w:.1f}px)")


if __name__ == "__main__":
    main()
