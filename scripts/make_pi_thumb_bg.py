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
img.save(Path("thumbs/pi_bg.png")); print("ok", d[:12])
