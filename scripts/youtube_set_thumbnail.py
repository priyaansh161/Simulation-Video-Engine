"""Set the thumbnail of an already-uploaded video.
Usage: python scripts/youtube_set_thumbnail.py <videoId> <image.png>"""
import sys
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
from youtube_auth import get_credentials

vid, img = sys.argv[1], sys.argv[2]
yt = build("youtube", "v3", credentials=get_credentials())
r = yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(img)).execute()
print("thumbnail set:", [k for k in r.get("items", [{}])[0].keys()])
