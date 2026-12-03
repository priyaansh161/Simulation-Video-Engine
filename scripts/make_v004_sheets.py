"""Stitch the 30 rendered v004 preview stills into 5 labeled 3x2 contact sheets (one per Act)
plus copy them into an optional output directory (e.g. artifact dir for direct review).
"""
import json
import shutil
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PREV_DIR = ROOT / "videos" / "awkward-scale-04-gojo-vs-minato" / "previews"
SHOTS = json.loads((PREV_DIR / "shots.json").read_text(encoding="utf-8"))

extra_out = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if extra_out:
    extra_out.mkdir(parents=True, exist_ok=True)

try:
    font_title = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 28)
    font_label = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 19)
except Exception:
    font_title = ImageFont.load_default()
    font_label = ImageFont.load_default()

ACT_TITLES = {
    "A1": "ACT 1 (0:00 - 1:36) · FIRST CONTACT: INFINITY MEETS THE YELLOW FLASH",
    "A2": "ACT 2 (1:36 - 3:12) · VACUUM VS. SPEED: BLUE, RED & GUIDING THUNDER",
    "A3": "ACT 3 (3:12 - 4:48) · OVERDRIVE: SAGE MODE & KURAMA CHAKRA MODE",
    "A4": "ACT 4 (4:48 - 6:24) · PLASMA CLASH: HOLLOW PURPLE VS. TAILED BEAST BOMB",
    "A5": "ACT 5 (6:24 - 8:00) · CHECKMATE: UNLIMITED VOID & SIMULATION VERDICT",
}

CELL_W, CELL_H = 640, 360
PAD = 16
HEADER_H = 56
LABEL_H = 32
COLS, ROWS = 3, 2

for act_prefix, title in ACT_TITLES.items():
    group = [s for s in SHOTS if s["id"].startswith(act_prefix)]
    if not group:
        continue
    sheet_w = PAD + COLS * (CELL_W + PAD)
    sheet_h = HEADER_H + PAD + ROWS * (CELL_H + LABEL_H + PAD)
    canvas = Image.new("RGB", (sheet_w, sheet_h), (8, 13, 24))
    draw = ImageDraw.Draw(canvas)
    draw.text((PAD, 12), title, fill=(130, 236, 255), font=font_title)

    for idx, s in enumerate(group):
        r, c = divmod(idx, COLS)
        x = PAD + c * (CELL_W + PAD)
        y = HEADER_H + PAD + r * (CELL_H + LABEL_H + PAD)
        img_path = PREV_DIR / f"{s['id']}.png"
        if img_path.exists():
            im = Image.open(img_path).convert("RGB").resize((CELL_W, CELL_H), Image.Resampling.LANCZOS)
            canvas.paste(im, (x, y))
        draw.rectangle([x, y, x + CELL_W, y + CELL_H], outline=(55, 85, 120), width=2)
        draw.text((x + 6, y + CELL_H + 5), f"{s['globalT']}  |  {s['label']}", fill=(235, 242, 255), font=font_label)

    out_file = PREV_DIR / f"sheet_{act_prefix}.png"
    canvas.save(out_file, optimize=True)
    if extra_out:
        shutil.copy2(out_file, extra_out / out_file.name)
    print(f"[OK] Saved {out_file}")
