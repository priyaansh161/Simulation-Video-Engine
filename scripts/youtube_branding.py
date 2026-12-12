"""Upload the channel banner, video watermark and (optionally) channel description.

Usage: python youtube_branding.py [--banner path] [--watermark path] [--description-file path]
Defaults are the Mostly Unpacked kit (brand/rebrand/final). Pass "" to skip one.
--description-file takes the text after the first '---' line of a markdown file (brand/rebrand/CHANNEL_DESCRIPTION.md).
Keeps all other brandingSettings (keywords, etc.).
Name, @handle and profile picture can't be set through the API: change those in YouTube Studio.
"""
import argparse

from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

from env import ROOT
from youtube_auth import get_credentials

ap = argparse.ArgumentParser()
ap.add_argument("--banner", default=str(ROOT / "brand/rebrand/final/banner_2560x1440.jpg"))
ap.add_argument("--watermark", default=str(ROOT / "brand/rebrand/final/watermark_150.png"))
ap.add_argument("--description-file", default="")
a = ap.parse_args()

yt = build("youtube", "v3", credentials=get_credentials())
ch = yt.channels().list(part="brandingSettings", mine=True).execute()["items"][0]
cid = ch["id"]
print(f"Channel: {ch['brandingSettings'].get('channel', {}).get('title')} ({cid})")

branding = ch["brandingSettings"]
if a.description_file:
    from pathlib import Path as _P
    text = _P(a.description_file).read_text(encoding="utf-8").split("\n---\n", 1)[1].strip()
    assert "<" not in text and ">" not in text and "#" not in text, "description breaks the YouTube text rules"
    branding.setdefault("channel", {})["description"] = text
    yt.channels().update(part="brandingSettings", body={"id": cid, "brandingSettings": {"channel": branding["channel"]}}).execute()
    print("[OK] Description updated")

if a.banner:
    up = yt.channelBanners().insert(media_body=MediaFileUpload(a.banner, mimetype="image/jpeg")).execute()
    branding.setdefault("image", {})["bannerExternalUrl"] = up["url"]
    # Only send the fields YouTube allows to be updated, keeping their current values
    body = {"id": cid, "brandingSettings": {"channel": branding.get("channel", {}), "image": branding["image"]}}
    yt.channels().update(part="brandingSettings", body=body).execute()
    print("[OK] Banner uploaded and applied")

if a.watermark:
    # watermarks.set returns an empty 204; httplib2 0.32 crashes decoding it, so use a plain authorised request.
    import json
    from pathlib import Path
    from google.auth.transport.requests import AuthorizedSession
    meta = {"timing": {"type": "offsetFromStart", "offsetMs": 0},
            "position": {"type": "corner", "cornerPosition": "bottomRight"}, "targetChannelId": cid}
    files = {"metadata": ("metadata", json.dumps(meta), "application/json; charset=UTF-8"),
             "media": ("watermark.png", Path(a.watermark).read_bytes(), "image/png")}
    r = AuthorizedSession(get_credentials()).post(
        f"https://www.googleapis.com/upload/youtube/v3/watermarks/set?channelId={cid}&uploadType=multipart", files=files)
    r.raise_for_status()
    print("[OK] Watermark set (bottom-right, entire video)")
