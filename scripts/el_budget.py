"""ElevenLabs credit guard: show estimated cost + remaining balance, and refuse to spend without --yes.

Owner rule (2026-12-10): before ANY ElevenLabs generation (narration, music, sfx) tell the owner the
estimated credit cost and the remaining balance, and wait for a yes. Run once WITHOUT --yes to see the
quote, show it to the owner, then re-run with --yes after they agree.
"""
import json
import sys
import urllib.request

# credits per character of text (Flash/Turbo models are half price; v2/v3/v4 are 1 per char)
PER_CHAR = {"eleven_flash_v2_5": 0.5, "eleven_turbo_v2_5": 0.5, "eleven_flash_v2": 0.5}
SFX_PER_SEC = 40          # with explicit duration (ElevenLabs docs, checked 2026-12-24); auto-duration is ~200 credits per generation
SFX_AUTO = 200
MUSIC_PER_SEC = 20        # rough guess, NOT official; the real cost is printed after the run


def balance(key):
    req = urllib.request.Request("https://api.elevenlabs.io/v1/user/subscription", headers={"xi-api-key": key})
    s = json.load(urllib.request.urlopen(req, timeout=30))
    return s["character_limit"] - s["character_count"], s["character_limit"], s["tier"]


def tts_cost(chars, model):
    return int(chars * PER_CHAR.get(model, 1.0))


def sfx_cost(seconds):
    return int(seconds * SFX_PER_SEC) if seconds else SFX_AUTO


def music_cost(seconds):
    return int(seconds * MUSIC_PER_SEC)


def gate(key, what, cost, yes):
    """Print quote; exit unless yes and the balance covers it. Returns balance before the run."""
    left, limit, tier = balance(key)
    print(f"[CREDITS] {what}: ~{cost:,} credits | balance {left:,} of {limit:,} ({tier}) | after: ~{left - cost:,}")
    if cost > left:
        sys.exit("[CREDITS] Not enough credits left. Stopped.")
    if not yes:
        sys.exit("[CREDITS] Quote only. Tell the owner the numbers, then re-run with --yes to spend them.")
    return left


def report(key, before):
    left = balance(key)[0]
    print(f"[CREDITS] actually used {before - left:,} | remaining {left:,}")
