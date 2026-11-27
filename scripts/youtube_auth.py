"""Sign in to YouTube once and check access to the channel and its analytics.

First run opens your browser: sign in with the Awkward Scale channel's account and click Allow.
The token is saved to secrets/youtube_token.json (never printed).
"""
import datetime as dt

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

from env import ROOT

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]
SECRETS = ROOT / "secrets"
TOKEN = SECRETS / "youtube_token.json"


def get_credentials() -> Credentials:
    creds = None
    if TOKEN.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN), SCOPES)
    if creds and creds.valid:
        return creds
    if creds and creds.expired and creds.refresh_token:
        try:
            creds.refresh(Request())
        except Exception:
            creds = None
    if not creds or not creds.valid:
        flow = InstalledAppFlow.from_client_secrets_file(str(SECRETS / "client_secret.json"), SCOPES)
        creds = flow.run_local_server(port=0, prompt="consent", open_browser=True)
    TOKEN.write_text(creds.to_json(), encoding="utf-8")
    return creds


if __name__ == "__main__":
    creds = get_credentials()
    yt = build("youtube", "v3", credentials=creds)
    ch = yt.channels().list(part="snippet,statistics,status", mine=True).execute()
    items = ch.get("items", [])
    if not items:
        raise SystemExit("[FAIL] Signed in, but this Google account has no YouTube channel. "
                         "Re-run and pick the account (or brand account) that owns Awkward Scale.")
    c = items[0]
    s = c["statistics"]
    print(f"[OK]   YouTube Data API: channel '{c['snippet']['title']}' "
          f"| subscribers {s.get('subscriberCount')} | videos {s.get('videoCount')} | views {s.get('viewCount')}")

    ya = build("youtubeAnalytics", "v2", credentials=creds)
    end = dt.date.today()
    rep = ya.reports().query(ids="channel==MINE", startDate=str(end - dt.timedelta(days=28)),
                             endDate=str(end), metrics="views,estimatedMinutesWatched").execute()
    print(f"[OK]   YouTube Analytics API: last 28 days -> {rep.get('rows') or 'no data yet (new channel)'}")
    print("\nRESULT: ALL GOOD. Token saved in secrets/ (not shown).")
