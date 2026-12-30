"""One page with every film's title and all its thumbnails: python scripts/make_titles_page.py  ->  videos/TITLES_AND_THUMBNAILS.html (double-click it)"""
import html, json
from pathlib import Path
from urllib.parse import quote
V = Path(__file__).resolve().parent.parent / "videos"; out = []
for d in sorted((p for p in V.iterdir() if p.is_dir() and not p.name.startswith(("_", "shorts"))), key=lambda p: p.name.replace("awkward-scale-", ""), reverse=True):
    pics = sorted(p for p in d.rglob("*") if p.suffix.lower() in (".png", ".jpg") and "thumb" in p.name.lower() and "_feed" not in p.name and p.stem != "thumb_bg")
    if not pics: continue
    m = d / "metadata.json"; t = json.loads(m.read_text(encoding="utf-8")).get("title") if m.exists() else None
    out.append(f"<h2>{html.escape(t or d.name)}</h2><p>Folder: <a href='{quote(d.name)}/'>{html.escape(d.name)}</a></p><div>" + "".join(f"<figure><a href='{quote(p.relative_to(V).as_posix())}'><img loading=lazy src='{quote(p.relative_to(V).as_posix())}'></a><figcaption>{html.escape(p.name)}</figcaption></figure>" for p in pics) + "</div>")
(V / "TITLES_AND_THUMBNAILS.html").write_text("<!doctype html><meta charset=utf-8><title>Titles and thumbnails</title><style>body{font:16px system-ui;margin:32px;background:#fff;color:#111}h2{margin:36px 0 4px}p{margin:0 0 10px;color:#555}div{display:flex;flex-wrap:wrap;gap:16px}figure{margin:0;width:320px}img{width:320px;height:180px;object-fit:cover;border-radius:6px}figcaption{font-size:13px;color:#555}</style><h1>Titles and thumbnails</h1><p>Newest first. thumb or thumbnail = the main one. Click a picture to open it.</p>" + "\n".join(out), encoding="utf-8")
print(len(out), "films")
