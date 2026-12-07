"""Public-domain painting -> self-drawing line sketch for the math lane (owner-approved look, 2026-12-07).

Usage: python scripts/portrait_sketch.py <image> <name> <out.ts> [--crop x0,y0,x1,y1] [--max 260] [--canny 60,140]
Traces edges (OpenCV Canny + contours), keeps the longest strokes, simplifies them and writes
`export const SKETCH_<NAME> = { w, h, paths: [...] }` (paths in a w x h box, ordered top to bottom so the
face draws first). Also writes <out>.png, a preview of the traced lines.
"""
import argparse
from pathlib import Path

import cv2
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("image"); ap.add_argument("name"); ap.add_argument("out")
ap.add_argument("--crop"); ap.add_argument("--max", type=int, default=260)
ap.add_argument("--canny", default="60,140"); ap.add_argument("--blur", type=int, default=0, help="extra Gaussian blur (odd px) for busy paintings"); ap.add_argument("--size", type=int, default=600)
a = ap.parse_args()

img = cv2.imread(a.image)
if a.crop:
    x0, y0, x1, y1 = [int(v) for v in a.crop.split(",")]
    img = img[y0:y1, x0:x1]
h0, w0 = img.shape[:2]
k = a.size / max(h0, w0)
img = cv2.resize(img, (int(w0 * k), int(h0 * k)), interpolation=cv2.INTER_AREA)
g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
g = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(g)
g = cv2.bilateralFilter(g, 9, 60, 60)
if a.blur:
    g = cv2.GaussianBlur(g, (a.blur, a.blur), 0)
lo, hi = [int(v) for v in a.canny.split(",")]
edges = cv2.Canny(g, lo, hi)
cs, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
cs = [c for c in cs if cv2.arcLength(c, False) > 18]
cs.sort(key=lambda c: -cv2.arcLength(c, False))
cs = cs[: a.max]
paths, tops = [], []
for c in cs:
    s = cv2.approxPolyDP(c, 1.2, False)[:, 0, :]
    # Canny contours trace both sides of a thin edge; keep the first half of near-closed doubled loops
    if len(s) > 6 and np.linalg.norm(s[0] - s[-1]) < 3 and cv2.contourArea(s.astype(np.float32)) < 0.05 * cv2.arcLength(s, True):
        s = s[: len(s) // 2 + 1]
    paths.append("M" + " L".join(f"{x} {y}" for x, y in s))
    tops.append(float(s[:, 1].min()))
order = np.argsort(tops)
paths = [paths[i] for i in order]
H, W = img.shape[:2]
prev = np.zeros((H, W, 3), np.uint8)
for p in paths:
    pts = np.array([[int(v) for v in q.split()] for q in p[1:].split(" L")], np.int32)
    cv2.polylines(prev, [pts], False, (240, 240, 240), 1, cv2.LINE_AA)
cv2.imwrite(str(Path(a.out).with_suffix(".png")), prev)
Path(a.out).write_text(f"// Line sketch traced from a public-domain painting by scripts/portrait_sketch.py\nexport const SKETCH_{a.name.upper()} = {{ w: {W}, h: {H}, paths: {paths!r} }};\n".replace("'", '"'), encoding="utf-8")
print(f"{a.name}: {len(paths)} strokes, {W}x{H}")
