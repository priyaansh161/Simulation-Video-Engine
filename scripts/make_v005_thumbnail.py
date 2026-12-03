"""Thumbnail for Episode 05 (1280x720): left = Fred at chai-glass size at the Mumbai tapri, right = inside a proton.
Usage: python scripts/make_v005_thumbnail.py <tapri_frame.png> <proton_frame.png>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "scripts" / "fonts" / "Inter_2.ttf"
OUT = ROOT / "videos" / "awkward-scale-05-shrink-by-half" / "final" / "thumbnail.png"


def panel(path: str, box) -> Image.Image:
    im = Image.open(path).convert("RGB").crop(box).resize((640, 720), Image.Resampling.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.12)
    return ImageEnhance.Color(im).enhance(1.2)


def text(base: Image.Image, xy, s: str, size: int, fill, anchor="mm", stroke=0):
    f = ImageFont.truetype(str(FONT), size)
    sh = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((xy[0], xy[1] + 6), s, font=f, fill=(0, 0, 0, 230), anchor=anchor, stroke_width=stroke + 4, stroke_fill=(0, 0, 0, 230))
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    ImageDraw.Draw(base).text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0, 255))


def main() -> None:
    tapri, proton = sys.argv[1], sys.argv[2]
    out = Image.new("RGBA", (1280, 720))
    out.paste(panel(tapri, (600, 150, 1560, 1230 - 150)), (0, 0))
    out.paste(panel(proton, (540, 270, 1260, 1080)), (640, 0))
    d = ImageDraw.Draw(out)
    d.rectangle((636, 0, 643, 720), fill=(255, 255, 255, 255))
    # top band
    band = Image.new("RGBA", out.size, (0, 0, 0, 0))
    bp = ImageDraw.Draw(band)
    for y in range(190):
        bp.line([(0, y), (1280, y)], fill=(3, 7, 16, int(210 * (1 - y / 190) ** 1.4)))
    out.alpha_composite(band)
    text(out, (640, 70), "HALF YOUR SIZE", 92, (255, 255, 255, 255))
    text(out, (640, 158), "EVERY 6 SECONDS", 64, (127, 233, 255, 255))
    # size labels
    text(out, (40, 650), "9 cm", 74, (255, 232, 170, 255), anchor="ls", stroke=2)
    text(out, (680, 650), "10⁻¹⁸ m", 74, (255, 140, 200, 255), anchor="ls", stroke=2)
    # arrow across the split
    a = Image.new("RGBA", out.size, (0, 0, 0, 0))
    ad = ImageDraw.Draw(a)
    ad.polygon([(560, 330), (690, 330), (690, 300), (760, 360), (690, 420), (690, 390), (560, 390)], fill=(255, 211, 74, 255), outline=(0, 0, 0, 255), width=5)
    out.alpha_composite(a)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    out.convert("RGB").save(OUT, "PNG", optimize=True)
    print(f"[OK] {OUT}")


if __name__ == "__main__":
    main()
