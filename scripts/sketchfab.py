"""Sketchfab helper (token in .env as SKETCHFAB_API_TOKEN, never printed).

  python sketchfab.py search "low poly sedan" [--n 8]          # downloadable, CC0 / CC-BY only
  python sketchfab.py get <uid> <name> [--credit]               # download glTF -> engine/public/models/lib/<name>.glb-ready folder
Downloads the glTF zip, unpacks to a temp dir; use scripts/pack_glb.py to convert to a single GLB.
Appends credits to engine/public/models/lib/CREDITS.md.
"""
import io
import json
import sys
import urllib.parse
import urllib.request
import zipfile

from env import ROOT, load_env

tok = load_env().get("SKETCHFAB_API_TOKEN")
H = {"Authorization": f"Token {tok}", "User-Agent": "awkward-scale-engine"}
OK = {"CC0 Public Domain", "CC Attribution", "CC0"}


def api(url):
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=H), timeout=60))


cmd = sys.argv[1]
if cmd == "search":
    q = urllib.parse.quote(sys.argv[2])
    n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 8
    d = api(f"https://api.sketchfab.com/v3/search?type=models&q={q}&downloadable=true&sort_by=-likeCount&count=24")
    shown = 0
    for m in d["results"]:
        lic = (m.get("license") or {}).get("label", "")
        if lic not in OK or m["faceCount"] > 30000:
            continue
        print(m["uid"], "|", m["name"], "|", lic, "|", m["faceCount"], "faces |", m["user"]["username"])
        shown += 1
        if shown >= n:
            break
elif cmd == "get":
    uid, name = sys.argv[2], sys.argv[3]
    meta = api(f"https://api.sketchfab.com/v3/models/{uid}")
    lic = meta["license"]["label"]
    if lic not in OK:
        sys.exit(f"License not allowed: {lic}")
    dl = api(f"https://api.sketchfab.com/v3/models/{uid}/download")["gltf"]["url"]
    z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(dl, timeout=300).read()))
    out = ROOT / "engine" / "public" / "models" / "lib" / "_src" / name
    out.mkdir(parents=True, exist_ok=True)
    z.extractall(out)
    cred = ROOT / "engine" / "public" / "models" / "lib" / "CREDITS.md"
    with open(cred, "a", encoding="utf-8") as f:
        f.write(f"- **{name}**: \"{meta['name']}\" by {meta['user']['displayName']} ({lic}) — {meta['viewerUrl']}\n")
    print("[OK]", name, lic, meta["name"], "->", out)
