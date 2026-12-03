"""Stitch the 4x2 Seam Continuity Grid + 2x2 Polish Verification Sheet for Episode 04."""
import json
import shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SEAM_DIR = ROOT / "videos" / "awkward-scale-04-gojo-vs-minato" / "seams"
ART_DIR = Path(r"C:\Users\priya\.gemini\antigravity\brain\14bd6694-26d0-4c52-a214-1e98b8355fee\v004_previews")
ART_DIR.mkdir(parents=True, exist_ok=True)

frames = json.loads((SEAM_DIR / "frames.json").read_text(encoding="utf-8"))
seams = frames[:8]
polish = frames[8:]

try:
    font_title = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 26)
    font_label = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 18)
except Exception:
    font_title = ImageFont.load_default()
    font_label = ImageFont.load_default()


def build_grid(items, cols, rows, title, out_name):
    cw, ch, pad, hh, lh = 640, 360, 14, 52, 30
    w = pad + cols * (cw + pad)
    h = hh + pad + rows * (ch + lh + pad)
    canvas = Image.new("RGB", (w, h), (8, 13, 24))
    draw = ImageDraw.Draw(canvas)
    draw.text((pad, 11), title, fill=(130, 236, 255), font=font_title)
    for idx, it in enumerate(items):
        r, c = divmod(idx, cols)
        x = pad + c * (cw + pad)
        y = hh + pad + r * (ch + lh + pad)
        im = Image.open(SEAM_DIR / f"{it['id']}.png").convert("RGB").resize((cw, ch), Image.Resampling.LANCZOS)
        canvas.paste(im, (x, y))
        draw.rectangle([x, y, x + cw, y + ch], outline=(60, 95, 130), width=2)
        draw.text((x + 6, y + ch + 4), it["label"], fill=(235, 242, 255), font=font_label)
    out = SEAM_DIR / out_name
    canvas.save(out, optimize=True)
    shutil.copy2(out, ART_DIR / out_name)
    print(f"[OK] {out}")


build_grid(seams, 2, 4, "V004 SEAM CONTINUITY VERIFICATION (LEFT = ACT N END  |  RIGHT = ACT N+1 START)", "seam_grid_4x2.png")
build_grid(polish, 2, 2, "V004 SINGLE-TAKE MID-GLIDE & VISUAL POLISH VERIFICATION", "polish_grid_2x2.png")
