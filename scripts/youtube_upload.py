"""Upload a finished Awkward Scale video to the channel as PRIVATE (or scheduled).

Usage:
  python youtube_upload.py <video.mp4> <metadata.json> [--thumbnail thumb.png] [--dry-run]

metadata.json:
  {"title": "...", "description": "...", "tags": ["..."], "categoryId": "27",
   "publishAt": "2026-12-05T14:30:00Z" (optional, schedules the video),
   "containsSyntheticMedia": true}

Default is PRIVATE. --public only when the owner explicitly approved that specific video (CLAUDE.md).
"""
import argparse
import json
import sys
from pathlib import Path

from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

from youtube_auth import get_credentials


def build_body(meta: dict, public: bool = False) -> dict:
    status = {"privacyStatus": "public" if public else "private", "selfDeclaredMadeForKids": False,
              "embeddable": True, "publicStatsViewable": True,  # else the status update below switches both off
              "containsSyntheticMedia": bool(meta.get("containsSyntheticMedia", True))}
    if meta.get("publishAt"):
        status["publishAt"] = meta["publishAt"]  # scheduled: stays private until then
    return {
        "snippet": {
            "title": meta["title"][:100],
            "description": meta.get("description", "")[:5000],
            "tags": meta.get("tags", []),
            "categoryId": str(meta.get("categoryId", "27")),  # 27 = Education
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": status,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("metadata")
    ap.add_argument("--thumbnail")
    ap.add_argument("--captions", help="Optional .srt file to upload as English CC track")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--public", action="store_true", help="ONLY when the owner explicitly approved this specific video going public")
    a = ap.parse_args()

    meta = json.loads(Path(a.metadata).read_text(encoding="utf-8"))
    # YouTube policy: "<" and ">" are not allowed in the title or description (upload fails with invalidDescription)
    bad = [k for k in ("title", "description") if any(c in meta.get(k, "") for c in "<>")]
    if bad:
        sys.exit(f"[STOP] {', '.join(bad)} contains '<' or '>', which YouTube rejects. Use words instead (under, over, less than, more than).")
    # Packaging gate (WORKFLOW step 6): title/thumbnail/description must pass check_packaging.py
    import subprocess
    cmd = [sys.executable, str(Path(__file__).with_name("check_packaging.py")), a.metadata]
    if a.thumbnail:
        cmd += ["--thumbnail", a.thumbnail]
    if subprocess.run(cmd).returncode != 0:
        sys.exit("[STOP] packaging check failed; fix it before uploading.")
    body = build_body(meta, a.public)
    video = Path(a.video)
    print("Awkward Scale Studio: upload plan")
    print(f"  channel       : Awkward Scale (owner's own channel, OAuth)")
    print(f"  file          : {video.name} ({video.stat().st_size / 1e6:.1f} MB)" if video.exists() else f"  file          : {video.name}")
    print(f"  title         : {body['snippet']['title']}")
    print(f"  visibility    : {body['status']['privacyStatus']}"
          + (f" (scheduled {body['status']['publishAt']})" if 'publishAt' in body['status'] else ""))
    print(f"  AI disclosure : containsSyntheticMedia={body['status']['containsSyntheticMedia']}")
    print(f"  thumbnail     : {a.thumbnail or '(none)'}")
    print("  endpoints     : videos.insert" + (", thumbnails.set" if a.thumbnail else ""))
    if a.dry_run:
        print("\nDRY RUN: nothing uploaded.")
        return

    yt = build("youtube", "v3", credentials=get_credentials())
    req = yt.videos().insert(part="snippet,status", body=body,
                             media_body=MediaFileUpload(str(video), chunksize=8 * 1024 * 1024, resumable=True))
    resp = None
    while resp is None:
        prog, resp = req.next_chunk()
        if prog:
            print(f"  uploading... {int(prog.progress() * 100)}%")
    vid = resp["id"]
    print(f"\n[OK] Uploaded as {body['status']['privacyStatus'].upper()}: https://studio.youtube.com/video/{vid}/edit")
    if a.thumbnail:
        try:
            yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(a.thumbnail)).execute()
            print("[OK] Thumbnail set")
        except Exception as e:  # channel not phone-verified yet
            print(f"[WARN] Thumbnail not set ({str(e)[:120]}). Verify the channel at youtube.com/verify, then set it in Studio.")
    # make sure the AI disclosure sticks (insert does not always echo it)
    yt.videos().update(part="status", body={"id": vid, "status": {**body["status"]}}).execute()
    print("[OK] Status confirmed (visibility + AI disclosure)")
    if a.captions:
        try:
            yt.captions().insert(
                part="snippet",
                body={"snippet": {"videoId": vid, "language": "en", "name": "English", "isDraft": False}},
                media_body=MediaFileUpload(a.captions, mimetype="application/octet-stream"),
            ).execute()
            print(f"[OK] Captions uploaded ({a.captions})")
        except Exception as e:
            print(f"[WARN] Captions not uploaded via API ({str(e)[:120]}). Upload {a.captions} in YouTube Studio -> Subtitles.")
    print(f"[URL] https://youtu.be/{vid}")


if __name__ == "__main__":
    main()
