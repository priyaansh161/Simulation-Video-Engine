"""Pack a glTF folder (scene.gltf + .bin + textures) into one binary GLB. Usage: python pack_glb.py <gltf_dir> <out.glb>"""
import json
import struct
import sys
from pathlib import Path

src, out = Path(sys.argv[1]), Path(sys.argv[2])
g = json.loads((src / "scene.gltf").read_text(encoding="utf-8"))
blob = bytearray()


def add(data: bytes) -> int:
    while len(blob) % 4:
        blob.append(0)
    off = len(blob)
    blob.extend(data)
    return off


import io
from PIL import Image


def shrink(p, mx=1024):
    """Downscale textures to <=1024 px (JPEG if opaque, PNG if alpha) to keep GLBs light."""
    im = Image.open(p)
    im.thumbnail((mx, mx))
    b = io.BytesIO()
    if im.mode in ("RGBA", "LA", "P") and (im.mode != "P" or "transparency" in im.info) and im.convert("RGBA").getchannel("A").getextrema()[0] < 250:
        im.convert("RGBA").save(b, "PNG", optimize=True); shrink.mime = "image/png"
    else:
        im.convert("RGB").save(b, "JPEG", quality=85); shrink.mime = "image/jpeg"
    return b.getvalue()


views = g.setdefault("bufferViews", [])
bufs = g.get("buffers", [])
# merge all external buffers into one: remap bufferViews
boff = []
for b in bufs:
    boff.append(add((src / b["uri"]).read_bytes()) if "uri" in b else 0)
for v in views:
    v["byteOffset"] = v.get("byteOffset", 0) + boff[v["buffer"]]
    v["buffer"] = 0
mime = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}
for im in g.get("images", []):
    if "uri" in im:
        p = src / im["uri"].replace("%20", " ")
        data = shrink(p)
        off = add(data)
        views.append({"buffer": 0, "byteOffset": off, "byteLength": len(data)})
        im["bufferView"] = len(views) - 1
        im["mimeType"] = shrink.mime
        del im["uri"]
while len(blob) % 4:
    blob.append(0)
g["buffers"] = [{"byteLength": len(blob)}]
js = json.dumps(g, separators=(",", ":")).encode()
js += b" " * ((4 - len(js) % 4) % 4)
total = 12 + 8 + len(js) + 8 + len(blob)
out.write_bytes(struct.pack("<III", 0x46546C67, 2, total) + struct.pack("<II", len(js), 0x4E4F534A) + js
                + struct.pack("<II", len(blob), 0x004E4942) + bytes(blob))
print(f"[OK] {out.name} {total // 1024} KB")
