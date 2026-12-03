"""Apply subtle anime cinematic voice post-processing (FFmpeg) to v004 dialogue lines:
  - Technique & climax calls (Blue, Red, Hollow Purple, I am the strongest, Unlimited Void):
    crisp presence EQ + subtle resonant anime echo/reverb tail so they hit with goosebump weight!
  - Keeps raw originals in voice/v004/_raw/ so re-running is idempotent and lossless.
"""
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VDIR = ROOT / "engine" / "public" / "voice" / "v004"
RAW = VDIR / "_raw"
RAW.mkdir(parents=True, exist_ok=True)

# Heavy cosmic echo on Domain Expansion & Hollow Purple; dramatic studio echo on Blue/Red/Strongest
COSMIC_IDS = {"D012", "D015"}
TECH_IDS = {"D005", "D006", "D013", "D016"}

for mp3 in sorted(VDIR.glob("D*.mp3")):
    did = mp3.stem
    raw_copy = RAW / mp3.name
    if not raw_copy.exists():
        shutil.copy2(mp3, raw_copy)

    if did in COSMIC_IDS:
        # Deep spatial anime reverb tail + crisp vocal clarity + 0.6s tail padding
        af = "highpass=f=85,equalizer=f=3200:t=q:w=1.2:g=2.5,apad=pad_dur=0.55,aecho=0.82:0.72:75|150|240:0.32|0.22|0.14,alimiter=limit=0.95"
    elif did in TECH_IDS:
        # Dramatic punchy battle reverb + presence boost
        af = "highpass=f=85,equalizer=f=3000:t=q:w=1.2:g=2.0,apad=pad_dur=0.35,aecho=0.86:0.75:55|120:0.22|0.12,alimiter=limit=0.95"
    else:
        # Clean, crisp dialogue presence boost (zero muddiness over combat SFX)
        af = "highpass=f=85,equalizer=f=3200:t=q:w=1.3:g=1.8,alimiter=limit=0.95"

    tmp = VDIR / f"{did}_fx.mp3"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(raw_copy), "-af", af, "-b:a", "192k", str(tmp)],
        check=True,
    )
    shutil.move(str(tmp), str(mp3))
    tag = "COSMIC REVERB" if did in COSMIC_IDS else "TECH ECHO" if did in TECH_IDS else "CRISP EQ"
    print(f"  [OK] {did}.mp3 ({tag})")

print("[DONE] All 17 dialogue lines polished with anime voice FX!")
