"""Upload the channel banner and video watermark for Awkward Scale.

Usage: python youtube_branding.py [--banner path] [--watermark path]
Keeps all existing brandingSettings (description, keywords, etc.); only the banner image is changed.
"""
import argparse

from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

from env import ROOT
from youtube_auth import get_credentials

ap = argparse.ArgumentParser()
ap.add_argument("--banner", default=str(ROOT / "brand/final/banner_2560x1440.jpg"))
ap.add_argument("--watermark", default=str(ROOT / "brand/final/watermark_150.png"))
a = ap.parse_args()

yt = build("youtube", "v3", credentials=get_credentials())
ch = yt.channels().list(part="brandingSettings", mine=True).execute()["items"][0]
cid = ch["id"]
print(f"Channel: {ch['brandingSettings'].get('channel', {}).get('title')} ({cid})")

if a.banner:
    up = yt.channelBanners().insert(media_body=MediaFileUpload(a.banner, mimetype="image/jpeg")).execute()
    branding = ch["brandingSettings"]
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
