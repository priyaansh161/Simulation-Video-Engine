"""Background for the Pi video thumbnail: a wall of real digits of pi, one 10-digit run lit up."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

def pi_digits(n):  # Gibbons spigot
    q, r, t, k, m, x, out = 1, 0, 1, 1, 3, 3, []
    while len(out) < n:
        if 4 * q + r - t < m * t:
            out.append(m); q, r, m = 10 * q, 10 * (r - m * t), (10 * (3 * q + r)) // t - 10 * m
        else:
            q, r, t, k, m, x = q * k, (2 * q + r) * x, t * x, k + 1, (q * (7 * k + 2) + r * x) // (t * x), x + 2
    return "".join(map(str, out))

W, H, COLS, ROWS = 1920, 1080, 40, 16
d = pi_digits(COLS * ROWS)
img = Image.new("RGB", (W, H), (6, 8, 14))
glow = Image.new("RGB", (W, H), (0, 0, 0))
f = ImageFont.truetype("C:/Windows/Fonts/consolab.ttf", 52)
dr, dg = ImageDraw.Draw(img), ImageDraw.Draw(glow)
hr, hc = 9, 22                      # lit run: row 9, columns 22..31
for r in range(ROWS):
    for c in range(COLS):
        ch = d[r * COLS + c]
        x, y = 22 + c * 47.5, 18 + r * 66
        lit = r == hr and hc <= c < hc + 10
        if lit:
            dg.text((x, y), ch, font=f, fill=(255, 210, 63))
        dr.text((x, y), ch, font=f, fill=(255, 225, 120) if lit else (48, 72, 104))
x0, y0 = 22 + hc * 47.5 - 14, 18 + hr * 66 - 6
dr.rounded_rectangle([x0, y0, x0 + 10 * 47.5 + 18, y0 + 72], 12, outline=(255, 210, 63), width=6)
img = Image.fromarray(np.clip(np.asarray(img, dtype=int) + np.asarray(glow.filter(ImageFilter.GaussianBlur(16)), dtype=int), 0, 255).astype("uint8"))
# the pi badge: a glowing gold ring with a serif pi, in the empty space mid-left
cx, cy, R = 330, 690, 230
mask = Image.new("L", (W, H), 0)
ImageDraw.Draw(mask).ellipse([cx - R - 60, cy - R - 60, cx + R + 60, cy + R + 60], fill=255)
img = Image.composite(Image.new("RGB", (W, H), (6, 8, 14)), img, mask.filter(ImageFilter.GaussianBlur(30)))
glow = Image.new("RGB", (W, H), (0, 0, 0))
gd = ImageDraw.Draw(glow)
pf = ImageFont.truetype("C:/Windows/Fonts/georgiab.ttf", 330)
gd.ellipse([cx - R, cy - R, cx + R, cy + R], outline=(255, 190, 40), width=22)
gd.text((cx, cy + 10), "\u03c0", font=pf, fill=(255, 200, 50), anchor="mm")
img = Image.fromarray(np.clip(np.asarray(img, dtype=int) + np.asarray(glow.filter(ImageFilter.GaussianBlur(28)), dtype=int), 0, 255).astype("uint8"))
dd = ImageDraw.Draw(img)
dd.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(20, 16, 8), outline=(255, 214, 80), width=14)
dd.ellipse([cx - R + 26, cy - R + 26, cx + R - 26, cy + R - 26], outline=(255, 214, 80, 120), width=3)
dd.text((cx, cy + 10), "\u03c0", font=pf, fill=(255, 220, 90), anchor="mm")
img.save(Path("thumbs/pi_bg.png")); print("ok", d[:12])
