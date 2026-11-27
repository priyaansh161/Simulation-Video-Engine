"""Shrink a Natural Earth GeoJSON for the engine globe (Douglas-Peucker, no extra packages).

Usage: python simplify_map.py <in.geojson> <out.json> [tolerance_degrees=0.08]
Keeps only NAME, ADM0_A3, ISO_N3 (as feature id). Drops tiny islands below a minimum area.
"""
import json
import sys


def dp(pts, tol):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        L = (dx * dx + dy * dy) ** 0.5 or 1e-12
        best, idx = -1.0, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * px - dx * py + bx * ay - by * ax) / L
            if d > best:
                best, idx = d, i
        if best > tol and idx > 0:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]


def area(ring):
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(ring, ring[1:]))) / 2


def simp_poly(poly, tol, min_area):
    out = []
    for i, ring in enumerate(poly):
        if i == 0 and area(ring) < min_area:
            return None
        m = len(ring) // 2  # closed ring: start == end, so simplify the two halves separately
        r = dp(ring[: m + 1], tol)[:-1] + dp(ring[m:], tol)
        if len(r) < 4 and i == 0:
            r = ring  # tiny island: keep its original outline
        if len(r) >= 4:
            # d3-geo winding: exterior rings clockwise, holes counter-clockwise (planar signed area in lon/lat)
            sa = sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(r, r[1:]))
            if (i == 0 and sa > 0) or (i > 0 and sa < 0):
                r = r[::-1]
            out.append([[round(x, 3), round(y, 3)] for x, y in r])
    return out or None


src, dst = sys.argv[1], sys.argv[2]
tol = float(sys.argv[3]) if len(sys.argv) > 3 else 0.08
fc = json.load(open(src, encoding="utf-8"))
feats = []
for f in fc["features"]:
    p, g = f["properties"], f["geometry"]
    if not g:
        continue
    polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
    # keep every island for countries we must draw completely (India: Andaman & Nicobar, Lakshadweep)
    min_a = 0.0005 if p.get("ADM0_A3") in ("IND",) else 0.02
    keep = [s for s in (simp_poly(pl, tol, min_a) for pl in polys) if s]
    if not keep:  # tiny country: keep its biggest piece at least
        big = max(polys, key=lambda pl: area(pl[0]))
        keep = [simp_poly(big, tol / 4, 0) or big]
    iso = str(p.get("ISO_N3") or p.get("ISO_N3_EH") or "").zfill(3) if str(p.get("ISO_N3", "-99")) != "-99" else p.get("ADM0_A3")
    feats.append({"type": "Feature", "id": iso, "properties": {"name": p.get("NAME"), "a3": p.get("ADM0_A3")},
                  "geometry": {"type": "MultiPolygon", "coordinates": keep}})
json.dump({"type": "FeatureCollection", "features": feats}, open(dst, "w", encoding="utf-8"), separators=(",", ":"))
ind = next(f for f in feats if f["properties"]["a3"] == "IND")
import os
print(f"size {os.path.getsize(dst)//1024} KB")
print(f"[OK] {len(feats)} countries -> {dst}; India id={ind['id']} pieces={len(ind['geometry']['coordinates'])}")
