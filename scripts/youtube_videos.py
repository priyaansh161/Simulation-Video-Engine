"""List or rename Awkward Scale YouTube channel videos via YouTube Data API v3.

Usage:
  python scripts/youtube_videos.py list
  python scripts/youtube_videos.py rename <video_id> "<new title>"
"""
from __future__ import annotations

import sys
from googleapiclient.discovery import build
from youtube_auth import get_credentials


def list_videos():
    yt = build("youtube", "v3", credentials=get_credentials())
    ch = yt.channels().list(part="contentDetails", mine=True).execute()
    upl = ch["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
    items = yt.playlistItems().list(part="contentDetails", playlistId=upl, maxResults=25).execute().get("items", [])
    ids = [x["contentDetails"]["videoId"] for x in items]
    if not ids:
        print("(no videos found)")
        return
    vids = yt.videos().list(part="snippet,status,statistics,contentDetails", id=",".join(ids)).execute().get("items", [])
    for v in vids:
        st = v["status"]["privacyStatus"]
        dur = v["contentDetails"]["duration"]
        views = v["statistics"].get("viewCount", "0")
        title = v["snippet"]["title"]
        print(f"{v['id']} | {st:9s} | {dur:9s} | {views:>5s} views | {title}")


def rename_video(vid: str, new_title: str):
    yt = build("youtube", "v3", credentials=get_credentials())
    cur = yt.videos().list(part="snippet", id=vid).execute()["items"][0]["snippet"]
    old_title = cur["title"]
    cur["title"] = new_title[:100]
    yt.videos().update(part="snippet", body={"id": vid, "snippet": cur}).execute()
    print(f"[OK] {vid}: '{old_title}' -> '{cur['title']}'")


if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] == "list":
        list_videos()
    elif sys.argv[1] == "rename" and len(sys.argv) >= 4:
        rename_video(sys.argv[2], sys.argv[3])
    else:
        sys.exit("Usage: python youtube_videos.py list | rename <video_id> <new_title>")
